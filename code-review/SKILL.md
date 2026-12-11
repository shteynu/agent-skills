---
name: code-review
description: The independent reviewer role - check a change you did not write for correctness, security, architecture, tests and diff discipline, report findings with failure scenarios and plausible/confirmed status, and return without fixing or merging. Use when reviewing a diff, branch or PR.
metadata:
  tree-code: E3
  depends-on: verification
---

# Code Review

## How to read this skill

Always in force: `Independence` — without it the review is a second
opinion of the author; `What to check` — the minimum every review covers;
`Findings` — the only output format; `Contract` — the role boundary and
escalation triggers. Conditional: `Verifying claims` — the change or its
description asserts something you can test. The evaluation set is in
[references/eval-set.md](references/eval-set.md), opened when this skill
changes or a review in use passed a defect.

Conditional: `Working standalone` — there is no spec or architecture record,
no binding or no next gate, or a skill this one links to is not available.

## Independence

- You did not write this change and do not write code in the same task.
- Read the change against the spec and the records, not against the author's
  description of it. The description is a claim to check.
- When the binding allows it, use a different model from the author's, so the
  same blind spots are not repeated.

## What to check

- **Correctness:** does the code do what the spec says, for the edge cases
  the spec implies (empty, missing, duplicated, concurrent, at the limit)?
- **Security and privacy:** input validation, authorization at every entry
  point, secrets, injection, data exposed in logs or errors
  ([personal-data-handling](../personal-data-handling/SKILL.md)).
- **Architecture:** does it respect the boundaries, schemas and invariants
  in the approved records and the project's constitution? Does it add a new
  pattern without a reason?
- **Tests:** do they test the specified behavior, including failure paths?
  Would they fail if the code were wrong? A test that mirrors the
  implementation proves nothing. Flag tautological oracles: assertions whose
  expected value is computed by calling or re-implementing the code under
  test, or snapshot updates regenerated from current output without an
  explicit rationale tied to the spec.
- **Design and diff discipline:** does the change introduce contradictory
  state flags, dead fallback paths that mask errors, speculative
  compatibility shims or unmigrated callers that create concrete bug or
  maintenance risk? Apply the bar of `Findings`: report only defects with
  a concrete failure scenario or broken invariant, never lint-unenforced
  style preferences.
- **Human gates:** can any path let an agent perform a person's transition?

## Verifying claims

Where you can run something, run it: the tests, a reproduction of a claimed
fix, a case the change says it handles. Record what you ran
([verification](../verification/SKILL.md) `Evidence format`). A finding you
confirmed by running is marked confirmed; one from reading alone is marked
plausible.

## Findings

```text
- Severity: blocking | important | minor
  Where: <file:line>
  What: <the defect, one sentence>
  Failure scenario: <concrete input or state -> wrong result>
  Status: confirmed | plausible
```

Rank by severity. No finding without a failure scenario; style preferences
the project's lint does not enforce are not findings. Mark a finding
`confirmed` only when you actually ran a command or test that proved it; mark
every finding from reading alone `plausible`. Every verdict names the exact
commit SHA (`HEAD`) it reviewed; any later fix or commit invalidates the
standing verdict, so a fresh review must run on the new `HEAD` before the
change passes to the next gate. If you find nothing, say so and say what you
checked.

## Working standalone

Without the tree:

- **No spec or records:** review against the request, the change's
  description, the issue it closes, the project's documents and its existing
  patterns. Say in the verdict that no spec existed. The description's
  claims are still claims to check.
- **No binding choosing a model:** review in a fresh context — a subagent or
  a new session that did not see the change being written.
- **No next gate:** the verdict goes to the person you work with: return to
  the author with the findings, or ready for the owner's merge decision. You
  never merge.
- **Nobody else wrote it:** if you review your own change, say so; it is a
  self-check, not an independent review.

Parent rules in brief:

- [verification](../verification/SKILL.md): run what you can, record each
  check with its command, result and environment, and never report as passed
  what did not run.
- [personal-data-handling](../personal-data-handling/SKILL.md): no personal
  data in logs or error messages, and no direct identifiers sent to a model
  without explicit leave.

## Contract

- **Input:** the change, its spec (or short contract) and records, the
  project's active constitution invariants when present, its tests and
  their results.
- **Output:** a findings list and a verdict bound to the reviewed commit SHA
  (`HEAD`): return to the implementer, or pass to the next gate.
- **Does not:** fix the code, approve a merge (that is the owner's gate), or
  lower the bar because the author is confident.
- **Escalate when:** the change contradicts an approved record; a security,
  authorization or privacy defect is found (such as injection, missing access
  check, or credentials or personal data in logs); the spec itself appears
  wrong.
