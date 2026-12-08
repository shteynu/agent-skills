---
name: development-factory
description: Engineering entry point - triages substantial tasks into lines of work, role chains (product, architect, standard or atomic-step implementer, reviewer, QA, evals), topology (Light SDD, subagents, parallel sessions, phases), project constitution, skill gaps and retrospectives. Not for questions, lookups or single edits.
metadata:
  tree-code: E11
  depends-on: session-management, task-tracker, product-spec, architecture-decisions, implementation, code-review, qa-testing, agent-evals, skill-authoring, orchestration, human-gates, gate-management
---

# Development Factory

Draft: an evaluation baseline is recorded (at the ceiling; see
[references/eval-set.md](references/eval-set.md)), but there is one consumer
so far and no approval by the layer's owner
([skill-authoring](../skill-authoring/SKILL.md) `Done`).

## How to read this skill

Always in force:
- `The factory's job`: separates organising work from doing it.
- `Intake`: every task passes it and most leave at once (avoids a tax on small work).
- `Contract`: the factory role's input, output and limits.

Conditional:
- `Lines of work`: intake found a substantial task.
- `Roles`: lines need role chains or returns (`standard` / `atomic-step` rules,
  staffing: [references/roles.md](references/roles.md)).
- `Choosing the topology`: lines are known or topology breaks (`light-sdd`:
  [references/light-sdd.md](references/light-sdd.md)).
- `Running`: plan recorded; constitution invariants, skill gaps or
  retrospective open [references/evolution.md](references/evolution.md).

Formats and evals: [references/run-plan.md](references/run-plan.md) (plan),
[references/constitution.md](references/constitution.md) (local invariants),
[references/skill-gaps.md](references/skill-gaps.md) (gap log),
[references/eval-set.md](references/eval-set.md) (factory evals).

Conditional: `Working standalone` — no binding, missing role skill, or no session support.

## The factory's job

The factory decides how a task is organised: how many workers, in which
kind of session, on which branches, with which skills. Then it hands the
plan to [session-management](../session-management/SKILL.md), which runs
it.

- Every decision is written down with its reason, in the run plan. A
  decision without a recorded reason cannot be checked, and a replacement
  manager cannot keep it.
- Organising is cheaper than it looks only when it is light. The factory
  never adds sessions, files or ceremony that the task does not need.
- In the simplest topology the factory and the worker are the same session.
  That is a valid outcome, not a failure to delegate.

## Intake

Every task passes the intake first. It answers four questions from the
request, the repository and the project's agent instructions:

1. **Goal**, in one sentence, and **done when**, as checks that can be run.
2. **Decisions that belong to people** on the way
   ([human-gates](../human-gates/SKILL.md)).
3. **Size**: how many steps, which areas of the repository, whether it fits
   one context.
4. **Consent**: whether the owner has allowed multi-agent work for this
   project ([orchestration](../orchestration/SKILL.md) `Autonomous runs`).

A task is **small** when it is a question, a lookup, a single edit, or a few
steps in one area with no human decision on the way. A small task leaves the
intake at once: the session does it, with no plan and no files. Say nothing
about the factory to the owner.

Everything else is **substantial** and goes on to `Lines of work`. When in
doubt, treat it as small and come back if it grows: a task that grows past
one area or one context during work re-enters the intake.

## Lines of work

Split a substantial task into lines. A line is work with its own branch,
task file and done-when, which can be checked and merged on its own
([task-tracker](../task-tracker/SKILL.md) `Parallel work`).

For each line record: its goal, done-when, the files or areas it touches,
the lines it needs results from, the human decisions on it, and the skills
it needs. Two lines that touch the same files depend on each other even if
neither needs the other's result.

Do not split for its own sake. One line is the right answer for most tasks.

## Roles

A line passes through roles (`product`, `architect`, `implementer`, `reviewer`,
`QA`, `evals`) via files; `reviewer` and `QA` always run with a fresh context on
the binding's full model and effort, never downgraded. Returns go back one role
(limit two by default); human gates stay between roles. Full chains,
`standard` vs `atomic-step`, parallel QA and `Staffing with skills`:
[references/roles.md](references/roles.md); plan format:
[references/run-plan.md](references/run-plan.md).

## Choosing the topology

Take the first topology whose condition holds, and record why the ones
before it did not:

| Topology | Condition |
| --- | --- |
| **Light SDD** | One self-contained line with no cross-boundary, schema, interface, technology-choice or role-skill change and no unresolved human gate, where the binding enables `light-sdd` (or the owner explicitly asked for a light run) and the work slices into bounded micro-tasks with exact files and checks ([references/light-sdd.md](references/light-sdd.md)). |
| **This session** | One line, it fits one context, and no piece of it is independent enough to hand off. |
| **This session with subagents** | One line, but it has pieces that return a result inside one step: a search across many files, an evaluation of work outside the line, separate parts of one change that do not share files. The line's own reviewer, QA or evals in a subagent is not such a piece (`Roles are not lines`). |
| **Parallel sessions** | Two or more lines that need no result from each other and touch no common files, and the owner has consented to multi-agent work. |
| **Chain of phases** | Lines depend on each other in order, or the whole does not fit one context. Each phase is a session on its own branch, opened when the one before ends. |

