/**
 * NullScript Judge
 * ----------------
 * A privacy-preserving, AI-reviewed bounty on Ritual L1, told as code.
 *
 * Every answer is a "null script": redacted while a brief is open, restored
 * only after the cutoff. While submissions are live the chain holds nothing but
 * a fingerprint; the plaintext is null. After the restore window the owner runs
 * one batch compile over every restored script through Ritual's AI, the model
 * recommends a winner, and a human executes the payout.
 *
 *   null script -> fingerprint -> restore -> batch compile -> recommendation
 *                -> human execution -> reward paid
 *
 *   AI recommends. The human executes.
 */

// @live   https://hichamslimani.github.io/ritual-chain-workshop/
// @chain  Ritual L1 (id 1979)
// @contract  NullScriptRegistry  0x23447Cc9ee5D96B7584e1BcCb567E74034DE20fe
// @deploytx  0x9124397eb21a1d6f8bf3496db3c4befe2d9588dbeaec3ac51cec865f9247952c
// @tests  32 passing  (hardhat/contracts/NullScriptRegistry.t.sol)


## assert(fixed)  // the flaw we patched

The starter judge published answers the instant they were submitted. A latecomer
could read the first good script, append a line, and ship a "better" one before
the deadline. NullScript closes that window: during submission the chain only
ever stores a fingerprint, so there is nothing to copy.


## fingerprint()  // how an answer is redacted

```
fingerprint = keccak256(abi.encode(answer, salt, msg.sender, briefId))
```

| field        | role |
|--------------|------|
| `answer`     | the real script; stays off-chain until restore |
| `salt`       | entropy so a short answer can't be brute-forced from the hash |
| `msg.sender` | binds the fingerprint to you — no restoring someone else's script |
| `briefId`    | binds it to this brief — no replay across briefs |

`abi.encode` (not `encodePacked`) keeps the dynamic string length-prefixed and
aligned. The frontend hashes identically — verified byte-for-byte against the
contract's on-chain `computeCommitment`.


## stageOf()  // the state machine

```
Submit ──▶ Restore ──▶ Compiling ──▶ Compiled ──▶ Executed
 redacted    restore     batch        verdict      winner
 scripts     window      compile      stored       paid
```

Each script carries its own on-chain `ScriptState` (Redacted / Restored), so the
evidence archive is first-class state, not derived off-chain. The lifecycle
itself is reported by `stageOf(briefId)`.


## interface NullScriptRegistry  // required entry points

```solidity
function submitCommitment(uint256 briefId, bytes32 commitment) external;   // redact
function revealAnswer(uint256 briefId, string answer, bytes32 salt) external; // restore
function judgeAll(uint256 briefId, bytes llmInput) external;               // batch compile
function finalizeWinner(uint256 briefId, uint256 winnerIndex) external;     // execute
```

Plus `createBounty(...)` to open + fund a brief, `abandonBrief(briefId)` to
recover the reward if nothing is ever restored, and views `getBounty`,
`getSubmission`, `scriptState`, `stageOf`, `computeCommitment`.


## invariants  // what the contract refuses to do

- redact only before the submit cutoff; one script per address per brief
- restore only inside `[submitCutoff, restoreCutoff)`, and only on an exact
  fingerprint match
- redacted / unrestored scripts are ineligible to judge or win
- `judgeAll` only after the restore cutoff, owner-only, one batch for all
- `finalizeWinner` owner-only, only after compile, only a restored script
- reward paid once, then zeroed; `abandonBrief` recovers it if nobody restored

All failures use custom errors (`FingerprintMismatch`, `RestoreNotOpen`,
`NoRestoredScripts`, `AlreadyCompiled`, …). `judgeAll` never reverts on an
LLM-side error — a revert would unwind the async replay and wedge the brief, so
the verdict is stored only on a clean response and the human still executes.


## ritual.notes  // three things that bite on Ritual

```
TIME   block.timestamp is in MILLISECONDS, not seconds. All deadlines are ms.
GAS    judgeAll pins gas = 6_000_000. The async replay that decodes the LLM
       result + writes storage costs ~1.09M gas; the auto-estimate dies on the
       first pass.
FUEL   the LLM precompile (0x0802, GLM-4.7-FP8) charges a prepaid escrow in the
       RitualWallet (0x532F0dF0…), locked past the async callback. Worst-case
       ~0.31 RITUAL; the UI deposits ~0.4.
```


## run()

```bash
# contract
cd hardhat
npm install
npx hardhat test solidity        # 32 passing
npx hardhat ignition deploy ignition/modules/NullScriptRegistry.ts --network ritual

# frontend
cd web
pnpm install
cp .env.example .env             # defaults point at the live deployment
pnpm dev                         # http://localhost:5173
```


## tree

```
hardhat/contracts/NullScriptRegistry.sol     the redacted-script registry
hardhat/contracts/NullScriptRegistry.t.sol   32 tests
web/                                          NullScript frontend (React+Vite+viem)
docs/  ARCHITECTURE.md · TEST_PLAN.md · REFLECTION.md
```

// Forked from the Ritual workshop starter, rewritten as its own thing.
