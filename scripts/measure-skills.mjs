import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter, readDependencies } from './check-skill-tree.mjs';

/**
 * Measures the token/context footprint of the skill tree:
 * - Always-loaded discovery metadata (`name` + `description` in frontmatter)
 * - Per-skill `SKILL.md` size split by `Always in force` vs `Conditional` sections
 * - Supporting `references/` docs vs `eval-*` artifacts
 * - Full transitive `depends-on` token closures
 * - Configurable soft budget advisories (`--strict` exits non-zero on violations)
 */

const NOT_SKILLS = new Set([
  '.git',
  '.github',
  '.claude-plugin',
  '.claude',
  'docs',
  'scripts',
  'node_modules',
]);

export const DEFAULT_BUDGETS = {
  maxDescTokens: 100,
  maxSkillTokens: 3000,
  maxTotalDescTokens: 2000,
};

/** Approximate token count for English technical prose (~4 chars per token). */
export function estimateTokens(text) {
  if (!text) return 0;
  return Math.ceil(text.length / 4);
}

/**
 * Splits a SKILL.md document into `##` sections (ignoring headings inside
 * fenced code blocks) and classifies each section as `map`, `always`,
 * `conditional`, or `unclassified` based on `## How to read this skill`.
 */
export function parseSections(source) {
  const lines = source.split(/\r?\n/);
  const headings = [];
  let inFence = false;
  let fenceMarker = null;
  let offset = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fenceMatch = line.match(/^(```|~~~)/);
    if (fenceMatch) {
      if (!inFence) {
        inFence = true;
        fenceMarker = fenceMatch[1];
      } else if (line.startsWith(fenceMarker)) {
        inFence = false;
        fenceMarker = null;
      }
    } else if (!inFence) {
      const hMatch = line.match(/^## (.+)$/);
      if (hMatch) {
        headings.push({ name: hMatch[1].trim(), startLine: i, startOffset: offset });
      }
    }
    offset += line.length + 1;
  }

  const sections = headings.map((h, idx) => {
    const endOffset = idx + 1 < headings.length ? headings[idx + 1].startOffset : source.length;
    const text = source.slice(h.startOffset, endOffset);
    return {
      name: h.name,
      chars: text.length,
      tokens: estimateTokens(text),
      text,
      kind: h.name === 'How to read this skill' ? 'map' : 'unclassified',
    };
  });

  const mapSection = sections.find((s) => s.kind === 'map');
  if (mapSection) {
    const normalized = mapSection.text.replace(/\s+/g, ' ');
    const alwaysMatch = normalized.match(/\bAlways in force[^:]*:/i);
    const condMatch = normalized.match(/\bConditional[^:]*:/i);

    const alwaysIdx = alwaysMatch ? alwaysMatch.index : -1;
    const condIdx = condMatch ? condMatch.index : -1;

    const alwaysSpan =
      alwaysIdx !== -1
        ? normalized.slice(alwaysIdx, condIdx !== -1 && condIdx > alwaysIdx ? condIdx : undefined)
        : '';
    const condSpan = condIdx !== -1 ? normalized.slice(condIdx) : '';

    const hasName = (span, name) =>
      span.includes(`\`${name}\``) || span.includes(name);

    for (const sec of sections) {
      if (sec.kind === 'map') continue;
      const inAlways = alwaysSpan.includes(`\`${sec.name}\``) || (!condSpan.includes(`\`${sec.name}\``) && hasName(alwaysSpan, sec.name));
      const inCond = condSpan.includes(`\`${sec.name}\``) || (!alwaysSpan.includes(`\`${sec.name}\``) && hasName(condSpan, sec.name));
      if (inAlways && !inCond) sec.kind = 'always';
      else if (inCond && !inAlways) sec.kind = 'conditional';
      else if (inAlways) sec.kind = 'always';
      else if (inCond) sec.kind = 'conditional';
    }
  }

  return sections;
}

export function isEvalReference(relativePath) {
  const normalized = relativePath.replace(/\\/g, '/');
  const base = path.posix.basename(normalized);
  return (
    base.startsWith('eval-') ||
    base === 'grade-evals.mjs' ||
    normalized.includes('/eval-runs/')
  );
}

/**
 * Computes footprint metrics across all skills in `skillDirs`.
 * `files` maps repository-relative POSIX path -> UTF-8 string contents.
 */
