import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { LANGUAGES, REPO, TREE } from './fixtures.js';

vi.mock('../src/lib/github-client.js', () => ({
  getRepo: vi.fn(async (_owner: string, repo: string) => {
    if (repo === 'missing') throw Object.assign(new Error('Not Found'), { status: 404 });
    if (repo === 'limited') throw Object.assign(new Error('Forbidden'), { status: 403 });
    return REPO;
  }),
  getLanguages: vi.fn(async () => LANGUAGES),
  getTopics: vi.fn(async () => []),
  getTree: vi.fn(async () => TREE),
  getFileContent: vi.fn(async () => null),
  getUserEvents: vi.fn(async () => []),
  getUserProfile: vi.fn(async () => ({})),
  getUserRepos: vi.fn(async () => []),
}));

const { createGitHubInsightsServer } = await import('../src/server.js');
let client: Client;

beforeAll(async () => {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await createGitHubInsightsServer().connect(serverTransport);
  client = new Client({ name: 'test-client', version: '1.0.0' });
  await client.connect(clientTransport);
});

afterAll(async () => {
  await client.close();
});

const textOf = (r: Awaited<ReturnType<Client['callTool']>>) =>
  (r.content as Array<{ text?: string }>).map((c) => c.text ?? '').join('');

describe('mcp-github-insights over the MCP protocol', () => {
  it('lists its 4 tools', async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual(
      ['analyze_repo', 'check_dependency_health', 'compare_repos', 'get_contribution_stats'],
    );
  });

  it('analyze_repo returns the report as JSON', async () => {
    const result = await client.callTool({ name: 'analyze_repo', arguments: { owner: 'octo', repo: 'demo' } });
    expect(result.isError).toBeFalsy();
    expect(JSON.parse(textOf(result)).fullName).toBe('octo/demo');
  });

  it('turns a GitHub 404 into a friendly tool error', async () => {
    const result = await client.callTool({ name: 'analyze_repo', arguments: { owner: 'octo', repo: 'missing' } });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/Not found/);
  });

  it('explains a 403 as a rate limit and points to GITHUB_TOKEN', async () => {
    const result = await client.callTool({ name: 'analyze_repo', arguments: { owner: 'octo', repo: 'limited' } });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatch(/GITHUB_TOKEN/);
  });

  it('rejects compare_repos with fewer than 2 repos', async () => {
    const result = await client.callTool({
      name: 'compare_repos',
      arguments: { repos: [{ owner: 'octo', repo: 'demo' }] },
    });
    expect(result.isError).toBe(true);
  });
});
