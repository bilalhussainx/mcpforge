import { describe, expect, it } from 'vitest';
import { countDependencies, detectTechStack, hasCI, hasDocs, hasTests } from '../src/lib/analyzers.js';

const tree = (...paths: string[]) => paths.map((path) => ({ path, type: 'blob' }));

describe('detectTechStack', () => {
  it('detects frameworks from package.json dependencies', () => {
    const stack = detectTechStack(
      { dependencies: { next: '15.0.0', react: '19.0.0' }, devDependencies: { vitest: '2.0.0' } },
      [],
    );
    expect(stack).toEqual(['Next.js', 'React', 'Vitest']);
  });

  it('detects tools from files in the tree', () => {
    const stack = detectTechStack(null, tree('Dockerfile', 'tsconfig.json', '.github/workflows/ci.yml', 'go.mod'));
    expect(stack).toEqual(['Docker', 'GitHub Actions', 'Go', 'TypeScript']);
  });

  it('merges both sources without duplicates', () => {
    const stack = detectTechStack({ dependencies: { tailwindcss: '4' } }, tree('tailwind.config.ts'));
    expect(stack).toEqual(['Tailwind CSS']);
  });

  it('returns an empty list for an empty repo', () => {
    expect(detectTechStack(null, [])).toEqual([]);
  });
});

describe('hasTests', () => {
  it.each([
    ['tests/test_api.py'],
    ['src/__tests__/App.tsx'],
    ['src/utils.test.ts'],
    ['packages/core/src/index.spec.js'],
    ['e2e/login.spec.ts'],
    ['packages/mcp-resume/test/ats.test.ts'],
    ['apps/orchestrator/tests/conftest.py'],
    ['apps/api/test_routes.py'],
    ['pkg/server_test.go'],
  ])('recognises %s as a test file', (path) => {
    expect(hasTests(tree(path))).toBe(true);
  });

  it.each([['src/index.ts'], ['README.md'], ['src/latest.ts'], ['contest/rules.md']])(
    'does not treat %s as a test file',
    (path) => {
      expect(hasTests(tree(path))).toBe(false);
    },
  );

  it('ignores vendored code and non-code spec folders', () => {
    expect(hasTests(tree('vendor/github.com/x/y/tests/z.go', 'src/main.go'))).toBe(false);
    expect(hasTests(tree('node_modules/lib/test/index.js'))).toBe(false);
    expect(hasTests(tree('api/spec/openapi.yaml', 'src/main.go'))).toBe(false);
    expect(hasTests(tree('spec/models/user_spec.rb'))).toBe(true);
  });
});

describe('hasCI', () => {
  it.each([['.github/workflows/ci.yml'], ['.gitlab-ci.yml'], ['.circleci/config.yml'], ['Jenkinsfile']])(
    'recognises %s',
    (path) => {
      expect(hasCI(tree(path))).toBe(true);
    },
  );

  it('returns false with no CI config', () => {
    expect(hasCI(tree('src/index.ts', 'docs/ci.md'))).toBe(false);
  });
});

describe('hasDocs', () => {
  it('requires a README longer than 300 characters', () => {
    expect(hasDocs(null)).toBe(false);
    expect(hasDocs('# Title')).toBe(false);
    expect(hasDocs('x'.repeat(301))).toBe(true);
  });

  it('ignores surrounding whitespace when measuring', () => {
    expect(hasDocs(`   ${'x'.repeat(300)}   `)).toBe(false);
  });
});

describe('countDependencies', () => {
  it('counts runtime and dev dependencies together', () => {
    expect(countDependencies({ dependencies: { a: '1', b: '1' }, devDependencies: { c: '1' } })).toBe(3);
  });

  it('handles a missing package.json or missing sections', () => {
    expect(countDependencies(null)).toBe(0);
    expect(countDependencies({})).toBe(0);
  });
});
