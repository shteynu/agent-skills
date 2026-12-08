# Development Factory: Light SDD

Open this when `Choosing the topology` in [../SKILL.md](../SKILL.md) selects
the `light-sdd` preset, or when checking whether a routine feature qualifies for
it or must upgrade to the full factory.

Light SDD (`light-sdd`) is the middle preset between a small task (no
factory) and the full factory (run register and 4–5 roles). It covers
routine features and multi-step changes without adding ceremony, while
keeping the two guarantees that catch most defects: an explicit checkable
contract before edits and an independent review after them.

Three stages run in order, with **no run register** (the short contract and
micro-task list live in the branch's task file, or in the conversation when
working standalone without task files):

1. **Short contract.** Write a brief contract before the first edit: one
   goal sentence, 2–6 numbered checkable acceptance criteria, non-goals, the
   active project constitution invariants for the area, and an ordered list
   of bounded micro-tasks (each naming exact files, concrete change and
   runnable checks). If any behaviour is silent or ambiguous, ask the owner
   before starting micro-tasks.
2. **Micro-tasks in fresh subagents.** Run each micro-task in a fresh
   implementer subagent with only its self-contained extract, using the
   binding's `implementer_atomic` model and effort when configured (or the
   standard `implementer` / `inherited` level otherwise). Run overlapping
   micro-tasks sequentially; disjoint micro-tasks may run in parallel
   subagents in isolated worktrees only with the owner's consent. Verify
   each step's check before advancing.
3. **Independent code review.** After the micro-tasks finish, run
   [code-review](../../code-review/SKILL.md) in a fresh subagent on the
   binding's full `reviewer` model and effort (a different model from the
   implementer where named, never lower effort than the standard
   implementer). It checks the full diff against the short contract and the
   project constitution. Findings return to a fresh implementer subagent (or
   the standard implementer if the fix crosses micro-task boundaries); after
   the return limit (two by default), stop and escalate to the owner.

**Hard exclusions (always use the full factory instead):**

- a change that crosses service or component boundaries, adds or changes a
  shared schema or interface, or picks a technology (needs `architect` and
  `QA`);
- a change to an agent role skill, prompt or model assignment (needs
  `evals`);
- work gated by an unresolved human decision on privacy, security, money or
  permissions;
- a project whose binding requires a separate approved spec or separate QA
  session and does not enable `light-sdd`.

**Automatic upgrade:** if a micro-task discovers a boundary or schema
change, a requirement contradiction, a second independent line, or scope
growth beyond bounded micro-tasks, stop and re-enter `Intake` to promote
the line to a full-factory topology. Record the upgrade and its reason as a
topology change.
