# Session Management: Run Operations and Handover

Open this when integrating parallel branches, checking run limits or closing a
run, replacing the coordinating manager itself, relaying the owner's words or
permissions, or handling a permission block. The manager overview and run
register are in [../SKILL.md](../SKILL.md).

## Integrating lines

Parallel lines finish on separate branches, and someone has to bring them
together.

- Integration is a line of its own, with its own branch, task file and
  worker. The manager decides the order of merging, and it does not resolve
  conflicts itself.
- Plan for it when opening parallel lines: lines that touch no common files
  merge cleanly. Two lines that will need the same file are not
  independent; run them one after the other.
- Merge into the main branch only where the binding gives that decision to
  agents. Otherwise the integrated branch goes to the owner, as a pull
  request or a named branch.
- After integration, run the full verification of the merged result. A
  line's own green checks do not prove the merge.

## Run limits and closing

The binding names the limits of a run: how many workers write at once,
how many automatic turns follow without an owner message, and the budget
([orchestration](../../orchestration/SKILL.md) `Budget`). When the binding
names no number of writers, run at most two at once.

The run closes, or pauses until the owner returns, when:

- every line is `done`;
- every line that is not done is `blocked` or `waiting-owner`;
- a limit is reached;
- the owner says stop.

On closing, write the package that
[orchestration](../../orchestration/SKILL.md) `Autonomous runs` asks for, with
the register as its index. Send the owner one summary, not a stream of
messages: what is verified, what is provisional, what is blocked and why,
and the questions only the owner can answer, each with the line it unblocks.

## Replacing the manager

The manager's context degrades by the same signs as a worker's.

1. Bring the register up to date: every line's state, last verified commit
   and next step, and the questions waiting for the owner. Commit and push
   it.
2. Open the new manager with a brief that points to the register and the
   standing permissions. It does not get the old conversation.
3. The new manager reads the register, observes each live worker, and
   takes each one over by sending its next step. Until then, a worker may
   still report to the old manager, so the old manager starts nothing and
   sends no step after the handover.
4. The register's log records the handover. The old manager stops after
   its last report to the owner.

## Relaying the owner

- Pass the owner's words to a worker verbatim, with the date, and keep your
  interpretation apart from them.
- A decision or standing permission the owner states goes into the decision
  log by the session that holds the folder, from the owner's own words
  ([human-gates](../../human-gates/SKILL.md) `Recording a decision`), and into
  the register's standing permissions.
- A standing permission covers only what it names. Permission to push
  covers pushing branches. It does not cover merging to the main branch,
  force-pushing or any decision the binding gives to a person.

## Permission blocks

A refusal is a decision of the owner's tooling. It is not an obstacle to
route around.

1. Stop the refused line. Record the exact command and message in the task
   file, and mark the line `blocked` in the register.
2. Do not retry the same action in another form, and do not ask another
   session to do it.
3. Find the cause where you can read it: which rule matched, in which
   settings file. Common causes: a deny rule that beats an allow rule, a
   rule in a file the client does not read, or an allow pattern that does
   not match the exact command form.
4. Tell the owner the cause and the exact change that would fix it. Never
   edit your own permission settings to unblock yourself.
5. Continue with independent work. Commits accumulate locally until the
   block is lifted.
