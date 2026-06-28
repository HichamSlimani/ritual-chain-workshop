// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {PrecompileConsumer} from "./utils/PrecompileConsumer.sol";

interface IRitualWallet {
    function deposit(uint256 lockDuration) external payable;
    function depositFor(address user, uint256 lockDuration) external payable;
    function withdraw(uint256 amount) external;
    function balanceOf(address) external view returns (uint256);
    function lockUntil(address) external view returns (uint256);
}

/**
 * @title NullScriptRegistry
 * @notice A privacy-preserving, AI-reviewed bounty where every answer is a
 *         "null script": redacted while submissions are open, restored only
 *         after the cutoff.
 *
 *         While a brief is open, an author publishes only a fingerprint —
 *         `keccak256(abi.encode(answer, salt, msg.sender, briefId))`. The
 *         plaintext script is null on-chain. After the submit cutoff the
 *         restore window opens: authors restore (answer, salt) and the registry
 *         recompiles the fingerprint and verifies it. After the restore cutoff
 *         the owner runs ONE batch compile over every restored script through
 *         Ritual's LLM; the model recommends a winner, and the human owner
 *         executes the final payout.
 *
 *         Flow:  null script -> fingerprint -> restore -> batch compile ->
 *                AI recommendation -> human execution -> reward paid.
 *
 *         What makes this its own implementation:
 *         - a `Stage` enum exposed via `stageOf` (no scattered booleans);
 *         - per-script `ScriptState` (Redacted / Restored) stored on-chain, so
 *           the evidence archive is first-class state;
 *         - custom errors throughout;
 *         - `abandonBrief` recovers the reward if nothing is ever restored;
 *         - `judgeAll` never reverts on an LLM-side error (a revert would unwind
 *           the async replay and wedge the brief).
 */
