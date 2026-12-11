---
name: session-management
description: Coordinating manager session for long runs - run register, opening/continuing/replacing/stopping workers, choosing model/effort, one writer per worktree, checking reports as claims, silent/crashed workers, integrating branches, and permission blocks. Not for single-session handoffs (task-tracker) or coordinator code (orchestration).
metadata:
  tree-code: E10
  depends-on: orchestration, task-tracker, human-gates
---

# Session Management

Draft: used by one project so far, so not yet proven universal
([skill-authoring](../skill-authoring/SKILL.md) `Universality rules` 2).

## How to read this skill

Always in force:
- `The manager's job`: it keeps the coordinating session from doing a
  worker's work or losing track of who is working where.
- `The run register`: the manager's own context is replaceable too, and
  without a register a new manager cannot tell which sessions exist.
- `One writer per worktree`: two sessions in one folder overwrite each
  other, and nothing warns either of them.
- `Reports are claims`: an unchecked report is what turns "done" into
  invented progress.

Conditional:
- `Client capabilities`: first use in a client, or a rule needs a capability
  the client may lack.
- Worker lifecycle, opening/continuing/replacing/stopping sessions, choosing
  model/effort (including `implementer_atomic`), writing briefs, or handling
  silent/crashed workers: open
  [references/worker-lifecycle.md](references/worker-lifecycle.md).
- Integrating parallel branches, checking run limits or closing a run,
  replacing a degraded manager, relaying owner permissions, or handling a
  permission block: open
  [references/run-operations.md](references/run-operations.md).

Templates and client profiles:
- Register, brief and report templates:
  [references/run-register.md](references/run-register.md),
  [references/brief.md](references/brief.md) and
  [references/report.md](references/report.md), opened when writing one.
- Client profiles: opened from `Client capabilities`.

Conditional: `Working standalone` — there is no binding, no development
factory, or a skill this one links to is not available.

## The manager's job

The coordinating session decides what runs where. It does not take over a
line of work itself.

- It keeps the run register current (`The run register`). Its picture of
  the run comes from the register, Git and the task files, not from memory
  of the conversation.
- It starts sessions, briefs them, checks what they report, gives the next
  step, and tells the owner what is verified, provisional and blocked
  ([orchestration](../orchestration/SKILL.md) `Autonomous runs`).
- It does not do a worker's step to save a round trip, and it does not
  repair a worker's output. Defects go back to the worker with the finding
  ([agent-foundations](../agent-foundations/SKILL.md) `Stay in role`).
- Small checks, answers and single edits that belong to no line of work
  stay with the manager. They are not worth a session.

## The run register

One file per run records the run and every line of work in it. Only the
manager writes it. The binding names its path; when it names none, use
`<task directory>/runs/<run-id>.md`, next to the task files
([task-tracker](../task-tracker/SKILL.md) `Project profile`).

- **The run:** its id and start date, the goal, the owner's standing
  permissions with their source, the limits in force
  ([references/run-operations.md](references/run-operations.md) `Run limits
  and closing`), the current manager session, and the questions waiting for
  the owner.
- **Each line:** its id and goal, branch, worktree, task file, current
  session, state, last verified commit, and next step. The state is one of
  `working`, `idle`, `blocked`, `waiting-owner`, `done`, `stopped`.
- **The log:** one line per event, such as a session opened, replaced,
  stopped or taken over, a line blocked or unblocked, or a branch
  integrated, each with the date and the reason.

Update the register when an event happens, and commit and push it with the
manager's next commit. Name a session by the client's label or local id.
Never by a URL, and never with transcript text
([task-tracker](../task-tracker/SKILL.md) `Git safety`). The template is in
[references/run-register.md](references/run-register.md).

## Client capabilities

The rules use five capabilities: **open** a session, **message** a running
one, **observe** its state, **stop** it, and **isolate** it in its own
worktree and branch. Clients differ in which of these they have and in what
wakes the manager.

| Missing capability | Fallback |
| --- | --- |
| open | No worker sessions. The manager works the lines one after another itself, uses subagents for pieces of a step, and replaces itself through the task-tracker handoff. |
| message | A worker cannot be continued. Each next step is a new session briefed from the task file. |
| observe | Read state from Git: commits on the worker's branch, its task file, `git status` in its worktree. |
| stop | Stop sending steps. Record in the register that the session may still be acting. |
| isolate | Create the worktree and branch yourself before opening the session, and name them in the brief. |

Profiles map the capabilities onto real tools and limits. Open the one for
your client:
- the Claude desktop app:
  [references/claude-code-desktop.md](references/claude-code-desktop.md);
- the Claude Code CLI:
  [references/claude-code-cli.md](references/claude-code-cli.md).

For another client, check its tools against the table above and follow the
fallbacks for what it lacks. Never assume a capability the client has not
shown.

## One writer per worktree

- At most one session writes in a given folder at a time, and that
  includes the manager. While a worker writes in the shared checkout, the
  manager does not edit, commit or switch branches there.
- The manager writes the register, so it needs a folder of its own while
  workers run, or it writes the register only while no worker writes in its
  folder.
- A worker that needs the files the manager is editing, or that runs next
  to another worker, gets its own worktree and branch.
- Before acting in a folder that a stopped or finished worker used, check
  `git status`. Uncommitted changes there may be the owner's or the
  worker's. Look at them; never discard or commit them blind.

## Reports are claims

A worker's report says what it believes it did. It follows
[references/report.md](references/report.md). A report that does not
follow it goes back with what is missing. Before passing a report on:

- check the branch: commits, diff, and the task file's evidence and next
  step;
- rerun the project's cheapest gate when the report claims checks passed;
- compare with the brief: what was asked and not done, or done but not
  asked;
- check that decisions it made provisionally are in the decision queue
  ([human-gates](../human-gates/SKILL.md) `Deferred decisions`);
- treat any review or QA pass as bound to the commit SHA it names; any later
  commit on the branch invalidates that verdict until re-verified on the new
  `HEAD`.

Then update the register and tell the owner what is verified, with the
evidence, and what is not. Never predict or invent a worker's result while
it is still running.

## Working standalone

Without the tree:

- **No binding:** the defaults stated above apply — the register at `<task
  directory>/runs/<run-id>.md`, at most two writers at once, workers on the
  manager's own model and effort recorded as `inherited`. Agree the run's
  other limits with the owner before it starts.
- **No development factory:** the manager plans the lines itself, one line
  per piece of work that can be checked and merged on its own, and records
  the plan in the register.
- **No task files:** each brief carries the line's goal, branch and
  done-when, and the worker's report stands in for the task file; the
  register is kept all the same.

Parent rules in brief:

- [orchestration](../orchestration/SKILL.md): state lives in Git; a block
  stops the line and is reported; multi-agent work only with the owner's
  consent; parallel work only on separate branches.
- [task-tracker](../task-tracker/SKILL.md): one branch and one task file per
  line; never discard others' work; a handoff states how far its state is
  visible.
- [human-gates](../human-gates/SKILL.md): the owner's decisions stay the
  owner's; relay their words, do not paraphrase them into a permission.
