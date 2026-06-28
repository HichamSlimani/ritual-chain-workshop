# Reflection — NullScript Judge

`// What should be public, what should stay hidden, and what should be decided`
`// by AI versus by a human in a bounty system?`

```
public   = brief + rubric + reward + deadlines + every fingerprint
hidden   = the script contents, until the submit window closes
ai       = reading all restored scripts at once and ranking them by the rubric
human    = the final pick and the payout
```

The rules of a contest have to be public or no one can trust it: the brief, the
rubric, the reward, the cutoffs, and the fingerprint of every entry should all
be auditable after the fact. The scripts themselves must stay redacted while
submissions are open — a readable answer lets a latecomer copy the best idea and
win a race they never ran, which is the exact unfairness this design removes.
Once the window closes the answers can safely be restored in the clear
(commit-reveal) or, when a brief needs it, stay encrypted and be judged inside a
TEE. Reading every eligible script at once and scoring it against a rubric is
heavy, repetitive, consistency-sensitive work, so the AI should run the batch
review. But the AI only recommends: models can be prompt-injected, can
hallucinate scores, and answer to no one when money moves. The final decision
and the payout belong to a human owner, who can check the verdict against the
rubric, reject a gamed result, and stand behind it. Keep the rules in plain
sight, keep the scripts null until the cutoff, let the AI scale the reading, and
let a human execute the result.
