import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LANGUAGES, PACKAGE_JSON, README, REPO, TREE } from './fixtures.js';

vi.mock('../src/lib/github-client.js', () => ({
  getRepo: vi.fn(),
  getLanguages: vi.fn(),
  getTopics: vi.fn(),
  getTree: vi.fn(),
  getFileContent: vi.fn(),
}));

const client = await import('../src/lib/github-client.js');
const { analyzeRepo } = await import('../src/tools/analyze-repo.js');

beforeEach(() => {
  vi.mocked(client.getRepo).mockResolvedValue(REPO as never);
  vi.mocked(client.getLanguages).mockResolvedValue(LANGUAGES);
  vi.mocked(client.getTopics).mockResolvedValue(['mcp', 'ai']);
  vi.mocked(client.getTree).mockResolvedValue(TREE);
  vi.mocked(client.getFileContent).mockImplementation(async (_o, _r, path) =>
    path === 'package.json' ? PACKAGE_JSON : path === 'README.md' ? README : null,
  );
});

describe('analyzeRepo', () => {
  it('combines metadata, languages and tree checks into one report', async () => {
    const report = await analyzeRepo('octo', 'demo');
    expect(report).toMatchObject({
      fullName: 'octo/demo',
      stars: 42,
      license: 'MIT',
      languages: { TypeScript: 75, CSS: 25 },
      fileCount: 5,
      hasTests: true,
      hasCI: true,
      hasDocs: true,
      dependencyCount: 3,
      topics: ['mcp', 'ai'],
    });
    expect(report.techStackDetected).toEqual(
      expect.arrayContaining(['Next.js', 'React', 'Vitest', 'Docker', 'GitHub Actions']),
    );
  });

  it('survives a malformed package.json and a missing README', async () => {
    vi.mocked(client.getFileContent).mockImplementation(async (_o, _r, path) =>
      path === 'package.json' ? '{ broken' : null,
    );
    const report = await analyzeRepo('octo', 'demo');
    expect(report.dependencyCount).toBe(0);
    expect(report.hasDocs).toBe(false);
  });

  it('reports 0% for every language when the byte total is 0', async () => {
    vi.mocked(client.getLanguages).mockResolvedValue({ TypeScript: 0 });
    const report = await analyzeRepo('octo', 'demo');
    expect(report.languages).toEqual({ TypeScript: 0 });
  });
});
