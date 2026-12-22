import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Usage: node scripts/download-docs.mjs [ui ref or checkout] [runtime ref or checkout] [cli ref or checkout] [fonts ref or checkout]
const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SECTIONS = [
  { name: 'ui', repo: 'uno-build/ui', skill: 'skills/uno-ui', source: process.argv[2] ?? 'main' },
  { name: 'runtime', repo: 'uno-build/runtime', skill: 'skills/uno-runtime', source: process.argv[3] ?? 'main' },
  { name: 'cli', repo: 'uno-build/cli', skill: 'skills/uno-cli', source: process.argv[4] ?? 'main' },
  { name: 'fonts', repo: 'uno-build/fonts', skill: 'skills/uno-fonts', source: process.argv[5] ?? 'main' },
];
const temporary_dir = await mkdtemp(path.join(PROJECT_ROOT, '.uno-docs-'));

async function resolveRepoDir(name, repo, source) {
  if (source.startsWith('.') || path.isAbsolute(source)) {
    return path.resolve(PROJECT_ROOT, source);
  }

  const response = await fetch(`https://codeload.github.com/${repo}/tar.gz/${source}`);
  if (!response.ok) throw new Error(`Cannot download ${repo}@${source}: ${response.status}`);

  const extract_dir = path.join(temporary_dir, `extract-${name}`);
  await mkdir(extract_dir, { recursive: true });

  const tar = spawnSync('tar', ['-xz', '-C', extract_dir], {
    input: Buffer.from(await response.arrayBuffer()),
    stdio: ['pipe', 'inherit', 'inherit'],
  });
  if (tar.status !== 0) throw new Error(`Cannot extract ${repo}@${source}`);

  const [top_dir] = await readdir(extract_dir);
  return path.join(extract_dir, top_dir);
}

try {
  const sources = {};
  for (const { name, repo, skill, source } of SECTIONS) {
    const repo_dir = await resolveRepoDir(name, repo, source);
    sources[name] = path.join(repo_dir, skill);
  }

  for (const [section, dir] of Object.entries(sources)) {
    await cp(dir, path.join(temporary_dir, section), {
      recursive: true,
      filter: (file_path) => path.basename(file_path) !== 'SKILL.md',
    });
  }
  for (const section of Object.keys(sources)) {
    const target = path.join(PROJECT_ROOT, 'content', section);
    await rm(target, { recursive: true, force: true });
    await rename(path.join(temporary_dir, section), target);
    console.log(`Copied ${sources[section]} to ${target}`);
  }
} finally {
  await rm(temporary_dir, { recursive: true, force: true });
}
