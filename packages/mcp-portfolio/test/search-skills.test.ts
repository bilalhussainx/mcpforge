import { describe, expect, it } from 'vitest';
import { searchSkills } from '../src/tools/search-skills.js';

describe('searchSkills', () => {
  it('finds an exact skill with its level', () => {
    const result = searchSkills('PostgreSQL');
    expect(result.matches).toEqual(expect.arrayContaining([expect.objectContaining({ skill: 'PostgreSQL', level: 'expert' })]));
    expect(result.totalMatches).toBe(result.matches.length);
  });

  it('supports partial queries of 3+ characters', () => {
    const skills = searchSkills('type').matches.map((m) => m.skill);
    expect(skills).toContain('TypeScript');
  });

  it('requires whole-word matches for very short queries', () => {
    const skills = searchSkills('go').matches.map((m) => m.skill);
    expect(skills).not.toContain('Django');
    expect(skills).not.toContain('MongoDB');
  });

  it('returns no matches for an unrelated query', () => {
    expect(searchSkills('underwater basket weaving').totalMatches).toBe(0);
  });

  it('does not return JavaScript or TypeScript for "java"', () => {
    const skills = searchSkills('java').matches.map((m) => m.skill);
    expect(skills).not.toContain('JavaScript');
    expect(skills).not.toContain('TypeScript');
  });

  it('accepts the "reactjs" and "expressjs" spellings', () => {
    expect(searchSkills('reactjs').matches.map((m) => m.skill)).toContain('React');
    expect(searchSkills('expressjs').matches.map((m) => m.skill)).toContain('Express');
  });
});
