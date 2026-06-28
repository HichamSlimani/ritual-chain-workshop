# NullScript Judge — Architecture

A design note in the project's own idiom: data as fields, flow as functions,
privacy as a property you can check.

---

## struct: where every field lives

| field | location while Submit is open | after Restore |
|-------|-------------------------------|---------------|
| `answer` (plaintext) | author's machine only | on-chain (`Script.answer`) |
| `salt` | author's machine only | on-chain |
| `fingerprint` | on-chain (`Script.fingerprint`) | on-chain |
| `ScriptState` | `Redacted` | `Restored` |
| reward | locked in contract | paid to winner |
| `verdict` (AI bytes) | — | on-chain (`Brief.verdict`) |

**The privacy property, stated precisely:** for any script in the `Redacted`
state, `getSubmission` returns an empty `answer`. The plaintext only ever
appears after a reveal that the contract has verified. So the only thing an
observer can read during submission is a preimage-resistant hash.

---

## property: temporal vs total secrecy

NullScript implements **temporal secrecy** — hidden during submission, public at
restore (before the AI compiles). That is sufficient to defeat the copy attack,
because the submit window is already shut by restore time.

**Total secrecy** — hidden even through judging — is the Ritual-native variant
sketched at the end. The contract is shaped so it can be layered on without
changing the four required signatures the UI already calls.

---

## fn fingerprint(): the commitment

```
fingerprint = keccak256(abi.encode(answer, salt, msg.sender, briefId))
```

`abi.encode` is deliberate: the dynamic `answer` string is length-prefixed and
32-byte aligned, removing any boundary ambiguity between adjacent dynamic
fields. The client computes the identical hash; parity was checked live against
the contract's `computeCommitment` view (same bytes, both sides).

Field bindings double as the security model:
- `msg.sender` → a copied fingerprint can't be restored by another address.
- `briefId` → a fingerprint can't be replayed onto another brief.
- `salt` → a short/guessable answer can't be brute-forced out of the hash.

---

## fn judgeAll(): one batch, not N calls

```
restored scripts ─┐
                  ├─▶ one prompt ─▶ judgeAll(briefId, llmInput) ─▶ 0x0802 (TEE)
rubric ───────────┘                          │
redacted/unrestored ─▶ excluded               ▼
                                       Brief.verdict (bytes)
```

The frontend gathers every restored script, builds a single `messagesJson` with
each answer numbered `[0..n]` plus the rubric, and encodes a request for the LLM
precompile at `0x0802` (model `zai-org/GLM-4.7-FP8`). One call covers the whole
field — never one inference per script.

Two resilience choices:
- `judgeAll` is sent with **`gas: 6_000_000`** (the async replay needs ~1.09M;
  the auto-estimate covers only the cheap first pass).
- `judgeAll` **does not revert on an LLM-side error** — a revert inside the async
  replay would roll back `compiled = true` and wedge the brief. The verdict is
  stored only on a clean response.

---

## fn finalizeWinner(): the human boundary

`judgeAll` writes bytes; it never moves money. `finalizeWinner` is a separate,
owner-only call that must target a `Restored` script. A hallucinated or
prompt-injected verdict therefore cannot drain the reward — a person ratifies
the result and is accountable for it.

`abandonBrief` is the escape hatch: if the restore window closes with zero
restored scripts, the owner recovers the locked reward instead of stranding it.

---

## on-chain vs off-chain

- **On-chain:** fingerprints, per-script state, the AI verdict bytes, reward
  custody and all access control.
- **Off-chain:** the plaintext answers + salts before restore (the local reveal
  kit), and the batch LLM request the frontend builds for `judgeAll`.

---

## advanced: total secrecy through judging (design)

To keep scripts hidden through compilation: the author ECIES-encrypts the answer
to a live Ritual TEE executor's public key instead of hashing it; the contract
stores only a ciphertext reference + digest; `judgeAll` passes the encrypted
scripts to the precompile as `encryptedSecrets[]`; the TEE decrypts privately,
compiles the batch, and returns a ranking — plaintext never touching the public
chain. A post-compile bundle reference + `keccak256(bundle)` keeps the result
auditable without leaking anything early.

NullScript ships the commit-reveal version (any EVM chain, one hash per author,
trivially audited by re-hashing each restore) and keeps the encrypted route as a
clean upgrade.

---

## portability

Off Ritual the LLM precompile has no code: pass an empty `llmInput` to
`judgeAll` and the lifecycle still completes (this is how the 32 tests run). On
Ritual the batch request is built off-chain and passed in.
