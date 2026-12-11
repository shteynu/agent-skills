# Format: the project constitution

Open this when recording a local project invariant during work, loading
invariants into a brief, or triaging the constitution at a retrospective.
The rules are in [../SKILL.md](../SKILL.md) `Project constitution` and
`Retrospective`.

## Location and purpose

One short file per consuming project holds local architectural and
engineering invariants before they are promoted into a gate
([../../gate-management/SKILL.md](../../gate-management/SKILL.md)) or a skill
([skill-gaps.md](skill-gaps.md)). The binding or `AGENTS.md` `Project
profile` names its path; when none is named, use `docs/constitution.md`.

Keep it scannable: one concrete, checkable rule per row — never prose
essays, session notes or product specs.

```markdown
# Project constitution

Local architectural and engineering invariants. Triaged at every
retrospective: keep, promote to a gate, promote to a skill, or retire.

| ID | Scope | Invariant | Origin | State |
| --- | --- | --- | --- | --- |
| C1 | `services/` | All outbound HTTP calls go through `src/lib/http` with an explicit timeout. | 2026-12-03, review finding on PR #14 | active |
| C2 | `ui/` → `services/` | UI modules never import persistence helpers directly; call the service layer. | 2026-12-03, owner in session | provisional |
```

## Fields

- **ID:** sequential `C1`, `C2`, ... Never reuse a retired or promoted id.
- **Scope:** the directory, layer or boundary where the invariant applies,
  so briefs can select only the rows a worker needs.
- **Invariant:** one or two concrete sentences a reviewer or check can test.
  A rule that cannot be violated visibly does not belong here.
- **Origin:** date and source (owner's words, commit, review finding or
  incident). An invariant without a source is not recorded.
- **State:** one of:
  - `provisional` — added by an agent during a run where the binding allows
    provisional project rules; awaits owner confirmation;
  - `active` — confirmed by the owner; enforced in briefs and reviews;
  - `promoted:<path or gate>` — moved to a CI/edit gate or a skill; keep the
    pointer briefly or drop the row so there is one source of truth;
  - `retired` — no longer applies (note date and reason in `Origin`).

## Guardrails

- Never add a rule that widens permissions, loosens a gate, contradicts an
  approved spec or decision record, or moves a human decision to an agent.
- Triaged at every retrospective: a rule about repository shape, imports or
  forbidden literals moves to a gate; a recurring role or cross-project rule
  moves to a skill (`Skill gaps`); a stale rule is retired. Prefer structural
  elimination (ADR, types or schema) before prose, and retire local invariants
  that models uphold without the rule (`build-to-delete`).
