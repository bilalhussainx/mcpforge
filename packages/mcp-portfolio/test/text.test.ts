import { describe, expect, it } from 'vitest';
import { containsTerm } from '../src/lib/text.js';

describe('containsTerm', () => {
  it.each([
    ['5 years of Python', 'python'],
    ['Node.js and Express', 'Node.js'],
    ['CI/CD pipelines', 'ci/cd'],
    ['C++ developer', 'C++'],
    ['React', 'react'],
  ])('finds %j in %j', (text, term) => {
    expect(containsTerm(text, term)).toBe(true);
  });

  it.each([
    ['JavaScript', 'Java'],
    ['Django', 'go'],
    ['email marketing', 'ai'],
    ['maintain', 'ai'],
  ])('does not find %j inside %j', (text, term) => {
    expect(containsTerm(text, term)).toBe(false);
  });

  it('returns false for an empty term', () => {
    expect(containsTerm('anything', '  ')).toBe(false);
  });

  it('counts plurals of longer terms but not of short ones', () => {
    expect(containsTerm('Designing scalable APIs', 'api')).toBe(true);
    expect(containsTerm('Relational databases', 'database')).toBe(true);
    expect(containsTerm('it goes fast', 'go')).toBe(false);
  });
});
