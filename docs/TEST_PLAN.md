# Test Plan — NullScript Judge

```
suite   hardhat/contracts/NullScriptRegistry.t.sol
run     cd hardhat && npx hardhat test solidity
result  32 passing
```

Custom errors are asserted with `vm.expectRevert(NullScriptRegistry.<Error>.selector)`.
`vm.warp` moves the clock; `vm.deal` funds accounts. Grouped by the property each
test pins down.

---

## describe("redaction hides the script")

```
✓ test_AnswerNullBeforeRestore     after commit, getSubmission → revealed=false,
                                   answer="" (plaintext is null on-chain)
✓ test_ComputeCommitmentMatches    on-chain computeCommitment === off-chain
                                   keccak256(abi.encode(...))
```

## describe("restore: right person, right answer, right time")

```
✓ test_RestoreValid                       in-window, correct answer+salt → Restored, eligible
✗ test_RevertRestore_WrongAnswer          wrong answer            → FingerprintMismatch
✗ test_RevertRestore_WrongSalt            wrong salt             → FingerprintMismatch
✗ test_StolenFingerprintCannotBeRestored  restore another's fp under your
                                          address → FingerprintMismatch
✗ test_RevertRestore_EmptyAnswer          empty answer           → BadAnswerLength
✗ test_RevertRestore_BeforeWindow         restore during submit  → RestoreNotOpen
✗ test_RevertRestore_AfterWindow          restore after cutoff    → RestoreClosed
✗ test_RevertRestore_NoScript             restore with no script → NoScript
✗ test_RevertRestore_Twice                restore an already-restored → AlreadyRestored
```

## describe("submission integrity")

```
✓ test_SubmitCommitment             a redacted script is recorded; state = Redacted
✗ test_RevertCommit_Twice           second commit by same address → AlreadySubmitted
✗ test_RevertCommit_AfterCutoff     commit past the submit cutoff  → SubmitClosed
✗ test_RevertCommit_Empty           zero fingerprint               → EmptyFingerprint
✗ test_RevertCommit_UnknownBrief    commit to a missing brief      → UnknownBrief
```

## describe("create / judge / finalize / abandon")

```
✓ test_CreateBrief                    funded, winner = NO_WINNER, stage = Submit
✗ test_RevertCreate_NoReward          no reward            → RewardRequired
✗ test_RevertCreate_BadCutoffs        restore ≤ submit      → BadCutoffs
✗ test_RevertCreate_CutoffInPast      submit in the past    → BadCutoffs

✓ test_JudgeAll_NonRitualChain        empty llmInput off Ritual → compiled, stage Compiled
✗ test_RevertJudge_NotOwner           non-owner judges      → NotOwner
✗ test_RevertJudge_BeforeRestoreCutoff judge too early       → RestoreNotFinished
✗ test_RevertJudge_NoRestored         judge with 0 restored → NoRestoredScripts
✗ test_RevertJudge_Twice              judge again           → AlreadyCompiled

✓ test_Finalize_PaysWinner            reward paid, stage = Executed, winner set
✗ test_RevertFinalize_BeforeJudge     finalize before compile → NotCompiled
✗ test_RevertFinalize_UnrestoredWinner pick an unrestored script → WinnerNotRestored

✓ test_AbandonBrief_WhenNoneRestored  no restored after cutoff → owner refunded
✗ test_RevertAbandon_WhenSomeoneRestored  a restored exists  → CannotAbandon
✗ test_RevertAbandon_BeforeRestoreCutoff  too early           → CannotAbandon

✓ test_FullLifecycle                  create → commit → restore → judge → finalize
```

---

## live on Ritual L1 (manual)

```
contract  0x23447Cc9ee5D96B7584e1BcCb567E74034DE20fe

1. createBounty with MILLISECOND deadlines (Ritual block.timestamp is ms)
2. commit from two addresses → getSubmission shows empty answer
3. after submit cutoff: restore — wrong salt reverts, correct one restores
4. after restore cutoff: deposit ~0.4 RITUAL to RitualWallet, then
   judgeAll WITH gas: 6_000_000 → read verdict from getBounty
5. finalizeWinner → reward lands with the chosen restored author
6. edge: let restore lapse with 0 restored → abandonBrief refunds the owner
```

The frontend↔contract fingerprint parity check was run against this live
deployment and matched byte-for-byte.
