import { describe, expect, it } from 'vitest';
import { matchRequirements } from '../src/tools/match-requirements.js';

const find = (analysis: ReturnType<typeof matchRequirements>, req: string) =>
  analysis.matchedRequirements.find((m) => m.requirement === req)!;

describe('matchRequirements', () => {
  it('scores expert skills as exact matches with project evidence', () => {
    const analysis = matchRequirements(['Python', 'Django']);
    expect(find(analysis, 'Python')).toMatchObject({ matched: true, strength: 'exact' });
    expect(analysis.fitScore).toBe(100);
    expect(analysis.gaps).toEqual([]);
  });

  it('scores proficient skills as strong and familiar skills as partial', () => {
    const analysis = matchRequirements(['Docker', 'GraphQL']);
    expect(find(analysis, 'Docker').strength).toBe('strong');
    expect(find(analysis, 'GraphQL').strength).toBe('partial');
    expect(analysis.fitScore).toBe(Math.round((75 + 40) / 2));
  });

  it('does not claim Java because the profile has JavaScript', () => {
    const analysis = matchRequirements(['Java']);
    expect(find(analysis, 'Java').matched).toBe(false);
    expect(analysis.gaps[0]!.mitigation).toMatch(/statically-typed/);
  });

  it('does not claim Go because the profile has Django and MongoDB', () => {
    const analysis = matchRequirements(['Go']);
    expect(find(analysis, 'Go').matched).toBe(false);
  });

  it('does not treat "email" as an AI requirement', () => {
    const analysis = matchRequirements(['Email deliverability']);
    expect(find(analysis, 'Email deliverability').evidence).not.toMatch(/Claude Code|LangGraph/);
  });

  it('expands broad terms like "frontend" to related skills', () => {
    const analysis = matchRequirements(['frontend development']);
    expect(find(analysis, 'frontend development').matched).toBe(true);
  });

  it('returns a gap with a mitigation for unknown requirements', () => {
    const analysis = matchRequirements(['Kotlin Multiplatform']);
    expect(analysis.gaps).toHaveLength(1);
    expect(analysis.gaps[0]!.mitigation.length).toBeGreaterThan(20);
    expect(analysis.fitScore).toBe(0);
  });

  it('handles an empty list', () => {
    const analysis = matchRequirements([]);
    expect(analysis.fitScore).toBe(0);
    expect(analysis.highlights).toHaveLength(3);
  });

  it('always returns at most 3 highlights', () => {
    expect(matchRequirements(['Python', 'React', 'LangGraph', 'Solidity']).highlights.length).toBeLessThanOrEqual(3);
  });

  it('matches plural requirements such as "databases" and "APIs"', () => {
    const analysis = matchRequirements(['Relational databases', 'Designing scalable APIs']);
    expect(find(analysis, 'Relational databases').matched).toBe(true);
    expect(find(analysis, 'Designing scalable APIs').matched).toBe(true);
  });
});
