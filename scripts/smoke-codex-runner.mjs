// Offline plumbing test only. The fake CLI here never makes a model call;
// its results belong in the temporary test directory, not evals/results.
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, chmodSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT } from './lib.mjs';

const dir = mkdtempSync(join(tmpdir(), 'draftsman-runner-test-'));
const stub = join(dir, 'stub-codex.cjs');
const workspaces = [];
try {
  writeFileSync(stub, `#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const args = process.argv.slice(2);
const cwd = args[args.indexOf('-C') + 1];
const output = args[args.indexOf('-o') + 1];
const prompt = fs.readFileSync(0, 'utf8');
if (args.includes('--output-schema')) {
  const start = prompt.indexOf('{');
  const input = JSON.parse(prompt.slice(start));
  fs.writeFileSync(output, JSON.stringify({verdicts: input.graders.map(g => ({id:g.id, pass:true, reason:'simulated judge'}))}));
} else {
  const dir = path.join(cwd, 'docs/design/pto-tracker');
  fs.mkdirSync(path.join(dir, 'decisions'), {recursive:true});
  if (process.env.STUB_MISSING_ADR !== '1') fs.writeFileSync(path.join(dir,'decisions/ADR-0001-test.md'),'Test');
  fs.writeFileSync(path.join(dir,'design.md'),'Synthetic artifact');
  fs.writeFileSync(path.join(dir,'draftsman.json'),JSON.stringify({profile:{tier:'T0'}}));
  fs.writeFileSync(output,'Synthetic response');
}
`);
  chmodSync(stub, 0o755);
  for (const missing of [false, true]) {
    const output = join(dir, missing ? 'missing' : 'success');
    const result = spawnSync(process.execPath, [
      join(ROOT, 'scripts/eval-codex.mjs'), '--case', 't0-pto-tracker', '--output-dir', output,
    ], { encoding: 'utf8', env: { ...process.env, CODEX_BIN: stub, STUB_MISSING_ADR: missing ? '1' : '0' } });
    const report = JSON.parse(readFileSync(join(output, 'report.json'), 'utf8'));
    const resultCase = report.cases[0];
    workspaces.push(resultCase.workspace);
    assert.equal(result.status, missing ? 1 : 0, result.stderr);
    assert.equal(resultCase.status, missing ? 'failed' : 'passed');
    assert.equal(resultCase.graders.find(g => g.id === 'decisions-recorded.md').pass, !missing, 'ADR glob check');
    assert.equal(resultCase.graders.find(g => g.id === 'skill-fired.md').skipped, true, 'Claude-only grader skipped');
    assert.equal(resultCase.graders.find(g => g.id === 'tier.md').pass, true, 'tier regex check');
  }
  console.log('✓ Codex runner plumbing: successful/missing ADR glob, regex, judge response, and skipped host-specific grader');
} finally {
  for (const workspace of workspaces) rmSync(workspace, { recursive:true, force:true });
  rmSync(dir, { recursive:true, force:true });
}
