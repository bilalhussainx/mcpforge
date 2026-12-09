import { describe, expect, it, vi } from 'vitest';

const events = [
  { type: 'PushEvent', repo: { name: 'octo/a' }, created_at: '2026-11-03T10:00:00Z', payload: { commits: [{}, {}, {}] } },
  { type: 'PushEvent', repo: { name: 'octo/a' }, created_at: '2026-11-02T10:00:00Z', payload: { commits: [{}] } },
  { type: 'PullRequestEvent', repo: { name: 'octo/b' }, created_at: '2026-11-01T10:00:00Z' },
  // A gap: Oct 28 is not consecutive, so the streak stops at 3 days
  { type: 'IssuesEvent', repo: { name: 'octo/a' }, created_at: '2026-10-28T10:00:00Z' },
];

const repos = [
  { name: 'a', full_name: 'octo/a', description: null, language: 'TypeScript', stargazers_count: 5, forks_count: 1, html_url: 'u/a' },
  { name: 'b', full_name: 'octo/b', description: 'b', language: 'Python', stargazers_count: 50, forks_count: 4, html_url: 'u/b' },
  { name: 'c', full_name: 'octo/c', description: 'c', language: 'TypeScript', stargazers_count: 1, forks_count: 0, html_url: 'u/c' },
  { name: 'd', full_name: 'octo/d', description: 'd', language: null, stargazers_count: undefined, forks_count: undefined, html_url: 'u/d' },
];

vi.mock('../src/lib/github-client.js', () => ({
  getUserProfile: vi.fn(async () => ({ login: 'octo', public_repos: 4 })),
  getUserEvents: vi.fn(async () => events),
  getUserRepos: vi.fn(async () => repos),
}));

const { getContributionStats } = await import('../src/tools/get-contribution-stats.js');

describe('getContributionStats', () => {
  it('counts commits, PRs and issues from recent events', async () => {
    const stats = await getContributionStats('octo');
    expect(stats.contributions).toMatchObject({ totalCommits: 4, totalPushEvents: 2, totalPRs: 1, totalIssues: 1 });
  });

  it('computes the current streak of consecutive active days', async () => {
    const stats = await getContributionStats('octo');
    expect(stats.contributions.streakDays).toBe(3);
  });

  it('ranks languages by repo count and top repos by stars', async () => {
    const stats = await getContributionStats('octo');
    expect(stats.contributions.topLanguages).toEqual(['TypeScript', 'Python']);
    expect(stats.topRepos.map((r) => r.name)).toEqual(['b', 'a', 'c', 'd']);
  });

  it('fills in missing star and fork counts with 0 and language with null', async () => {
    const stats = await getContributionStats('octo');
    const d = stats.topRepos.find((r) => r.name === 'd')!;
    expect(d).toMatchObject({ stars: 0, forks: 0, language: null });
  });
});
