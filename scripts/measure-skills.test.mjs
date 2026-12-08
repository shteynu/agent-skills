import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  estimateTokens,
  formatReport,
  isEvalReference,
  measureTree,
  parseSections,
} from './measure-skills.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('estimateTokens rounds up at 4 chars per token', () => {
  assert.equal(estimateTokens(''), 0);
  assert.equal(estimateTokens('abcd'), 1);
  assert.equal(estimateTokens('abcde'), 2);
});

test('parseSections splits headings, ignores fences, and separates Always vs Conditional', () => {
  const doc = [
    '---',
    'name: demo',
    'description: Demo skill.',
    'metadata:',
    '  tree-code: U99',
    '---',
    '',
    '# Demo',
    '',
    '## How to read this skill',
    '',
    'Always in force: `Core`. Conditional: `Edge` — when an edge holds.',
    '',
    '## Core',
    '',
    '```md',
    '## Not a heading',
    '```',
    '',
    '## Edge',
    '',
    'Edge rules.',
    '',
  ].join('\n');

  const sections = parseSections(doc);
  assert.deepEqual(
    sections.map((s) => [s.name, s.kind]),
    [
      ['How to read this skill', 'map'],
      ['Core', 'always'],
      ['Edge', 'conditional'],
    ],
  );
});

test('isEvalReference matches eval filenames/subdirectories and never false-positives on retrieval-corpus', () => {
  assert.equal(isEvalReference('retrieval-corpus/references/contract.md'), false);
  assert.equal(isEvalReference('code-review/references/eval-cases.json'), true);
  assert.equal(isEvalReference('code-review/references/grade-evals.mjs'), true);
  assert.equal(isEvalReference('code-review/references/eval-runs/r1/run.json'), true);
  assert.equal(isEvalReference('development-factory/references/constitution.md'), false);
});

test('measureTree computes transitive closure without double counting and is cycle-safe', () => {
  const makeSkill = (name, code, deps, body = 'Body text.') =>
    [
      '---',
      `name: ${name}`,
      `description: Desc for ${name}.`,
      'metadata:',
      `  tree-code: ${code}`,
      deps ? `  depends-on: ${deps}` : null,
      '---',
      '',
      '## How to read this skill',
      '',
      'Always in force: `Rules`.',
      '',
      '## Rules',
      '',
      body,
      '',
    ]
      .filter((l) => l !== null)
      .join('\n');

  const files = {
    'base/SKILL.md': makeSkill('base', 'U1', null),
    'mid-a/SKILL.md': makeSkill('mid-a', 'E1', 'base'),
    'mid-b/SKILL.md': makeSkill('mid-b', 'E2', 'base'),
    'retrieval-corpus/SKILL.md': makeSkill('retrieval-corpus', 'E9', 'mid-a, mid-b'),
    'retrieval-corpus/references/contract.md': 'Contract spec.',
  };

  const report = measureTree(['base', 'mid-a', 'mid-b', 'retrieval-corpus'], files, {
    maxDescTokens: 100,
    maxSkillTokens: 3000,
    maxTotalDescTokens: 2000,
  });

  assert.equal(report.summary.skillCount, 4);
  const rc = report.skills.find((s) => s.name === 'retrieval-corpus');
  assert.equal(rc.hasEvalSet, false);
  assert.equal(rc.refDocsCount, 1);
  assert.equal(rc.transitiveDepsCount, 4);
  const sumIndividual = report.skills.reduce((s, x) => s + x.tokens, 0);
  assert.equal(rc.transitiveTokens, sumIndividual);
  assert.match(formatReport(report), /Skill tree footprint \(4 skills/);
});

test('measure-skills.mjs CLI --json exits 0 on real repository', () => {
  const res = spawnSync(process.execPath, ['scripts/measure-skills.mjs', '--json'], {
    cwd: REPO,
    encoding: 'utf8',
  });
  assert.equal(res.status, 0, res.stderr);
  const data = JSON.parse(res.stdout);
  assert.equal(data.summary.skillCount, 24);
  assert.equal(data.summary.evalSetCount, 5);
  assert.deepEqual(data.summary.skillsWithEvalSets.sort(), [
    'code-review',
    'development-factory',
    'human-gates',
    'product-spec',
    'qa-testing',
  ]);
});
