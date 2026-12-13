import { describe, expect, it } from 'vitest';
import {
  analyzeJobDescription,
  calculateKeywordDensity,
  classifyRequirements,
  extractActionVerbs,
  extractKeywordsFromText,
  extractSoftSkills,
  matchKeywords,
} from '../src/lib/keyword-matcher.js';
import { JOB_POST, STRONG_RESUME_TEXT } from './fixtures/resumes.js';

describe('extractKeywordsFromText', () => {
  it('finds tech terms case-insensitively and returns canonical names', () => {
    const found = extractKeywordsFromText('we use typescript, REACT and postgresql');
    expect(found).toEqual(expect.arrayContaining(['TypeScript', 'React', 'PostgreSQL']));
  });

  it('respects word boundaries for short terms', () => {
    // "C" and "R" should not match inside ordinary words
    const found = extractKeywordsFromText('Created a great product');
    expect(found).not.toContain('C');
    expect(found).not.toContain('R');
  });

  it('does not match Java inside JavaScript', () => {
    expect(extractKeywordsFromText('Expert in JavaScript')).not.toContain('Java');
  });

  it('still finds Java when it appears after JavaScript', () => {
    expect(extractKeywordsFromText('JavaScript and Java developer')).toContain('Java');
  });

  it('returns a sorted, de-duplicated list', () => {
    const found = extractKeywordsFromText('React react REACT Node.js');
    expect(found).toEqual([...new Set(found)].sort());
  });
});

describe('matchKeywords', () => {
  it('splits job keywords into matched and missing', () => {
    const { matched, missing } = matchKeywords(STRONG_RESUME_TEXT, ['React', 'PostgreSQL', 'Rust']);
    expect(matched).toEqual(['React', 'PostgreSQL']);
    expect(missing).toEqual(['Rust']);
  });
});

describe('calculateKeywordDensity', () => {
  it('returns a percentage rounded to one decimal place', () => {
    expect(calculateKeywordDensity(1, 3)).toBe(33.3);
    expect(calculateKeywordDensity(3, 3)).toBe(100);
  });

  it('returns 0 instead of dividing by zero', () => {
    expect(calculateKeywordDensity(0, 0)).toBe(0);
  });
});

describe('classifyRequirements', () => {
  it('separates required skills from nice-to-haves', () => {
    const result = classifyRequirements(JOB_POST);
    expect(result.required_skills).toEqual(expect.arrayContaining(['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker']));
    expect(result.nice_to_have).toEqual(expect.arrayContaining(['Kubernetes', 'GraphQL', 'Rust']));
    expect(result.nice_to_have).not.toContain('React');
  });
});

describe('extractActionVerbs and extractSoftSkills', () => {
  it('finds action verbs regardless of punctuation and case', () => {
    expect(extractActionVerbs('Led the team. Built, designed; REDUCED costs')).toEqual(
      expect.arrayContaining(['led', 'built', 'designed', 'reduced']),
    );
  });

  it('finds soft skills', () => {
    expect(extractSoftSkills(JOB_POST).map((s) => s.toLowerCase())).toEqual(
      expect.arrayContaining(['communication', 'teamwork']),
    );
  });
});

describe('analyzeJobDescription', () => {
  it('returns every field of the keyword analysis', () => {
    const analysis = analyzeJobDescription(JOB_POST);
    expect(Object.keys(analysis).sort()).toEqual(
      ['action_verbs', 'nice_to_have', 'required_skills', 'soft_skills', 'technical_terms'].sort(),
    );
    expect(analysis.technical_terms.length).toBeGreaterThanOrEqual(8);
  });
});

describe('classifyRequirements section handling', () => {
  it('keeps "Experience with X" under Requirements as required', () => {
    const result = classifyRequirements('Requirements:\n- Experience with Docker\n- Python');
    expect(result.required_skills).toEqual(['Docker', 'Python']);
    expect(result.nice_to_have).toEqual([]);
  });

  it('marks only the bullet with an inline "bonus" as nice-to-have', () => {
    const result = classifyRequirements('Requirements:\n- Go is a bonus\n- Python\n- AWS');
    expect(result.nice_to_have).toEqual(['Go']);
    expect(result.required_skills).toEqual(['AWS', 'Python']);
  });

  it('switches context on a "Preferred:" header', () => {
    const result = classifyRequirements('Must have:\n- React\nPreferred:\n- Vue\n- Svelte');
    expect(result.required_skills).toEqual(['React']);
    expect(result.nice_to_have).toEqual(['Svelte', 'Vue']);
  });

  it('treats a long header with no technologies as a nice-to-have section', () => {
    const result = classifyRequirements(
      'Requirements:\n- React\nBonus points if you have experience with any of the following\n- Kubernetes\n- GraphQL',
    );
    expect(result.required_skills).toEqual(['React']);
    expect(result.nice_to_have).toEqual(['GraphQL', 'Kubernetes']);
  });

  it('treats a numbered "2. Nice to have" line as a header', () => {
    const result = classifyRequirements('1. Requirements\n- Python\n2. Nice to have\n- Rust');
    expect(result.required_skills).toEqual(['Python']);
    expect(result.nice_to_have).toEqual(['Rust']);
  });

  it('keeps an inline "is a plus" on an en-dash bullet to that line', () => {
    const result = classifyRequirements('Requirements:\n\u2013 Go is a plus\n\u2013 Python\n\u2013 AWS');
    expect(result.required_skills).toEqual(['AWS', 'Python']);
    expect(result.nice_to_have).toEqual(['Go']);
  });
});