contract NullScriptRegistry is PrecompileConsumer {
    // ----------------------------------------------------------- constants
    uint256 public constant MAX_SCRIPTS = 16;
    uint256 public constant MAX_ANSWER_BYTES = 4_000;
    uint256 public constant NO_WINNER = type(uint256).max;

    IRitualWallet public constant RITUAL_WALLET =
        IRitualWallet(0x532F0dF0896F353d8C3DD8cc134e8129DA2a3948);

    // ----------------------------------------------------------- types
    enum Stage {
        Submit, // accepting redacted fingerprints
        Restore, // submit cutoff passed, accepting restores
        Compiling, // restore cutoff passed, awaiting batch compile
        Compiled, // AI verdict recorded, awaiting human execution
        Executed // winner executed, reward paid (or abandoned)
    }

    enum ScriptState {
        Redacted, // committed, plaintext null
        Restored // restored and verified
    }

    struct Script {
        address author;
        bytes32 fingerprint; // commitment hash
        ScriptState state;
        string answer; // empty until restored
    }

    struct Brief {
        address owner;
        string title;
        string rubric;
        uint256 reward;
        uint64 submitCutoff; // fingerprints accepted strictly before this (ms)
        uint64 restoreCutoff; // restores accepted in [submitCutoff, restoreCutoff) (ms)
        bool compiled;
        bool executed;
        bool abandoned;
        uint256 winner; // NO_WINNER until executed
        uint256 restoredCount;
        bytes verdict; // raw LLM completion (advisory)
        Script[] scripts;
    }

    // The conversation-history tuple the LLM precompile appends to its response.
    struct ConvoHistory {
        string storageType;
        string path;
        string secretsName;
    }

    // ----------------------------------------------------------- storage
    uint256 public nextBriefId = 1;
    mapping(uint256 => Brief) private _briefs;
    // briefId => author => 1-based script index (0 = none)
    mapping(uint256 => mapping(address => uint256)) private _scriptSlot;

    // ----------------------------------------------------------- events
    event BriefOpened(
        uint256 indexed briefId,
        address indexed owner,
        string title,
        uint256 reward,
        uint64 submitCutoff,
        uint64 restoreCutoff
    );
    event ScriptRedacted(uint256 indexed briefId, uint256 indexed scriptIndex, address indexed author, bytes32 fingerprint);
    event ScriptRestored(uint256 indexed briefId, uint256 indexed scriptIndex, address indexed author);
    event BatchCompiled(uint256 indexed briefId, uint256 restoredCount, bytes verdict);
    event WinnerExecuted(uint256 indexed briefId, uint256 indexed winner, address indexed author, uint256 reward);
    event BriefAbandoned(uint256 indexed briefId, address indexed owner, uint256 reward);

    // ----------------------------------------------------------- errors
    error NotOwner();
    error UnknownBrief();
    error RewardRequired();
    error BadCutoffs();
    error SubmitClosed();
    error EmptyFingerprint();
    error AlreadySubmitted();
    error RegistryFull();
    error RestoreNotOpen();
    error RestoreClosed();
    error BadAnswerLength();
    error NoScript();
    error AlreadyRestored();
    error FingerprintMismatch();
    error RestoreNotFinished();
    error AlreadyCompiled();
    error AlreadyExecuted();
    error NoRestoredScripts();
    error NotCompiled();
    error BadIndex();
    error WinnerNotRestored();
    error PayoutFailed();
    error CannotAbandon();

    // ----------------------------------------------------------- modifiers
    modifier onlyOwner(uint256 briefId) {
        if (msg.sender != _briefs[briefId].owner) revert NotOwner();
        _;
    }

    modifier exists(uint256 briefId) {
        if (_briefs[briefId].owner == address(0)) revert UnknownBrief();
        _;
    }

    // ----------------------------------------------------------- create
    function createBounty(
        string calldata title,
        string calldata rubric,
        uint256 submissionDeadline,
        uint256 revealDeadline
    ) external payable returns (uint256 briefId) {
        if (msg.value == 0) revert RewardRequired();
        if (submissionDeadline <= block.timestamp) revert BadCutoffs();
        if (revealDeadline <= submissionDeadline) revert BadCutoffs();

        briefId = nextBriefId++;
        Brief storage b = _briefs[briefId];
        b.owner = msg.sender;
        b.title = title;
        b.rubric = rubric;
        b.reward = msg.value;
        b.submitCutoff = uint64(submissionDeadline);
        b.restoreCutoff = uint64(revealDeadline);
        b.winner = NO_WINNER;

        emit BriefOpened(briefId, msg.sender, title, msg.value, b.submitCutoff, b.restoreCutoff);
    }

    // --------------------------------------------------- required: commit
    function submitCommitment(uint256 briefId, bytes32 commitment) external exists(briefId) {
        Brief storage b = _briefs[briefId];
        if (block.timestamp >= b.submitCutoff) revert SubmitClosed();
        if (commitment == bytes32(0)) revert EmptyFingerprint();
        if (_scriptSlot[briefId][msg.sender] != 0) revert AlreadySubmitted();
        if (b.scripts.length >= MAX_SCRIPTS) revert RegistryFull();

        b.scripts.push(Script({author: msg.sender, fingerprint: commitment, state: ScriptState.Redacted, answer: ""}));
        uint256 index = b.scripts.length - 1;
        _scriptSlot[briefId][msg.sender] = index + 1; // 1-based

        emit ScriptRedacted(briefId, index, msg.sender, commitment);
    }

    // --------------------------------------------------- required: reveal
    function revealAnswer(uint256 briefId, string calldata answer, bytes32 salt) external exists(briefId) {
        Brief storage b = _briefs[briefId];
        if (block.timestamp < b.submitCutoff) revert RestoreNotOpen();
        if (block.timestamp >= b.restoreCutoff) revert RestoreClosed();

        uint256 len = bytes(answer).length;
        if (len == 0 || len > MAX_ANSWER_BYTES) revert BadAnswerLength();

        uint256 slot = _scriptSlot[briefId][msg.sender];
        if (slot == 0) revert NoScript();

        Script storage s = b.scripts[slot - 1];
        if (s.state == ScriptState.Restored) revert AlreadyRestored();

        // abi.encode (not encodePacked) — the client must match exactly.
        if (keccak256(abi.encode(answer, salt, msg.sender, briefId)) != s.fingerprint) revert FingerprintMismatch();

        s.answer = answer;
        s.state = ScriptState.Restored;
        b.restoredCount += 1;

        emit ScriptRestored(briefId, slot - 1, msg.sender);
    }

    // --------------------------------------------------- required: judge
    /// @param llmInput ABI-encoded Ritual LLM request carrying ALL restored
    ///        scripts in ONE batch (built off-chain). Empty on non-Ritual chains.
    function judgeAll(uint256 briefId, bytes calldata llmInput) external exists(briefId) onlyOwner(briefId) {
        Brief storage b = _briefs[briefId];
        if (block.timestamp < b.restoreCutoff) revert RestoreNotFinished();
        if (b.compiled) revert AlreadyCompiled();
        if (b.executed) revert AlreadyExecuted();
        if (b.restoredCount == 0) revert NoRestoredScripts();

        if (llmInput.length > 0) {
            bytes memory output = _executePrecompile(LLM_INFERENCE_PRECOMPILE, llmInput);
            if (output.length > 0) {
                // Do NOT revert on an LLM-side error: a revert would unwind the
                // entire async replay (including compiled=true) and wedge the
                // brief. Store the verdict only when the model is clean.
                (bool hasError, bytes memory completion,,,) =
                    abi.decode(output, (bool, bytes, bytes, string, ConvoHistory));
                if (!hasError) {
                    b.verdict = completion;
                }
            }
        }

        b.compiled = true;
        emit BatchCompiled(briefId, b.restoredCount, b.verdict);
    }

    // --------------------------------------------------- required: finalize
    function finalizeWinner(uint256 briefId, uint256 winnerIndex) external exists(briefId) onlyOwner(briefId) {
        Brief storage b = _briefs[briefId];
        if (!b.compiled) revert NotCompiled();
        if (b.executed) revert AlreadyExecuted();
        if (winnerIndex >= b.scripts.length) revert BadIndex();

        Script storage win = b.scripts[winnerIndex];
        if (win.state != ScriptState.Restored) revert WinnerNotRestored();

        b.executed = true;
        b.winner = winnerIndex;

        uint256 reward = b.reward;
        b.reward = 0;
        (bool ok, ) = payable(win.author).call{value: reward}("");
        if (!ok) revert PayoutFailed();

        emit WinnerExecuted(briefId, winnerIndex, win.author, reward);
    }

    // --------------------------------------------------- escape hatch
    /// @notice If the restore window passed with zero restored scripts, the
    ///         owner can recover the locked reward instead of stranding it.
    function abandonBrief(uint256 briefId) external exists(briefId) onlyOwner(briefId) {
        Brief storage b = _briefs[briefId];
        if (b.executed || b.abandoned) revert AlreadyExecuted();
        if (block.timestamp < b.restoreCutoff) revert CannotAbandon();
        if (b.restoredCount != 0) revert CannotAbandon();

        b.abandoned = true;
        b.executed = true;
        uint256 reward = b.reward;
        b.reward = 0;
        (bool ok, ) = payable(b.owner).call{value: reward}("");
        if (!ok) revert PayoutFailed();

        emit BriefAbandoned(briefId, b.owner, reward);
    }

    // ----------------------------------------------------------- views
    function stageOf(uint256 briefId) public view exists(briefId) returns (Stage) {
        Brief storage b = _briefs[briefId];
        if (b.executed) return Stage.Executed;
        if (b.compiled) return Stage.Compiled;
        if (block.timestamp < b.submitCutoff) return Stage.Submit;
        if (block.timestamp < b.restoreCutoff) return Stage.Restore;
        return Stage.Compiling;
    }

    function getBounty(uint256 briefId)
        external
        view
        exists(briefId)
        returns (
            address owner,
            string memory title,
            string memory rubric,
            uint256 reward,
            uint256 submissionDeadline,
            uint256 revealDeadline,
            bool judged,
            bool finalized,
            uint256 submissionCount,
            uint256 revealedCount,
            uint256 winnerIndex,
            bytes memory aiVerdict
        )
    {
        Brief storage b = _briefs[briefId];
        return (
            b.owner,
            b.title,
            b.rubric,
            b.reward,
            b.submitCutoff,
            b.restoreCutoff,
            b.compiled,
            b.executed,
            b.scripts.length,
            b.restoredCount,
            b.winner,
            b.verdict
        );
    }

    function getSubmission(uint256 briefId, uint256 index)
        external
        view
        exists(briefId)
        returns (address author, bytes32 commitment, bool revealed, string memory answer)
    {
        Brief storage b = _briefs[briefId];
        if (index >= b.scripts.length) revert BadIndex();
        Script storage s = b.scripts[index];
        return (s.author, s.fingerprint, s.state == ScriptState.Restored, s.answer);
    }

    function scriptState(uint256 briefId, uint256 index)
        external
        view
        exists(briefId)
        returns (ScriptState)
    {
        Brief storage b = _briefs[briefId];
        if (index >= b.scripts.length) revert BadIndex();
        return b.scripts[index].state;
    }

    function entrySlot(uint256 briefId, address author) external view returns (uint256) {
        return _scriptSlot[briefId][author];
    }

    function entryCount(uint256 briefId) external view exists(briefId) returns (uint256) {
        return _briefs[briefId].scripts.length;
    }

    /// @notice Build a fingerprint exactly like the contract does (abi.encode).
    function computeCommitment(
        string calldata answer,
        bytes32 salt,
        address author,
        uint256 briefId
    ) external pure returns (bytes32) {
        return keccak256(abi.encode(answer, salt, author, briefId));
    }
}
