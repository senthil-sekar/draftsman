// Offline regression checks: adapter packaging and the new eval fixtures.
import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT, listFiles } from './lib.mjs';

const temp = mkdtempSync(join(tmpdir(), 'draftsman-smoke-'));
try {
  for (const [target, root] of Object.entries({
    cursor: '.cursor/draftsman', copilot: '.github/draftsman', generic: '.draftsman',
  })) {
    const project = join(temp, target);
    const defaults = join(project, '.draftsman/defaults.yaml');
    const session = join(project, 'docs/design/test/requirements.md');
    mkdirSync(join(project, '.draftsman'), { recursive: true });
    mkdirSync(join(project, 'docs/design/test'), { recursive: true });
    writeFileSync(defaults, 'schema_version: 1\n');
    writeFileSync(session, 'existing requirements');
    execFileSync(process.execPath, [join(ROOT, 'scripts/build-adapters.mjs'), '--target', target, '--out', project]);
    assert.equal(readFileSync(defaults, 'utf8'), 'schema_version: 1\n', target + ': existing defaults overwritten');
    assert.equal(readFileSync(session, 'utf8'), 'existing requirements', target + ': session overwritten');
    for (const path of ['rules/team-defaults.md', 'rules/discovery.md', 'templates/defaults.example.yaml']) {
      assert.ok(existsSync(join(project, root, path)), target + ': missing ' + path);
    }
    for (const file of listFiles(project).filter(file => file.endsWith('.md') || file.endsWith('.mdc'))) {
      assert.ok(!readFileSync(file, 'utf8').includes('${CLAUDE_PLUGIN_ROOT}'), target + ': unported path in ' + file);
    }
  }

  const fixtures = {
    'evolve-without-session': ['pyproject.toml', 'infra/main.tf', 'SYSTEM.md'],
    'review-external-overbuilt': ['architecture/pto.md', 'docs/design/unrelated/draftsman.json'],
    'team-defaults': ['.draftsman/defaults.yaml'],
  };
  for (const [name, paths] of Object.entries(fixtures)) {
    const cwd = join(temp, name);
    mkdirSync(cwd);
    const fixture = join(ROOT, 'evals', name, 'fixture.sh');
    execFileSync('bash', ['-n', fixture]);
    execFileSync('bash', [fixture], { cwd });
    for (const path of paths) assert.ok(existsSync(join(cwd, path)), name + ': missing ' + path);
    if (name === 'evolve-without-session') assert.ok(!existsSync(join(cwd, 'docs/design')), 'unexpected previous session');
  }
  console.log('✓ Adapter policy/discovery files, preservation checks, and 3 new eval fixtures passed');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
