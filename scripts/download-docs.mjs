import { spawnSync } from 'node:child_process';
import { cp, mkdtemp, readdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Usage: node scripts/download-docs.mjs [ui ref or checkout] [local runtime checkout] [local cli checkout]
const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = process.argv[2] ?? 'main';
const runtime_dir = process.argv[3];
const cli_dir = process.argv[4];
const temporary_dir = await mkdtemp(path.join(PROJECT_ROOT, '.uno-docs-'));

try {
  let repo_dir = path.resolve(PROJECT_ROOT, source);

  if (!source.startsWith('.') && !path.isAbsolute(source)) {
    const response = await fetch(`https://codeload.github.com/uno-build/ui/tar.gz/${source}`);
    if (!response.ok) throw new Error(`Cannot download uno-build/ui@${source}: ${response.status}`);

    const tar = spawnSync('tar', ['-xz', '-C', temporary_dir], {
      input: Buffer.from(await response.arrayBuffer()),
      stdio: ['pipe', 'inherit', 'inherit'],
    });
    if (tar.status !== 0) throw new Error(`Cannot extract uno-build/ui@${source}`);

    const [top_dir] = await readdir(temporary_dir);
    repo_dir = path.join(temporary_dir, top_dir);
  }

  const sources = { ui: path.join(repo_dir, 'skills/uno-ui') };
  if (runtime_dir) sources.runtime = path.resolve(PROJECT_ROOT, runtime_dir, 'skills/uno-runtime');
  if (cli_dir) sources.cli = path.resolve(PROJECT_ROOT, cli_dir, 'skills/uno-cli');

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
