import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Mutation check for the skill tree gate (gate-management, `Proving a gate
 * catches`).
 *
 * A green gate proves only that it found nothing. This script breaks the gate
 * on purpose, one rule at a time, in a scratch copy, and runs the gate's own
 * test against each broken copy. Every mutant must be killed (the test goes
 * red); a survivor is a rule the gate could lose with every check still green.
 *
 * Mutations are text replacements in `check-skill-tree.mjs`. A replacement
 * whose text is no longer in the script fails this check too, so a refactor
 * of the gate cannot quietly drop a mutant: update the list in the same
 * change.
 *
 * It cannot see a rule that has no mutant here. A new rule in the gate gets a
 * new entry below.
 */

export const MUTANTS = [
  ['no SKILL.md allowed', 'if (source === undefined) {', 'if (false) {'],
  ['name may differ from directory', 'if (fm.name !== dir) {', 'if (false) {'],
  ['description may be missing', 'if (!fm.description) {', 'if (false) {'],
  ['tree-code format ignored', '!code || !TREE_CODE.test(code)', '!code'],
  ['duplicate tree-code allowed', '} else if (codes.has(code)) {', '} else if (false) {'],
  ['missing dependency allowed', 'if (!graph.has(dep)) errors.push', 'if (false) errors.push'],
  ['dependency cycle not detected', "if (state.get(node) === 'active') return", 'if (false) return'],
  ['unmapped section allowed', 'for (const problem of findUnmappedSections(source)) {', 'for (const problem of []) {'],
  ['standalone section not checked', 'if (universal) {', 'if (false) {'],
  ['missing standalone section allowed', 'if (start === -1) return [', 'if (start === -1) return []; ['],
  ['broken link allowed', 'if (files[resolved] === undefined) {', 'if (false) {'],
  ['orphaned reference allowed', '&& !linked.has(file)) {', '&& false) {'],
  ['domain-example marker exempts everything', '!contents.trimStart().startsWith(DOMAIN_EXAMPLE_MARKER)', 'false'],
  ['Cyrillic stems ignored', 'if (lower.includes(stem)) found.add(stem);', ''],
  ['skill missing from plugin manifest allowed', 'if (!listed.has(dir)) errors.push', 'if (false) errors.push'],
  ['extra plugin manifest entry allowed', 'if (!skillDirs.includes(entry)) errors.push', 'if (false) errors.push'],
  ['code fences not stripped', "return source.replace(FENCE, '');", 'return source;'],
  ['external links treated as relative', '/^[a-z][a-z0-9+.-]*:/i.test(target) ||', ''],
  ['entry point exits 0 on failure', 'process.exit(1)', 'process.exit(0)'],
];

function main() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const source = fs.readFileSync(path.join(here, 'check-skill-tree.mjs'), 'utf8');
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-tree-mutants-'));
  const problems = [];
  try {
    fs.copyFileSync(path.join(here, 'check-skill-tree.test.mjs'), path.join(work, 'check-skill-tree.test.mjs'));
    for (const [name, from, to] of MUTANTS) {
      if (source.split(from).length !== 2) {
        problems.push(`mutant "${name}": its text is not in check-skill-tree.mjs exactly once; update the list with the gate.`);
        continue;
      }
      fs.writeFileSync(path.join(work, 'check-skill-tree.mjs'), source.replace(from, to));
      const run = spawnSync(process.execPath, ['--test', 'check-skill-tree.test.mjs'], { cwd: work, encoding: 'utf8' });
      if (run.status === 0) {
        problems.push(`mutant "${name}" survived: the gate's test stays green without this rule; add a test that fails.`);
      }
    }
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }

  if (problems.length > 0) {
    console.error('Gate mutation check failed:');
    for (const problem of problems) console.error(`- ${problem}`);
    process.exit(1);
  }
  console.log(`Gate mutation check passed: ${MUTANTS.length} of ${MUTANTS.length} mutants killed.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