export function measureTree(skillDirs, files, budgets = DEFAULT_BUDGETS) {
  const skills = [];
  const byName = new Map();

  for (const dir of [...skillDirs].sort()) {
    const skillFile = `${dir}/SKILL.md`;
    const source = files[skillFile];
    if (source === undefined) continue;

    const fm = parseFrontmatter(source);
    const desc = fm?.description ?? '';
    const code = fm?.metadata?.['tree-code'] ?? '?';
    const deps = readDependencies(fm);
    const sections = parseSections(source);

    let alwaysTokens = 0;
    let conditionalTokens = 0;
    let mapTokens = 0;
    for (const sec of sections) {
      if (sec.kind === 'always') alwaysTokens += sec.tokens;
      else if (sec.kind === 'conditional') conditionalTokens += sec.tokens;
      else if (sec.kind === 'map') mapTokens += sec.tokens;
    }

    let refDocsChars = 0;
    let refDocsCount = 0;
    let evalFilesBytes = 0;
    let evalFilesCount = 0;
    const prefix = `${dir}/references/`;
    for (const [file, contents] of Object.entries(files)) {
      if (!file.startsWith(prefix)) continue;
      if (isEvalReference(file)) {
        evalFilesBytes += Buffer.byteLength(contents, 'utf8');
        evalFilesCount += 1;
      } else {
        refDocsChars += contents.length;
        refDocsCount += 1;
      }
    }

    const entry = {
      code,
      name: dir,
      lines: source.split(/\r?\n/).length,
      chars: source.length,
      tokens: estimateTokens(source),
      descChars: desc.length,
      descTokens: estimateTokens(desc),
      mapTokens,
      alwaysTokens,
      conditionalTokens,
      refDocsChars,
      refDocsTokens: estimateTokens('x'.repeat(refDocsChars)),
      refDocsCount,
      evalFilesBytes,
      evalFilesCount,
      hasEvalSet: evalFilesCount > 0,
      directDeps: deps,
      transitiveDepsCount: 0,
      transitiveTokens: 0,
    };

    skills.push(entry);
    byName.set(dir, entry);
  }

  // Compute full transitive closure of SKILL.md tokens for each skill (cycle-safe)
  for (const entry of skills) {
    const visited = new Set();
    const stack = [entry.name];
    let sum = 0;
    while (stack.length > 0) {
      const cur = stack.pop();
      if (visited.has(cur)) continue;
      visited.add(cur);
      const node = byName.get(cur);
      if (!node) continue;
      sum += node.tokens;
      for (const dep of node.directDeps) {
        if (!visited.has(dep)) stack.push(dep);
      }
    }
    entry.transitiveDepsCount = visited.size;
    entry.transitiveTokens = sum;
  }

  skills.sort((a, b) => b.tokens - a.tokens || a.name.localeCompare(b.name));

  const totalDescChars = skills.reduce((s, x) => s + x.descChars, 0);
  const totalDescTokens = skills.reduce((s, x) => s + x.descTokens, 0);
  const totalSkillChars = skills.reduce((s, x) => s + x.chars, 0);
  const totalSkillTokens = skills.reduce((s, x) => s + x.tokens, 0);
  const totalRefDocsTokens = skills.reduce((s, x) => s + x.refDocsTokens, 0);
  const totalEvalBytes = skills.reduce((s, x) => s + x.evalFilesBytes, 0);
  const withEvalSets = skills.filter((s) => s.hasEvalSet).map((s) => s.name);

  const advisories = [];
  if (totalDescTokens > budgets.maxTotalDescTokens) {
    advisories.push(
      `Total discovery catalog (${totalDescTokens} ~tok) exceeds soft budget (${budgets.maxTotalDescTokens} ~tok).`,
    );
  }
  for (const s of skills) {
    if (s.descTokens > budgets.maxDescTokens) {
      advisories.push(`${s.name}: description is ${s.descTokens} ~tok (> ${budgets.maxDescTokens}).`);
    }
    if (s.tokens > budgets.maxSkillTokens) {
      advisories.push(`${s.name}: SKILL.md is ${s.tokens} ~tok (> ${budgets.maxSkillTokens}).`);
    }
  }

  return {
    summary: {
      skillCount: skills.length,
      totalDescChars,
      totalDescTokens,
      totalSkillChars,
      totalSkillTokens,
      totalRefDocsTokens,
      totalEvalBytes,
      evalSetCount: withEvalSets.length,
      skillsWithEvalSets: withEvalSets,
      budgets,
    },
    skills,
    advisories,
  };
}

export function formatReport(report) {
  const { summary, skills, advisories } = report;
  const lines = [];
  lines.push(`Skill tree footprint (${summary.skillCount} skills, ~4 chars/token estimate):`);
  lines.push(
    `- Discovery catalog (all descriptions): ${summary.totalDescChars} chars (~${summary.totalDescTokens} tok)`,
  );
  lines.push(
    `- All SKILL.md combined: ${summary.totalSkillChars} chars (~${summary.totalSkillTokens} tok)`,
  );
  lines.push(`- Reference docs (non-eval): ~${summary.totalRefDocsTokens} tok`);
  lines.push(
    `- Eval artifacts: ${(summary.totalEvalBytes / 1024).toFixed(1)} KiB across ${summary.evalSetCount}/${summary.skillCount} skills`,
  );
  lines.push('');
  lines.push(
    'Code | Skill                    | Lines | SKILL ~tok | Always | Cond | Desc ~tok | Refs ~tok (n) | Closure (n) | Eval',
  );
  lines.push(
    '---- | ------------------------ | ----- | ---------- | ------ | ---- | --------- | ------------- | ----------- | ----',
  );
  for (const s of skills) {
    const refs = `${s.refDocsTokens} (${s.refDocsCount})`;
    const closure = `${s.transitiveTokens} (${s.transitiveDepsCount})`;
    lines.push(
      `${s.code.padEnd(4)} | ${s.name.padEnd(24)} | ${String(s.lines).padStart(5)} | ${String(s.tokens).padStart(10)} | ${String(s.alwaysTokens).padStart(6)} | ${String(s.conditionalTokens).padStart(4)} | ${String(s.descTokens).padStart(9)} | ${refs.padStart(13)} | ${closure.padStart(11)} | ${s.hasEvalSet ? 'yes' : 'no'}`,
    );
  }
  if (advisories.length > 0) {
    lines.push('');
    lines.push('Budget advisories:');
    for (const adv of advisories) lines.push(`- ${adv}`);
  }
  return lines.join('\n');
}

function readTree(dir, files) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) readTree(full, files);
    else if (entry.isFile()) files[full] = fs.readFileSync(full, 'utf8');
  }
}

function main() {
  const args = new Set(process.argv.slice(2));
  const jsonMode = args.has('--json');
  const strictMode = args.has('--strict');

  const skillDirs = fs
    .readdirSync('.', { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !NOT_SKILLS.has(entry.name) && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();

  const files = {};
  for (const dir of skillDirs) readTree(dir, files);

  const report = measureTree(skillDirs, files);
  if (jsonMode) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatReport(report));
  }
  if (strictMode && report.advisories.length > 0) {
    process.exit(1);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
