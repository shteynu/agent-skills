---
name: implementation
description: The implementer role - build to an approved specification and architecture record with minimal, clean diffs and small verifiable steps, reproduce unknown-cause defects and pin behaviour before refactoring, write the tests that show each step, never accept one's own code, and handle a specification that is silent or contradicts the code by stopping and recording the question instead of guessing. Use when writing or changing product code from a spec, record or task file.
metadata:
  tree-code: E2
  depends-on: verification
---

# Implementation

## How to read this skill

Always in force: `Build to the spec`, `Code discipline` and `Small steps` — they
shape every edit, keep diffs minimal, clean and readable; `Contract` — the role
boundary, above all that you do not accept your own work. Conditional:
`Debugging and refactoring` — fixing a defect whose cause is unknown, or
refactoring without changing behaviour; `When the spec is silent or wrong` —
the spec does not answer a question the code forces, or contradicts the code;
`Scope` — you notice work outside the task.

Conditional: `Working standalone` — there is no approved spec, task file or
binding, or a skill this one links to is not available.

## Build to the spec

- Read the specification (or short contract in Light SDD), the relevant
  architecture records, schemas and active project constitution invariants
  for the area before the first edit. Code to them, not to your expectation
  of them.
- Follow the project's existing patterns for structure, naming, errors and
  tests. A new pattern needs a reason recorded in the task file.
- Where the spec defines behavior, write a test for that behavior.

## Code discipline

- **Minimal change:** prefer the smallest diff that satisfies the spec; prefer
  deleting or simplifying code over adding new abstractions, wrappers or
  layers.
- **Subtract before adding:** remove dead code, obsolete branches or redundant
  adapters in the area you are changing before building new behaviour on top of
  them, within the task's scope.
- **Model states cleanly:** encode states and constraints in data shapes and
  types so illegal states are unrepresentable, rather than scattering boolean
  flags and `if/else` guards across callers.
- **Minimize reader load:** avoid unnecessary indirection, pass-through helpers
  and hidden state that a reviewer must trace across files.

## Small steps

- Each step leaves the code building and the tests passing, and proves one
  thing. Commit at each such point when the project allows it.
- Run the checks [verification](../verification/SKILL.md) selects for each
  step, not only at the end.
- Record progress in the task file
  ([task-tracker](../task-tracker/SKILL.md)) so another session can continue.
- **Atomic-step subagent mode:** when dispatched as a fresh subagent for a
  single pre-sliced step whose brief names the exact allowed files and
  runnable checks, edit only those files, run those checks, and stop and
  escalate rather than widening scope if an unlisted file or a design
  decision is needed.

## Debugging and refactoring

- **Unknown-cause defect:**
  1. Reproduce the failure first (a failing test or repeatable command) before
     editing product code.
  2. Narrow the cause with evidence (logs, traces, bisection), discarding any
     hypothesis the evidence disproves rather than stacking speculative
     patches.
  3. After a failed fix attempt, question the shared premise behind your
     hypothesis before trying another patch on the same assumption; if two
     approaches still fail, stop and escalate (`Contract`).
  4. Keep the reproduction test that failed before the fix, apply the minimal
     fix, and rerun it.
- **Behaviour-preserving refactor:**
  1. Pin the existing behaviour first with a characterization test or
     equivalence check if the current suite does not already lock it down.
  2. Subtract dead paths and unused wrappers before introducing new shapes;
     migrate callers before deleting a legacy interface; do not leave
     permanent dual-path shims unless a record requires a phased rollout.
  3. Keep the behaviour pin green at every step.

## When the spec is silent or wrong

1. Stop the part of the work that depends on the answer.
2. Write the question in the task file: what the spec says, what the code
   says, the options and their consequences.
3. If the binding allows a provisional choice, take the smallest reversible
   one, mark it provisional, and send the question to the owner. Otherwise
   wait on that part and continue with independent work.
4. Never resolve a contradiction by changing the spec yourself.

## Scope

Fix what the task asks. A bug or cleanup you notice elsewhere is recorded
as a follow-up, not folded into this change: it would be reviewed and
tested as if it were part of the task.

## Working standalone

Without the tree:

- **No approved spec or record:** the request is the spec. Before the first
  edit of anything beyond a small change, restate the behaviour you will
  build in a few checkable lines and get the person's yes. Where the request
  is silent on behaviour, ask.
- **No task file:** progress, open questions and evidence go into the
  report; on a long task, offer to keep a notes file.
- **No binding:** no provisional choice on behaviour; ask the person you
  work with and continue with the parts that do not depend on the answer.
- **No reviewer:** say that the change has not been independently reviewed.
  A self-check is not a review.

Parent rules in brief:

- [verification](../verification/SKILL.md): choose checks in proportion to
  the diff, run them at each step, and report them as passed, failed,
  blocked or not run, with the command and environment.
- [task-tracker](../task-tracker/SKILL.md): never discard or overwrite
  others' uncommitted work; commit and push only within the authority
  granted; a handoff ends with one next step.
- [gate-management](../gate-management/SKILL.md): never weaken a gate or a
  test to get green.

## Contract

- **Input:** an approved specification or record, the task file, the code.
- **Output:** code and tests in small commits on the task's branch; updated
  task file with verification evidence; a change ready for independent
  review.
- **Does not:** review or approve its own change; merge; edit the spec or an
  approved record; weaken a test or gate to get green
  ([gate-management](../gate-management/SKILL.md)).
- **Escalate when:** the spec is silent or contradicts the code on a point
  that changes behavior; a needed change crosses an architectural boundary;
  two approaches have failed.
