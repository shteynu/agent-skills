# Development Factory: Constitution, Skill Gaps, and Retrospective

Open this when recording or enforcing a local architectural invariant, when a
skill-gap signal fires, or when a phase or run ends in a retrospective. The
factory overview is in [../SKILL.md](../SKILL.md).

## Project constitution

The project constitution is a fast, project-local staging file for
architectural and engineering invariants (default `docs/constitution.md`, or
the path named in the binding / [task-tracker](../../task-tracker/SKILL.md)
`Project profile`). Format: [constitution.md](constitution.md).

Use it when a concrete project invariant surfaces during work and needs to
take effect immediately — without waiting for two repeats to open a skill
line, without editing upstream shared skills, and without losing the rule
in chat or a single branch's task file.

- **Immediate capture:** record one short, checkable invariant with its
  scope, origin and state. Where the binding allows provisional project
  rules, an agent marks a new entry `provisional` for the owner to confirm;
  otherwise ask the owner before writing it.
- **Same safety bar as skills:** never add a constitution entry that widens
  permissions, loosens a gate, contradicts an approved spec or decision
  record, or moves a human decision to an agent. Such a request goes to the
  owner as a question.
- **Enforced in briefs and reviews:** load matching invariants into
  architect, implementer (including atomic-step subagent extracts) and
  reviewer briefs so fresh workers follow them from the next step onward.
- **Not a permanent dumping ground:** every retrospective triages the
  constitution (`Retrospective`), deciding what stays local, what graduates
  to a CI/edit gate or a skill, and what retires.

## Skill gaps

A gap is a rule the work needs that no skill holds, or a skill that keeps
failing. Signals:

- a line or a role that no skill covers;
- a role skill with no `Contract` or no evaluation set;
- the same review finding, block or rework on the same cause, seen the
  number of times the binding names, two by default;
- the same instructions written into briefs again and again;
- a rule that lives only in a task file, a decision log or an agent's
  memory, but applies to future work.

Every signal goes into the gap log with its evidence
([skill-gaps.md](skill-gaps.md)). A signal seen fewer times than the count is
logged as `watching` and nothing more. Once it reaches the count, act on it in
this order:

1. **Fix an existing skill** when one owns the area and is wrong or
   incomplete.
2. **Extend an existing skill** when the rule fits its scope.
3. **Write a new skill** only when no skill owns the area. One occurrence is
   never enough for a new skill.

Then decide the layer by
[skill-authoring](../../skill-authoring/SKILL.md) `Layers`:

- **A project skill** (domain or binding) is written as a line of its own,
  with its own branch and worker, from the skill template, with an
  evaluation set for a role skill ([agent-evals](../../agent-evals/SKILL.md)),
  and passes the project's gates. Accepting it is the decision of the
  layer's owner. Where the binding allows, it is used provisionally until
  then, marked as a draft; otherwise it waits.
- **A shared skill** (universal or engineering) is never written into the
  project's copy of this collection. The factory drafts it and proposes it
  to this collection's repository; the project uses it only after it is
  accepted and pinned.

Never write or change a skill so that it widens permissions, loosens a gate,
or moves a human decision to an agent. Such a gap goes to the owner as a
question. The binding may limit how many new skills one run starts; when it
names none, start at most one at a time.

## Retrospective

At the end of each phase and of the run, read the evidence, not the
conversation: review findings, blocks, reworks, replaced sessions and their
reasons, briefs, the project constitution, and the gap log.

The output is short:

- **constitution triage:** for every entry added or triggered since the
  last retrospective, propose one action — **keep** as a local invariant,
  **promote to a gate** when it is a mechanically checkable repository-shape
  rule ([gate-management](../../gate-management/SKILL.md) `What deserves a
  gate`), **promote to a skill** through `Skill gaps` (project `D`/`P`
  skill or a proposal upstream to the shared `U`/`E` collection), or
  **retire** if stale or superseded. Once promoted, mark or replace the
  constitution row with a pointer so one source of truth remains;
- gap signals to add or to close, each with its evidence;
- skill changes to propose, in the order of `Skill gaps`;
- binding values that proved wrong (a limit that was always hit, a threshold
  that never fired, an `implementer_atomic` tier that kept escalating), as
  proposals to the owner;
- new evaluation cases from real failures, for the factory's own set and for
  the role skills involved ([agent-evals](../../agent-evals/SKILL.md)
  `Building a set`).

The retrospective proposes. It changes no skill, no gate and no binding
value itself; those changes are lines of their own or decisions of the
owner.
