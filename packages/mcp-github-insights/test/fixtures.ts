// Trimmed responses recorded from the GitHub REST API, enough for the tools under test.
export const REPO = {
  name: 'demo',
  full_name: 'octo/demo',
  description: 'A demo repo',
  language: 'TypeScript',
  stargazers_count: 42,
  forks_count: 7,
  open_issues_count: 3,
  pushed_at: '2026-11-01T12:00:00Z',
  updated_at: '2026-11-01T12:00:00Z',
  created_at: '2025-01-01T00:00:00Z',
  license: { spdx_id: 'MIT' },
  default_branch: 'main',
  size: 1024,
  subscribers_count: 5,
  archived: false,
  fork: false,
};

export const LANGUAGES = { TypeScript: 7500, CSS: 2500 };

export const TREE = [
  { path: 'src', type: 'tree' },
  { path: 'src/index.ts', type: 'blob' },
  { path: 'src/index.test.ts', type: 'blob' },
  { path: '.github/workflows/ci.yml', type: 'blob' },
  { path: 'Dockerfile', type: 'blob' },
  { path: 'package.json', type: 'blob' },
];

export const PACKAGE_JSON = JSON.stringify({
  dependencies: { react: '19.0.0', next: '15.0.0' },
  devDependencies: { vitest: '2.1.0' },
});

export const README = '# Demo\n\n' + 'Documentation line. '.repeat(30);
