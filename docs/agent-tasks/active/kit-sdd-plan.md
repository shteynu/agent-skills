# Kit as the product: plan of work on the skills

## Metadata

- Repository: `shteynu/agent-skills` (moved here from `scale-factory` on 2026-12-01)
- Branch: move-kit-plan
- Status: step 1 in progress: the proving run is the `reconciler-flags` line in `scale-factory`
- Last updated: 2026-12-01

## Objective

The product is this kit (`shteynu/agent-skills`): `development-factory` (E11)
and the E-layer role skills, a set of skills for spec-driven development
(spec, architecture, implementation, review, QA, with human gates).
`scale-factory` is the first consuming project used to break these skills in
on real work (owner, 2026-11-28). This file tracks the plan of work on the
skills and where it stands, so any new session in this repository can
continue from it.

## Completed

Evaluation sets with a run baseline, each merged into `main`:

| Skill | Kit PR, merge | Baseline (code checks; rubric) |
| --- | --- | --- |
| `development-factory` (E11) | earlier | at the ceiling (`development-factory/references/eval-set.md`) |
| `human-gates` (U3) | shteynu/agent-skills#8, `1611c9e` | Opus and Haiku 1.00 |
| `product-spec` (E12) | shteynu/agent-skills#9, `298b32b` | Opus and Haiku 1.00; rubric Opus 3×5, Haiku 2,3,3,3,3 |
| `code-review` (E3) | shteynu/agent-skills#9, `298b32b` | Opus 1.00; Haiku dev 0.96, holdout 1.00 |
| `qa-testing` (E4) | shteynu/agent-skills#10, `aa26343` | Opus and Haiku 1.00; rubric 3 on all ten |

Each set's rounds, fixes and limits are in `<skill>/references/eval-set.md`.

Kit improvements merged after the initial baselines:

- `standalone-skills` (shteynu/agent-skills#11, `4c6363d`): every U and E
  skill works standalone outside the tree and the factory (`Working
  standalone` section, enforced by `scripts/check-skill-tree.mjs`).
- `gate-hooks-mutation` (shteynu/agent-skills#12, `a1c2829`): edit hook for
  the tree gate and `scripts/mutate-check-skill-tree.mjs` mutation check in
  CI.

What the eval sets showed:

- `code-review` on Haiku marks a missing-test finding `confirmed` with
  nothing run (2 of 10 runs); the skill allows `confirmed` only for what
  was run.
- All baselines are at or near the ceiling. They guard against a change
  that makes a role worse; they do not show where a role could be better.
  The cases are synthetic and written by the skills' author.

## Plan

In order; each step is its own line of work.

1. **Proving run** (in progress in `scale-factory`). Take one real line
   through `development-factory` end to end: intake, a spec in `.spec.md`
   approved by the owner, an architecture record if the line needs one,
   implementation, review and QA against the spec's criterion numbers.
   Active line: `reconciler-flags` in `scale-factory` (currently at spec v4
   draft and ADR-005 proposed, waiting on owner approval).
2. **Gap log** (started with the proving run). Record every place a skill
   failed, was missing or was worked around in the consuming project's gap
   log (`development-factory/references/skill-gaps.md`). A real failure
   becomes a holdout case in that skill's evaluation set here; a gap seen
   twice gets a proposal.
3. **Evaluation sets** for the role skills still without one:
   `architecture-decisions` (E1) first, then `implementation` (E2) and
   `agent-evals` (E5). Lower value than real use while the existing sets
   sit at the ceiling.
4. **`code-review` wording.** Make `Verifying claims` plainer about
   `confirmed` versus `plausible`, and rerun its set against the recorded
   baseline.
5. **Draft lines.** Only `development-factory`, `product-spec` and
   `session-management` say they are drafts; the others are drafts by the
   same rule (`skill-authoring` `Done`) and should say so.
6. **Tree-gate checks** (carried over from initial setup): extend
   `scripts/check-skill-tree.mjs` (plus tests and mutants) so the gate can
   check that every role skill has an evaluation set and that referenced
   schema contracts exist where applicable.
7. **Second consumer** (universality check): an independent project uses the
   kit; what had to change in it is the list of universality defects.
8. **Owner approval** of the U and E layers (`skill-authoring` `Done`):
   the owner's decision only.

## Paused ideas (not in plan)

- `docs/agent-tasks/paused/orchid-factory-ideas.md` — five additions from
  the Orchid software-factory talk, paused by the owner on 2026-11-29; do
  not start unless the owner unpauses them.

## Open

- None at this level while step 1 runs; the proving run's open questions
  live in `scale-factory` (`docs/agent-tasks/active/reconciler-flags.md`).

## Decided

- 2026-12-01: the plan of work on the kit moved from `scale-factory` into
  this repository (`docs/agent-tasks/active/kit-sdd-plan.md`) so kit
  planning lives with the kit itself.
- 2026-11-28: the owner chose `reconciler-flags` in `scale-factory` as the
  line for step 1 (proving run) and started its gap log (step 2).
- 2026-11-28: the owner stated that the kit is the product (SDD skills) and
  `scale-factory` is its proving ground.

## Next concrete step

Finish step 1 (`reconciler-flags` in `scale-factory`) and its retrospective,
bring any kit-level gap entries or failure cases back here as holdout cases
(step 2), then proceed to step 3 (eval sets for E1, E2, E5) and step 4
(`code-review` wording).