Combinations are allowed: a chain of phases whose phases use subagents, or
parallel lines inside one phase. Record each level.

- **No consent.** Record the topology you would choose as `preferred` (with
  why), run in this session or as an owner-started chain (`kind`), and ask
  once. Unrecorded required consent counts as `no`, not `unknown`.
- **Limits.** Writer concurrency, budget and models come from the binding via
  [session-management](../session-management/SKILL.md) and
  [run-operations.md](../session-management/references/run-operations.md)
  `Run limits and closing`.
- **Roles are not lines.** Role subagents (`reviewer`, `QA`, `evals`) keep the
  line's topology (`This session`); a role counts toward topology only as its
  own session.
- **Revisit** when an assumption breaks, an independent line appears, a line
  stalls, or a worker's context degrades; record the change and reason.

The record format is in [references/run-plan.md](references/run-plan.md).
When `Light SDD` is chosen, follow [references/light-sdd.md](references/light-sdd.md)
(3 stages without a run register, hard exclusions, and automatic upgrade).

## Running

Record the plan ([references/run-plan.md](references/run-plan.md)) as the
first section of the run register
([session-management](../session-management/SKILL.md) `The run register`),
then hand it to session-management. For `This session` and `Light SDD`,
there is no register; the task file is enough.

- session-management opens, briefs, checks, continues and replaces sessions;
- the factory is consulted again when a topology must be revisited, a gap
  signal fires, or a phase ends;
- open [references/evolution.md](references/evolution.md) whenever a local
  architectural invariant surfaces (`Project constitution`), a skill-gap
  signal fires (`Skill gaps`), or a phase or run ends (`Retrospective`).

## Working standalone

Without the tree:

- **No binding:** defaults apply (`inherited` model/effort — never invent
  `implementer_atomic`; gap signal after two repeats), recorded as defaults.
  Parallel sessions need owner consent here; `Light SDD` needs owner
  confirmation of the short contract and skipping separate QA.
- **No project constitution:** default `docs/constitution.md`; ask before
  creating it and confirm each rule (no provisional entries).
- **Missing role skill / no session open:** brief carries the role rule below;
  use `Light SDD`, this session or subagents (reviewer/QA still fresh
  subagents; note lost session separation).

Parent rules in brief:

- [session-management](../session-management/SKILL.md): run register, one writer per worktree, reports are claims.
- [task-tracker](../task-tracker/SKILL.md): one branch and task file per line; never discard others' work.
- [product-spec](../product-spec/SKILL.md): numbered criteria with checks; open questions instead of guesses.
- [architecture-decisions](../architecture-decisions/SKILL.md): ADR for boundaries/schemas; `proposed` until owner approves.
- [implementation](../implementation/SKILL.md): small verified steps to spec; stop when silent; never self-accept.
- [code-review](../code-review/SKILL.md): fresh context, findings with scenario/severity; return, never fix.
- [qa-testing](../qa-testing/SKILL.md): spec-first tests including failure paths.
- [agent-evals](../agent-evals/SKILL.md): role edits run eval set; fail on drop from baseline.
- [skill-authoring](../skill-authoring/SKILL.md): reading map, deps, `Working standalone`, draft until evaluated/approved.
- [orchestration](../orchestration/SKILL.md): visible failure; multi-agent only with consent; separate branches.
- [human-gates](../human-gates/SKILL.md): person's decision is prepared, never made by an agent.
- [gate-management](../gate-management/SKILL.md): tested, mutated CI/edit gates for repo-shape rules; never weaken gates.

## Contract

- **Input:** owner's request, agent instructions, binding, task files, run
  register, project constitution and gap log when present (missing binding
  values take defaults above, recorded as defaults).
- **Output:** run plan in the register (or short contract and micro-tasks in
  the task file for `Light SDD`), with role chains and placement;
  constitution entries/triage, gap log, skill proposals, retrospective notes.
  For a small task: nothing.
- **Does not:** do a worker's role; review own lines; put reviewer/QA in the
  implementer's context; run a role below its binding model/effort or downgrade
  reviewer/QA/product/architect for `atomic-step`; approve specs/ADRs or own
  skill proposals; add constitution rules that widen permissions, loosen gates
  or move human gates; grant permissions; start parallel sessions without
  consent.
- **Escalate when:** goal or done-when is unclear; topology needs an owner
  choice; return loop hits its limit; gap/constitution needs widening a
  permission or gate; plan exceeds session/budget limits; client lacks a
  binding model/effort or binding values break `Where each role runs`
  ([agent-foundations](../agent-foundations/SKILL.md) `Escalation`).
