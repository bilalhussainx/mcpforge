import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createPortfolioServer } from '../src/server.js';
import { getProjectSlugs } from '../src/resources/project-resource.js';

let client: Client;

beforeAll(async () => {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await createPortfolioServer().connect(serverTransport);
  client = new Client({ name: 'test-client', version: '1.0.0' });
  await client.connect(clientTransport);
});

afterAll(async () => {
  await client.close();
});

describe('mcp-portfolio over the MCP protocol', () => {
  it('lists its 4 tools', async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual(['get_profile', 'get_projects', 'match_requirements', 'search_skills']);
  });

  it('serves the resume resource as text', async () => {
    const { contents } = await client.readResource({ uri: 'portfolio://resume' });
    const text = (contents[0] as { text: string }).text;
    expect(text).toMatch(/Bilal Hussain/);
  });

  it('serves every project through the resource template', async () => {
    const slugs = getProjectSlugs();
    expect(slugs.length).toBeGreaterThan(0);
    for (const slug of slugs) {
      const { contents } = await client.readResource({ uri: `portfolio://projects/${slug}` });
      expect((contents[0] as { text: string }).text.length).toBeGreaterThan(50);
    }
  });

  it('match_requirements returns a fit analysis', async () => {
    const result = await client.callTool({ name: 'match_requirements', arguments: { requirements: ['Python', 'React'] } });
    const text = (result.content as Array<{ text: string }>)[0]!.text;
    expect(JSON.parse(text).fitScore).toBe(100);
  });
});
