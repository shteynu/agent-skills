---
name: gate-management
description: Repository fitness gates - turn repo-shape rules (import boundaries, generated artifacts, forbidden literals, skill placement) into scripts, prove them with deliberate violations and mutation testing, and wire to edit hooks, pre-commit and CI. Use when a gate fails or when adding or changing gates.
metadata:
  tree-code: E8
  depends-on: verification
---

# Gate Management

## How to read this skill

Always in force: `A red gate` — the most common way in, and where a rule is
most often lost by "fixing" the check; `What deserves a gate` — the line
between a test, a gate and prose. Conditional: `The shape of a gate` — you
write or edit a gate script; `Proving a gate catches` — you write or change a
gate or its test, or a violation got past a green gate; `Wiring a gate in` —
you add, rename or remove one, or connect it to a hook; `Generated
artifacts` — the task touches an editable source and its generated copy;
`Inventory` — you need to know which gate owns a rule.

Which checks to run for a diff is decided by
[verification](../verification/SKILL.md); this skill is about how a rule
becomes checkable.

Conditional: `Working standalone` — the project has no gate chain, no CI or
no gate inventory, or a skill this one links to is not available.

## A red gate

1. Read the comment at the top of the gate script. It states the rule, often
   the incident behind it, and what the check cannot see. It beats any
   retelling.
2. Treat the violation as real until shown otherwise. The message names the
   file and the rule; find how the change broke it.
3. Weakening a check, adding an exemption, narrowing its scope or removing a
   step is a change to the rule, not a fix to the build. Do it only on
   purpose: update the gate's comment and its tests so the new rule is stated
   and checked from both sides.
4. Never change a gate's test to match current behavior to get green. The
   test is the record of the rule.
5. If the gates run as a chain that stops at the first failure, the steps
   after it did not run. Do not report them as passed.
6. If the gate really is wrong, state which behavior it must allow, add a
   test for that side, and change the check itself, not only its message.
7. A refusal right after an edit, from an editor or agent hook, is the same
   gate speaking earlier, not a second rule. Run the gate's own command to
   see it with its tests.

## What deserves a gate

- A rule inside one module, expressed through its API → an ordinary test.
- A rule about the shape of the repository — what may import what, where a
  literal may appear, which copy of a document is generated, where skills
  live — cannot be held by an ordinary test, because the violation arrives in
  a new file the test does not know. That is a gate.
- A source with a derived copy → a `--check` mode on the generator itself,
  not a second comparison script.
- A rule a machine cannot check (is this decision right, what does this
  paragraph mean) stays prose. Say so in the comment of any gate near it: a
  green gate must not read as proof of what it never checked.
- Split by decidability: a property decidable from the artifact alone belongs
  in a deterministic gate or test, whereas a distribution over agent behavior
  (stopping at a gate, choosing topology, framing findings) belongs in an
  evaluation set ([agent-evals](../agent-evals/SKILL.md)) — neither replaces
  the other.
- The sign that a gate is needed: the violation is silent. Tests pass, the
  build passes, review sees nothing, and the rule is already broken.

## The shape of a gate

- One script per subject, run from the repository root.
- A comment at the top: the rule, why it exists, and what it cannot see.
  Record only what actually happened; an invented incident is worse than
  none.
- Pure functions that take text or structures and return a list of
  violations; file reading and the exit code only in the entry point, so a
  test can import the functions.
- On failure: one line per violation naming the file, the rule and what to
  do instead, then a non-zero exit.
- On success: one line saying how much was checked. A silent pass looks the
  same as a check that read nothing.
- A paired test that exercises both sides: what is caught, what is
  legitimately allowed, and which blind spot is accepted. A check that has
  never failed on purpose is a check nobody understands; `Proving a gate
  catches` is how to make it fail on purpose.

## Proving a gate catches

A gate that can find nothing is green too. Green proves only that the gate
found nothing, so before a gate, or a change to one, is called done:

1. For each rule the gate holds, break the rule on purpose in a test
   fixture, not in the real tree, and watch the gate fail with the expected
   message. A test written after the check and never seen red proves
   nothing.
2. Mutate the check itself: remove a condition, flip a comparison, skip a
   file, make the entry point exit `0` on failure. Run the gate's test after
   each mutation. A mutant the tests do not kill is a rule the gate can lose
   without anyone seeing it: add the test that kills it, or record the blind
   spot as accepted in the gate's comment.
3. Test the entry point as a process. The chain and CI read only the exit
   code, so a gate whose functions are right and whose exit code is wrong
   passes everything.
4. Where the stack has a mutation testing tool, run it on the gate scripts;
   otherwise a short list of hand-written mutations applied to a scratch copy
   is enough. Record the result (mutants killed out of tried, and the
   survivors) with the change.
5. Repeat when the rule changes, and when a violation got past a green
   gate. That miss is a surviving mutant found the hard way; its case joins
   the gate's test.

## Wiring a gate in

1. Give it a command that runs its own test first, then the check.
2. Add it to the chain the project and CI run. A gate outside that chain is
   prose with an extra file. CI is where the gate decides, and also the
   latest point at which it can speak.
3. Where the client or editor can run a command after an edit, wire the gate
   there too, so the refusal reaches the agent while the edit is in front of
   it, not after the whole task. An instruction to "run the checks after
   each step" depends on the agent remembering it; a hook does not.
   - An agent hook on file edits (in Claude Code, a `PostToolUse` hook
     matching `Edit|Write`) runs the gate and, on failure, hands its
     message back to the agent (exit code `2`, the violations on stderr).
   - A pre-commit hook, kept in the repository and switched on by a
     documented command, since Git does not version hooks.
   - The hook runs the same command as the chain, or a narrower one scoped
     to the edited file, never a second implementation of the rule. It is a
     faster messenger, not the authority: a hook can be off or absent in
     another client, so CI still runs the gate.
   - A hook fires between edits, and a change spanning several files is red
     in its middle. The hook reports and does not block, so its message must
     say what is missing. A gate too slow to run on every edit is scoped to
     the edited file or moved to pre-commit.
4. Add it to the inventory, with what it refuses, where its rule is stated
   and where it runs.
5. Name it where the rule is stated for agents (`AGENTS.md`, a skill, the
   verification matrix).
6. Renaming or removing a gate changes all of these, hooks included, in one
   change.

## Generated artifacts

- Exactly one copy is editable; the others are produced by a generator.
  Editing a generated file by hand is drift, not a change.
- The generator has a `--check` mode that rebuilds and compares, so
  "generated" and "checked" cannot disagree.

## Inventory

Keep a table of every gate: command, what it refuses, where the rule is
stated, where it runs (edit hook, pre-commit, CI). Where possible a gate checks the table against the commands, so a
gate cannot exist without a row or a row without a gate. On any
disagreement, the script's own comment wins over the table.

## Working standalone

Without the tree:

- **No gate chain or CI:** document the gate's command in the project's
  agent instructions or README, run it before handing over, and say that
  nothing enforces it automatically yet. Where the client supports hooks,
  an edit hook is the cheapest automatic run; propose one.
- **No mutation tooling:** apply hand-written mutations to a scratch copy of
  the gate as `Proving a gate catches` describes, and report the count.
- **No inventory:** list the gates you know of in the report and propose the
  table from `Inventory`.

Parent rules in brief:

- [verification](../verification/SKILL.md): a chain that stops at the first
  failure did not run the later steps; report them as not run, never as
  passed.
