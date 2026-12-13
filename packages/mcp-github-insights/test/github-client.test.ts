import { beforeEach, describe, expect, it, vi } from 'vitest';

const rest = vi.hoisted(() => ({
  repos: { get: vi.fn(), getContent: vi.fn(), listLanguages: vi.fn(), getAllTopics: vi.fn(), listForUser: vi.fn() },
  git: { getTree: vi.fn() },
  activity: { listPublicEventsForUser: vi.fn() },
  users: { getByUsername: vi.fn() },
}));

vi.mock('octokit', () => ({
  Octokit: class {
    rest = rest;
  },
}));

const client = await import('../src/lib/github-client.js');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('getFileContent', () => {
  it('decodes base64 file content', async () => {
    rest.repos.getContent.mockResolvedValue({ data: { content: Buffer.from('# Hello').toString('base64') } });
    expect(await client.getFileContent('o', 'r', 'README.md')).toBe('# Hello');
  });

  it('returns null for a directory listing', async () => {
    rest.repos.getContent.mockResolvedValue({ data: [{ name: 'a' }] });
    expect(await client.getFileContent('o', 'r', 'src')).toBeNull();
  });

  it('returns null when the file does not exist', async () => {
    rest.repos.getContent.mockRejectedValue(Object.assign(new Error('Not Found'), { status: 404 }));
    expect(await client.getFileContent('o', 'r', 'missing.md')).toBeNull();
  });
});

describe('getTree', () => {
  it('reads the recursive tree of the default branch', async () => {
    rest.repos.get.mockResolvedValue({ data: { default_branch: 'trunk' } });
    rest.git.getTree.mockResolvedValue({ data: { tree: [{ path: 'a.ts', type: 'blob' }] } });
    expect(await client.getTree('o', 'r')).toEqual([{ path: 'a.ts', type: 'blob' }]);
    expect(rest.git.getTree).toHaveBeenCalledWith(expect.objectContaining({ tree_sha: 'trunk', recursive: 'true' }));
  });
});

describe('getUserEvents', () => {
  it('pages until a short page comes back', async () => {
    const full = Array.from({ length: 100 }, (_, i) => ({ id: i }));
    rest.activity.listPublicEventsForUser
      .mockResolvedValueOnce({ data: full })
      .mockResolvedValueOnce({ data: full.slice(0, 20) });
    const events = await client.getUserEvents('octo');
    expect(events).toHaveLength(120);
    expect(rest.activity.listPublicEventsForUser).toHaveBeenCalledTimes(2);
  });

  it('stops after 10 pages at most', async () => {
    const full = Array.from({ length: 100 }, (_, i) => ({ id: i }));
    rest.activity.listPublicEventsForUser.mockResolvedValue({ data: full });
    await client.getUserEvents('octo');
    expect(rest.activity.listPublicEventsForUser).toHaveBeenCalledTimes(10);
  });
});

describe('simple pass-through calls', () => {
  it('return the API data unchanged', async () => {
    rest.repos.listLanguages.mockResolvedValue({ data: { TypeScript: 10 } });
    rest.repos.getAllTopics.mockResolvedValue({ data: { names: ['mcp'] } });
    rest.users.getByUsername.mockResolvedValue({ data: { login: 'octo' } });
    rest.repos.listForUser.mockResolvedValue({ data: [{ name: 'x' }] });
    expect(await client.getLanguages('o', 'r')).toEqual({ TypeScript: 10 });
    expect(await client.getTopics('o', 'r')).toEqual(['mcp']);
    expect(await client.getUserProfile('octo')).toEqual({ login: 'octo' });
    expect(await client.getUserRepos('octo')).toEqual([{ name: 'x' }]);
  });
});
