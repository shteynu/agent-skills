# Development Factory: Roles and Staffing

Open this when lines of work are known and each needs its chain of roles, when
a role hands work back to another, or when staffing lines with skills and
models. The factory overview and intake are in [../SKILL.md](../SKILL.md).

## Roles

A line of development work passes through roles. Each role has its own
skill, reads files and writes files; no role does another's work, and the
roles hand work to each other only through those files.

| Role | Skill | Reads | Writes |
| --- | --- | --- | --- |
| product | [product-spec](../../product-spec/SKILL.md) | the request | a spec with numbered acceptance criteria, each with a check |
| architect | [architecture-decisions](../../architecture-decisions/SKILL.md) | the spec | a decision record, schema drafts, implementation steps |
| implementer | [implementation](../../implementation/SKILL.md) | the approved spec and record | commits with tests on the line's branch |
| reviewer | [code-review](../../code-review/SKILL.md) | the diff, the spec, the record | findings and a verdict |
| QA | [qa-testing](../../qa-testing/SKILL.md) | the spec, not the code | tests from the spec and a coverage report |
| evals | [agent-evals](../../agent-evals/SKILL.md) | the changed role skill, prompt or model | the set's results against its baseline |

The binding may name a project skill that replaces a role's skill for the
project's own kind of work; the factory takes the binding's name.

### The chain for each kind of line

Take the first row that fits the line:

| Line | Chain |
| --- | --- |
| A change to an agent role skill, prompt or model assignment | implementer → evals → reviewer |
| A change that crosses components or roles, adds or changes a schema or an interface, or picks a technology | product → architect → implementer → reviewer → QA |
| A feature or any change of behaviour a user or a client sees | product → implementer → reviewer → QA |
| A bug fix whose cause is not yet known, or that changes what users see | implementer (reproduce with a failing test first) → reviewer → QA |
| A bug fix with a known cause in one area, or a refactor with no change of behaviour | implementer → reviewer |

- **Skip product** when an approved spec for the line already exists, or the
  request itself states acceptance criteria that can each be checked;
  record that text as the spec.
- **Human gates sit between roles.** The spec and the decision record are
  approved by whoever the binding names before the implementer starts;
  where the binding allows, provisionally. Merging stays the owner's
  ([human-gates](../../human-gates/SKILL.md)).
- **Returns go back one role.** Reviewer findings and failing QA tests go
  back to the implementer; a spec found silent or wrong goes back to
  product. When a role reports that the spec contradicts the code or
  another requirement, the line goes to product, not back to the
  implementer: product answers with a new version or a question to the
  owner ([product-spec](../../product-spec/SKILL.md) `Approval and versions`).
  After the same return on the same cause the number of times the binding
  names, two by default, stop the loop, log a gap signal and ask the owner;
  the line still goes to the role that owns the cause, and waits there for
  the answer.

### Where each role runs

- **The writer never checks its own work.** The reviewer and QA always start
  with a fresh context: a subagent, or a session of their own. Never in the
  implementer's session, never with a copy of the implementer's
  conversation. They read the files, not the history.
- **Model and effort for each role** come from the binding
  ([session-management](../../session-management/references/worker-lifecycle.md)
  `Choosing the worker`). The reviewer and QA run on another model than the
  implementer where the binding names one, and never at lower effort than the
  standard implementer; product and the architect, whose files the implementer
  builds on, never at lower effort than the standard implementer either. In
  evals, the role under test runs on the model and effort the changed role
  will run on; a rubric's grader runs on another model. Where the binding
  names nothing for a role, it runs on the manager's own model and effort,
  recorded as `inherited`. A binding whose values break these rules, or that
  names some roles and not others, is followed as it is, with the conflict
  recorded and put to the owner.
- **Product and architect** run before the implementer in the line's own
  session, or as a session of their own when the spec or the record needs
  research or rounds with the owner.
- **The implementer** has two tiers:
  - **Standard** (default): the line's worker — this session for the
    topology `This session`, otherwise the line's session — running on the
    binding's `implementer` model and effort. Use it whenever a step needs
    exploration, cross-file design judgment, or resolving ambiguity.
  - **Atomic-step** (`mode: atomic-step`): allowed **only when** the binding
    names a model and effort for atomic implementation steps
    (`implementer_atomic`) **and** an approved architect record or Light SDD
    contract has already sliced the step with its exact files to touch,
    concrete change and runnable verification checks, with no open design
    decisions. Each atomic step runs in a **fresh subagent** briefed with
    only that self-contained extract and the applicable project constitution
    invariants.
    - Respect `One writer per worktree`: atomic steps with overlapping files
      run sequentially; disjoint steps may run in parallel subagents in
      isolated worktrees only when the owner consented to multi-agent work.
    - **No weakened review and no budget downgrade:** the atomic tier never
      permits lowering the model or effort of product, architect, reviewer
      or QA; the independent reviewer still runs fresh at its full binding
      level on the combined result. Never choose the atomic tier to stay
      within a budget on an unbounded step.
    - **Escalation back to standard:** if an atomic-step subagent hits an
      unlisted file, a silent or contradictory spec, a failing check outside
      its listed files, or two failed attempts, it stops and reports; the
      manager escalates that step to the standard implementer (logged as a
      plan change) or returns the contradiction to product or architect.
    - Where the binding names no `implementer_atomic`, run the implementer
      at its standard model and effort (`inherited` if unnamed); never
      invent a cheaper model on your own.
- **QA in parallel.** Once the spec is approved, QA may run as a session of
  its own alongside the implementer, writing tests from the spec in files
  the implementer does not touch. Its branch is integrated with the
  implementer's
  ([session-management](../../session-management/references/run-operations.md)
  `Integrating lines`). Otherwise QA runs after the reviewer passes the
  change.
- **Evals** run as a subagent or a session of their own, never as part of
  the change they evaluate.

Each role's place is recorded in the plan ([run-plan.md](run-plan.md)): which
role, which skill, where it runs, from which context, and on which model and
effort.

## Staffing with skills

For each role of each line, name the skill that covers it, and the other
skills the work needs. Take them from the project's routing (its agent
instructions or the client's skill list) and the binding, not from memory.

- A role or a line whose work no skill covers, or covers only in part,
  raises a gap signal ([evolution.md](evolution.md) `Skill gaps`).
- Each worker's brief names its role, its role skill and the other skills
  in reading order, the active project constitution invariants for its area
  ([evolution.md](evolution.md) `Project constitution`), and what it must not
  do because another role does it
  ([session-management](../../session-management/references/worker-lifecycle.md)
  `The brief`).
- A worker on a line with a known open gap gets the gap in its brief, so it
  records what it learns instead of guessing silently.
