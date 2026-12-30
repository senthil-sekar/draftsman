// Optional integration contract smoke test; uses an existing, built AgentAtlas
// checkout and its installed MCP SDK. No network, registration, or map writes.
import { strict as assert } from 'node:assert';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

if (!process.argv[2]) {
  console.error('Usage: node scripts/smoke-agentatlas.mjs <agent-atlas checkout>');
  process.exit(2);
}
const atlas = resolve(process.argv[2]);
const sdk = join(atlas, 'node_modules/@modelcontextprotocol/sdk/dist/esm/client');
const { Client } = await import(pathToFileURL(join(sdk, 'index.js')));
const { StdioClientTransport } = await import(pathToFileURL(join(sdk, 'stdio.js')));
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [join(atlas, 'dist/cli.js'), 'mcp', '--dir', join(atlas, 'examples/quote-to-bind')],
  stderr: 'pipe',
});
transport.stderr?.on('data', data => process.stderr.write(data));
const client = new Client({ name: 'draftsman-smoke', version: '1.0.0' });
try {
  await client.connect(transport);
  const { tools } = await client.listTools();
  const names = tools.map(tool => tool.name);
  for (const name of ['system_overview', 'search_atlas', 'pack_context', 'impact_of_change', 'validate_design']) {
    assert.ok(names.includes(name), 'Missing advertised tool: ' + name);
  }
  const call = async (name, args) => {
    const result = await client.callTool({ name, arguments: args });
    assert.ok(!result.isError, JSON.stringify(result));
    const text = result.content.filter(block => block.type === 'text').map(block => block.text).join('\n');
    assert.ok(text.length > 0, 'Empty result: ' + name);
    console.log(name + ': ' + text.split('\n').slice(0, 3).join(' | '));
    return text;
  };
  assert.match(await call('system_overview', { level: 'standard', maxTokens: 3000 }), /quote-api/i);
  assert.match(await call('search_atlas', { query: 'quote-api' }), /quote-api/i);
  assert.match(await call('pack_context', { id: 'quote-api', depth: 2, maxTokens: 2000 }), /gateway/i);
  assert.match(await call('impact_of_change', { id: 'quote-api', contract: 'POST /v1/quotes' }), /gateway/i);
  const design = JSON.stringify({
    nodes: [{ id: 'quote-api', kind: 'database' }],
    edges: [{ from: 'quote-api', to: 'nonexistent-service', kind: 'calls' }],
  });
  const findings = await call('validate_design', { design });
  assert.match(findings, /quote-api.*already exists/i);
  assert.match(findings, /unknown node.*nonexistent-service/i);
  console.log('✓ Five AgentAtlas MCP calls passed against the local example');
} finally {
  await client.close();
}
