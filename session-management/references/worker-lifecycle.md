# Session Management: Worker Lifecycle and Briefs

Open this when deciding whether work needs a new session or subagent, choosing
and briefing a worker (model, effort, isolation, atomic-step extracts),
handling a silent or crashed worker, or deciding whether to continue, replace,
or stop a session. The manager overview and run register are in
[../SKILL.md](../SKILL.md).

## When to open a session

Where the project uses
[development-factory](../../development-factory/SKILL.md), the topology of a
task is chosen there, at intake; the rules below then apply during the run.
A new session is for a line of work of its own. Open one when:

- **A phase or deliverable ends.** The next one starts on its own branch
  with its own task file, in a new session briefed from that file.
- **Work is independent.** It needs no result of the running line, touches
  none of its files, and can be merged on its own. It runs in parallel, on a
  separate branch and worktree
  ([task-tracker](../../task-tracker/SKILL.md) `Parallel work`).
- **A session's context is degraded.** Signs: it repeats finished steps,
  contradicts a recorded decision, asks for what is in the task file, cites
  a file or commit that does not exist, or its context was compacted and its
  next action disagrees with the task file. One sign is enough when the
  worker's next step does not match its task file. Save progress first, then
  replace it. The binding may add a limit, such as a number of compactions.
- **A worker is blocked on one line.** Independent lines go on in their own
  sessions.

Do not open a session:

- for a piece of the current step, such as a search, a review or an
  independent part of one change. Use a subagent; its result returns in the
  same step.
- because a task is large. A long session that commits after every step is
  cheaper than many short ones, and automatic compaction alone is not a
  reason to switch.
- on a schedule, unless the owner chose one. Sessions open because of the
  state of the work, not the clock.
- when the run is at its limit of parallel workers
  ([run-operations.md](run-operations.md) `Run limits and closing`). The new
  line waits in the register as `idle`.

## Choosing the worker

- **Context.** Start a worker with a fresh context and a self-contained
  brief by default. Give it a copy of the manager's conversation only when
  the work leans on a short conversation that is not yet in files. Once the
  manager's conversation is long, write what matters to the task file and
  start fresh.
- **Isolation.** A worker that writes gets its own worktree and branch
  unless it is the only writer in the shared checkout
  ([../SKILL.md](../SKILL.md) `One writer per worktree`). A worker that only
  reads may share the checkout.
- **Model and effort.** The binding names, for each kind of work, which
  model serves it and, where the client has the setting, how much reasoning
  effort. Take both from the binding when opening a worker or a subagent,
  and record them with the line: in the plan's role entry, or in the
  register's log. Record what the client actually applies: a client may cap
  a worker at the manager's own level, or ignore a value it does not offer.
  Where the binding names none, pass the manager's own model and effort,
  recorded as `inherited`; a client's own default for a worker (a model
  fixed on an agent type, a configured default) is not `inherited`, so pass
  the value or record the default. Within what the binding allows:
  - a read-only or mechanical worker (a search, a lookup, a format
    conversion) may run on a cheaper model or at lower effort;
  - a bounded atomic implementation step — one whose exact files, concrete
    change and runnable checks are already fixed by an approved record or
    short contract, with no open design choices — may run in a fresh
    subagent on the cheaper model and effort the binding names for atomic
    steps (`implementer_atomic`), provided an independent reviewer still
    checks the result at its own full binding level; if the step hits
    unlisted files or ambiguity, it stops and escalates to the standard
    implementer;
  - work that judges or feeds other work (a spec, a decision record, a
    review, a grader) never runs at lower effort than the standard
    implementer or the work it judges or feeds — using an atomic-step
    subagent never permits lowering them;
  - a worker that copies the manager's conversation runs on the manager's
    model and effort where the client cannot change them for a copy, so
    work that needs another model starts fresh.

  Where the binding's values break these rules, or name some kinds of work
  and not others, take the binding's values, record the conflict and ask
  the owner. Where the client cannot apply the binding's value, run the
  work where it can (a subagent instead of a session, or a session the
  owner starts) or ask the owner; never record a value the client did not
  apply.

  Never lower a worker's model or effort to stay within a budget: an
  exceeded budget is a recorded failure
  ([orchestration](../../orchestration/SKILL.md) `Budget`). A retry on a
  stronger model or at higher effort is a change of the line's plan, logged
  with its reason, never a silent way past a failing check.
- **Permissions.** A worker runs with the same or narrower permissions than
  the manager. Never start one in a more permissive mode to get past a block
  ([run-operations.md](run-operations.md) `Permission blocks`).

## The brief

A worker starts with nothing but its brief and the repository. The brief
says:

1. Where to start. The project's agent instructions, the active project
   constitution invariants for the area (when a constitution exists), and
   the branch's task file come first; the brief never replaces them. For a
   bounded atomic-step subagent, paste the concise extract (exact allowed
   files, relevant invariants, concrete change, runnable checks, and the
   stop-on-unlisted-file rule) so it starts cold with minimal tokens.
2. The task: the line id, the branch, the worktree, the files or area, and
   the next concrete step. Where the work has roles, the worker's role, its
   role skill, the files it receives from the role before it, and the work
   it leaves to other roles
   ([development-factory](../../development-factory/SKILL.md) `Roles`).
3. What done looks like, as checks that can be run.
4. When to stop: a block, owner-gated work only, or degraded context, each
   ending with saved progress and a report.
5. The owner's standing permissions that apply, quoted with their source
   (a decision-log entry, the owner's words and their date). The brief
   never grants more than the owner did.
6. What the worker must not do. Never ask a worker to do something your
   own session was refused: that launders a permission decision.
7. How to report: the format in [report.md](report.md).

Keep the brief self-contained. A worker cannot read the manager's
conversation, and a phrase like "as discussed" reaches it as nothing. The
template is in [brief.md](brief.md).

## Silence and failure

A worker can go silent, end with no report, or stop in the middle of a step.

- **Look before you act.** Observe its state through the client; read the
  commits on its branch, its task file and `git status` in its worktree.
  Do not ask it to "continue" until you know where it stopped.
- **Still running.** Leave it alone. Never poll it on a timer; wait for the
  next event that wakes the manager.
- **Ended without a report.** Ask it for the report in the standard format.
  If it cannot give one, treat it as degraded and replace it.
- **Stopped mid-step with uncommitted changes.** The changes stay where
  they are. The replacement works in the same worktree. It reads
  `git status`, the diff and the task file first, then decides with
  evidence whether to finish the step or record it as abandoned. Only one
  session recovers a given worktree.
- **The client lost the session.** Mark the line `stopped` in the register
  with the last verified commit, and brief a new session from the task
  file.

## Continue, replace or stop

- **Continue** a worker that has its context and a clear next step: send it
  the step and the verified state. This is cheaper than a new session that
  must reread everything.
- **Replace** it when its context is degraded, when its phase ended, or
  when the next step belongs to another line. The new session starts from
  the task file. Close or archive the old one only after its work is
  committed.
- **Stop** a worker when the owner asks, or when it is doing something
  outside its brief. A stopped worker may still run messages already queued
  for it. Withdraw or supersede those, or make the replacement aware of
  them, so that two sessions do not act on one instruction.

Every one of these is an event in the register's log.
