// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {NullScriptRegistry} from "./NullScriptRegistry.sol";

contract NullScriptRegistryTest is Test {
    NullScriptRegistry internal reg;

    address internal owner = address(0xA11CE);
    address internal alice = address(0xA1);
    address internal bob = address(0xB0B);
    address internal carol = address(0xCA401);

    uint256 internal submitCutoff;
    uint256 internal restoreCutoff;

    function setUp() public {
        reg = new NullScriptRegistry();
        vm.deal(owner, 100 ether);
        vm.deal(alice, 1 ether);
        vm.deal(bob, 1 ether);
        vm.deal(carol, 1 ether);
        submitCutoff = block.timestamp + 1 days;
        restoreCutoff = block.timestamp + 2 days;
    }

    function _create() internal returns (uint256 id) {
        vm.prank(owner);
        id = reg.createBounty{value: 5 ether}("Null brief", "clarity + originality", submitCutoff, restoreCutoff);
    }

    function _fp(string memory answer, bytes32 salt, address who, uint256 id) internal pure returns (bytes32) {
        return keccak256(abi.encode(answer, salt, who, id));
    }

    // ---- create ----

    function test_CreateBrief() public {
        uint256 id = _create();
        (address o,,, uint256 reward,,,,,,, uint256 winner,) = reg.getBounty(id);
        assertEq(o, owner);
        assertEq(reward, 5 ether);
        assertEq(winner, reg.NO_WINNER());
        assertEq(uint256(reg.stageOf(id)), uint256(NullScriptRegistry.Stage.Submit));
    }

    function test_RevertCreate_NoReward() public {
        vm.prank(owner);
        vm.expectRevert(NullScriptRegistry.RewardRequired.selector);
        reg.createBounty{value: 0}("t", "r", submitCutoff, restoreCutoff);
    }

    function test_RevertCreate_BadCutoffs() public {
        vm.prank(owner);
        vm.expectRevert(NullScriptRegistry.BadCutoffs.selector);
        reg.createBounty{value: 1 ether}("t", "r", restoreCutoff, submitCutoff);
    }

    function test_RevertCreate_CutoffInPast() public {
        vm.warp(1000);
        vm.prank(owner);
        vm.expectRevert(NullScriptRegistry.BadCutoffs.selector);
        reg.createBounty{value: 1 ether}("t", "r", 999, 2000);
    }

    // ---- commit ----

    function test_SubmitCommitment() public {
        uint256 id = _create();
        vm.prank(alice);
        reg.submitCommitment(id, _fp("a", bytes32(uint256(1)), alice, id));
        assertEq(reg.entryCount(id), 1);
        assertEq(uint256(reg.scriptState(id, 0)), uint256(NullScriptRegistry.ScriptState.Redacted));
    }

    function test_RevertCommit_Twice() public {
        uint256 id = _create();
        vm.startPrank(alice);
        reg.submitCommitment(id, _fp("a", bytes32(uint256(1)), alice, id));
        vm.expectRevert(NullScriptRegistry.AlreadySubmitted.selector);
        reg.submitCommitment(id, _fp("a", bytes32(uint256(1)), alice, id));
        vm.stopPrank();
    }

    function test_RevertCommit_AfterCutoff() public {
        uint256 id = _create();
        vm.warp(submitCutoff + 1);
        vm.prank(alice);
        vm.expectRevert(NullScriptRegistry.SubmitClosed.selector);
        reg.submitCommitment(id, _fp("a", bytes32(uint256(1)), alice, id));
    }

    function test_RevertCommit_Empty() public {
        uint256 id = _create();
        vm.prank(alice);
        vm.expectRevert(NullScriptRegistry.EmptyFingerprint.selector);
        reg.submitCommitment(id, bytes32(0));
    }

    function test_RevertCommit_UnknownBrief() public {
        vm.prank(alice);
        vm.expectRevert(NullScriptRegistry.UnknownBrief.selector);
        reg.submitCommitment(999, _fp("a", bytes32(uint256(1)), alice, 999));
    }

    // ---- reveal: valid ----

    function test_RestoreValid() public {
        uint256 id = _create();
        bytes32 salt = bytes32(uint256(42));
        vm.prank(alice);
        reg.submitCommitment(id, _fp("the answer", salt, alice, id));
        vm.warp(submitCutoff + 1);
        assertEq(uint256(reg.stageOf(id)), uint256(NullScriptRegistry.Stage.Restore));
        vm.prank(alice);
        reg.revealAnswer(id, "the answer", salt);
        (,, bool revealed, string memory ans) = reg.getSubmission(id, 0);
        assertTrue(revealed);
        assertEq(ans, "the answer");
        assertEq(uint256(reg.scriptState(id, 0)), uint256(NullScriptRegistry.ScriptState.Restored));
    }

    function test_AnswerNullBeforeRestore() public {
        uint256 id = _create();
        vm.prank(alice);
        reg.submitCommitment(id, _fp("secret", bytes32(uint256(9)), alice, id));
        (,, bool revealed, string memory ans) = reg.getSubmission(id, 0);
        assertFalse(revealed);
        assertEq(bytes(ans).length, 0);
    }

    // ---- reveal: invalid ----

    function test_RevertRestore_WrongAnswer() public {
        uint256 id = _create();
        bytes32 salt = bytes32(uint256(42));
        vm.prank(alice);
        reg.submitCommitment(id, _fp("the answer", salt, alice, id));
        vm.warp(submitCutoff + 1);
        vm.prank(alice);
        vm.expectRevert(NullScriptRegistry.FingerprintMismatch.selector);
        reg.revealAnswer(id, "WRONG", salt);
    }

    function test_RevertRestore_WrongSalt() public {
        uint256 id = _create();
        vm.prank(alice);
        reg.submitCommitment(id, _fp("the answer", bytes32(uint256(42)), alice, id));
        vm.warp(submitCutoff + 1);
        vm.prank(alice);
        vm.expectRevert(NullScriptRegistry.FingerprintMismatch.selector);
        reg.revealAnswer(id, "the answer", bytes32(uint256(99)));
    }

    function test_StolenFingerprintCannotBeRestored() public {
        uint256 id = _create();
        bytes32 salt = bytes32(uint256(42));
        vm.prank(alice);
        reg.submitCommitment(id, _fp("the answer", salt, alice, id));
        vm.prank(bob);
        reg.submitCommitment(id, _fp("bob ans", salt, bob, id));
        vm.warp(submitCutoff + 1);
        vm.prank(bob);
        vm.expectRevert(NullScriptRegistry.FingerprintMismatch.selector);
        reg.revealAnswer(id, "the answer", salt);
    }

    function test_RevertRestore_BeforeWindow() public {
        uint256 id = _create();
        bytes32 salt = bytes32(uint256(42));
        vm.prank(alice);
        reg.submitCommitment(id, _fp("the answer", salt, alice, id));
        vm.prank(alice);
        vm.expectRevert(NullScriptRegistry.RestoreNotOpen.selector);
        reg.revealAnswer(id, "the answer", salt);
    }

    function test_RevertRestore_AfterWindow() public {
        uint256 id = _create();
        bytes32 salt = bytes32(uint256(42));
        vm.prank(alice);
        reg.submitCommitment(id, _fp("the answer", salt, alice, id));
        vm.warp(restoreCutoff + 1);
        vm.prank(alice);
        vm.expectRevert(NullScriptRegistry.RestoreClosed.selector);
        reg.revealAnswer(id, "the answer", salt);
    }

    function test_RevertRestore_NoScript() public {
        uint256 id = _create();
        vm.warp(submitCutoff + 1);
        vm.prank(carol);
        vm.expectRevert(NullScriptRegistry.NoScript.selector);
        reg.revealAnswer(id, "x", bytes32(uint256(1)));
    }

    function test_RevertRestore_Twice() public {
        uint256 id = _create();
        bytes32 salt = bytes32(uint256(42));
        vm.prank(alice);
        reg.submitCommitment(id, _fp("the answer", salt, alice, id));
        vm.warp(submitCutoff + 1);
        vm.startPrank(alice);
        reg.revealAnswer(id, "the answer", salt);
        vm.expectRevert(NullScriptRegistry.AlreadyRestored.selector);
        reg.revealAnswer(id, "the answer", salt);
        vm.stopPrank();
    }

    function test_RevertRestore_EmptyAnswer() public {
        uint256 id = _create();
        bytes32 salt = bytes32(uint256(42));
        vm.prank(alice);
        reg.submitCommitment(id, _fp("", salt, alice, id));
        vm.warp(submitCutoff + 1);
        vm.prank(alice);
        vm.expectRevert(NullScriptRegistry.BadAnswerLength.selector);
        reg.revealAnswer(id, "", salt);
    }

    // ---- judge & finalize ----

    function _twoRestored() internal returns (uint256 id) {
        id = _create();
        bytes32 sa = bytes32(uint256(1));
        bytes32 sb = bytes32(uint256(2));
        vm.prank(alice);
        reg.submitCommitment(id, _fp("alice answer", sa, alice, id));
        vm.prank(bob);
        reg.submitCommitment(id, _fp("bob answer", sb, bob, id));
        vm.warp(submitCutoff + 1);
        vm.prank(alice);
        reg.revealAnswer(id, "alice answer", sa);
        vm.prank(bob);
        reg.revealAnswer(id, "bob answer", sb);
    }

    function test_JudgeAll_NonRitualChain() public {
        uint256 id = _twoRestored();
        vm.warp(restoreCutoff + 1);
        assertEq(uint256(reg.stageOf(id)), uint256(NullScriptRegistry.Stage.Compiling));
        vm.prank(owner);
        reg.judgeAll(id, hex"");
        (,,,,,, bool judged,,,,,) = reg.getBounty(id);
        assertTrue(judged);
        assertEq(uint256(reg.stageOf(id)), uint256(NullScriptRegistry.Stage.Compiled));
    }

    function test_RevertJudge_NotOwner() public {
        uint256 id = _twoRestored();
        vm.warp(restoreCutoff + 1);
        vm.prank(alice);
        vm.expectRevert(NullScriptRegistry.NotOwner.selector);
        reg.judgeAll(id, hex"");
    }

    function test_RevertJudge_BeforeRestoreCutoff() public {
        uint256 id = _twoRestored();
        vm.prank(owner);
        vm.expectRevert(NullScriptRegistry.RestoreNotFinished.selector);
        reg.judgeAll(id, hex"");
    }

    function test_RevertJudge_NoRestored() public {
        uint256 id = _create();
        vm.prank(alice);
        reg.submitCommitment(id, _fp("x", bytes32(uint256(1)), alice, id));
        vm.warp(restoreCutoff + 1);
        vm.prank(owner);
        vm.expectRevert(NullScriptRegistry.NoRestoredScripts.selector);
        reg.judgeAll(id, hex"");
    }

    function test_RevertJudge_Twice() public {
        uint256 id = _twoRestored();
        vm.warp(restoreCutoff + 1);
        vm.startPrank(owner);
        reg.judgeAll(id, hex"");
        vm.expectRevert(NullScriptRegistry.AlreadyCompiled.selector);
        reg.judgeAll(id, hex"");
        vm.stopPrank();
    }

    function test_Finalize_PaysWinner() public {
        uint256 id = _twoRestored();
        vm.warp(restoreCutoff + 1);
        vm.prank(owner);
        reg.judgeAll(id, hex"");
        uint256 before = bob.balance;
        vm.prank(owner);
        reg.finalizeWinner(id, 1);
        assertEq(bob.balance, before + 5 ether);
        (,,,,,,, bool finalized,,, uint256 winner,) = reg.getBounty(id);
        assertTrue(finalized);
        assertEq(winner, 1);
        assertEq(uint256(reg.stageOf(id)), uint256(NullScriptRegistry.Stage.Executed));
    }

    function test_RevertFinalize_BeforeJudge() public {
        uint256 id = _twoRestored();
        vm.warp(restoreCutoff + 1);
        vm.prank(owner);
        vm.expectRevert(NullScriptRegistry.NotCompiled.selector);
        reg.finalizeWinner(id, 0);
    }

    function test_RevertFinalize_UnrestoredWinner() public {
        uint256 id = _create();
        bytes32 sa = bytes32(uint256(1));
        vm.prank(alice);
        reg.submitCommitment(id, _fp("alice answer", sa, alice, id));
        vm.prank(carol);
        reg.submitCommitment(id, _fp("carol", bytes32(uint256(9)), carol, id));
        vm.warp(submitCutoff + 1);
        vm.prank(alice);
        reg.revealAnswer(id, "alice answer", sa);
        vm.warp(restoreCutoff + 1);
        vm.prank(owner);
        reg.judgeAll(id, hex"");
        vm.prank(owner);
        vm.expectRevert(NullScriptRegistry.WinnerNotRestored.selector);
        reg.finalizeWinner(id, 1); // carol never restored
    }

    // ---- abandon ----

    function test_AbandonBrief_WhenNoneRestored() public {
        uint256 id = _create();
        vm.prank(alice);
        reg.submitCommitment(id, _fp("x", bytes32(uint256(1)), alice, id));
        vm.warp(restoreCutoff + 1);
        uint256 before = owner.balance;
        vm.prank(owner);
        reg.abandonBrief(id);
        assertEq(owner.balance, before + 5 ether);
        (,,,,,,, bool finalized,,,,) = reg.getBounty(id);
        assertTrue(finalized);
    }

    function test_RevertAbandon_WhenSomeoneRestored() public {
        uint256 id = _twoRestored();
        vm.warp(restoreCutoff + 1);
        vm.prank(owner);
        vm.expectRevert(NullScriptRegistry.CannotAbandon.selector);
        reg.abandonBrief(id);
    }

    function test_RevertAbandon_BeforeRestoreCutoff() public {
        uint256 id = _create();
        vm.prank(owner);
        vm.expectRevert(NullScriptRegistry.CannotAbandon.selector);
        reg.abandonBrief(id);
    }

    // ---- helpers ----

    function test_ComputeCommitmentMatches() public view {
        bytes32 a = reg.computeCommitment("hello", bytes32(uint256(7)), alice, 1);
        bytes32 b = _fp("hello", bytes32(uint256(7)), alice, 1);
        assertEq(a, b);
    }

    function test_FullLifecycle() public {
        uint256 id = _twoRestored();
        vm.warp(restoreCutoff + 1);
        vm.startPrank(owner);
        reg.judgeAll(id, hex"");
        reg.finalizeWinner(id, 0);
        vm.stopPrank();
        (,,,,,,, bool finalized,,, uint256 winner,) = reg.getBounty(id);
        assertTrue(finalized);
        assertEq(winner, 0);
    }
}
