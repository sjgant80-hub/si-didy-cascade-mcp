#!/usr/bin/env node
// si-didy-cascade-mcp · MCP stdio server wrapping si-didy-cascade-sdk · MIT · AI-Native Solutions
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

const server = new Server({ name: 'si-didy-cascade-mcp', version: '1.0.0' }, { capabilities: { tools: {} } });

const TOOLS = [
  {
    name: 'si-didy-cascade_fmt_ms',
    description: 'fmtMs · from si-didy-cascade-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { fmtMs } = await import('@ai-native-solutions/si-didy-cascade-sdk');
      return typeof fmtMs === 'function' ? await fmtMs(args) : { error: 'fmtMs not callable' };
    }
  },
  {
    name: 'si-didy-cascade_render_stats',
    description: 'renderStats · from si-didy-cascade-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { renderStats } = await import('@ai-native-solutions/si-didy-cascade-sdk');
      return typeof renderStats === 'function' ? await renderStats(args) : { error: 'renderStats not callable' };
    }
  }
];

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: TOOLS.map(({ handler, ...rest }) => rest)
}));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const t = TOOLS.find(x => x.name === req.params.name);
  if (!t) throw new Error('unknown tool: ' + req.params.name);
  const result = await t.handler(req.params.arguments || {});
  return { content: [{ type: 'text', text: JSON.stringify(result) }] };
});

await server.connect(new StdioServerTransport());
console.error('si-didy-cascade-mcp v1.0.0 · stdio ready');
