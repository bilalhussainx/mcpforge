import { describe, expect, it } from 'vitest';
import {
  calculateATSScore,
  getIssues,
  getPassed,
  scoreFormatting,
  scoreKeywordOptimization,
  scoreParseability,
  scoreSectionHeaders,
} from '../src/lib/ats-rules.js';
import { STRONG_RESUME, STRONG_RESUME_TEXT, WEAK_RESUME, WEAK_RESUME_TEXT } from './fixtures/resumes.js';

describe('scoreFormatting', () => {
  it('gives a clean single-column resume close to full marks', () => {
    expect(scoreFormatting(STRONG_RESUME_TEXT)).toBeGreaterThanOrEqual(22);
  });

  it('deducts for images, tables, decorative symbols and very short text', () => {
    const score = scoreFormatting(WEAK_RESUME_TEXT);
    expect(score).toBeLessThan(15);
  });

  it('caps image deductions at 10 points', () => {
    const many = '[image] [logo] [photo] [picture] data:image/png ' + 'word '.repeat(200);
    expect(scoreFormatting(many)).toBe(15);
  });

  it('never returns a negative score', () => {
    const awful = '[image][logo][photo]\n| a | b | c |\n' + '★'.repeat(50);
    expect(scoreFormatting(awful)).toBeGreaterThanOrEqual(0);
  });
});

describe('scoreSectionHeaders', () => {
  it('finds all four standard sections and awards the consistency bonus', () => {
    expect(scoreSectionHeaders(STRONG_RESUME_TEXT)).toBe(25);
  });

  it('returns 0 when no standard sections exist', () => {
    expect(scoreSectionHeaders('just some words\nand more words')).toBe(0);
  });

  it('ignores long lines that merely mention a section keyword', () => {
    const text = 'I have a lot of experience building software for many different clients over the years';
    expect(scoreSectionHeaders(text)).toBe(0);
  });
});

describe('scoreParseability', () => {
  it('awards full points when contact, dates, education and bullets are present', () => {
    expect(scoreParseability(STRONG_RESUME_TEXT, STRONG_RESUME)).toBe(25);
  });

  it('gives 0 for a resume with nothing extractable', () => {
    expect(scoreParseability(WEAK_RESUME_TEXT, WEAK_RESUME)).toBe(0);
  });
});

describe('scoreKeywordOptimization', () => {
  it('rewards skills, action verbs, numbers and a summary', () => {
    expect(scoreKeywordOptimization(STRONG_RESUME)).toBeGreaterThanOrEqual(20);
  });

  it('returns 0 for an empty resume', () => {
    expect(scoreKeywordOptimization(WEAK_RESUME)).toBe(0);
  });
});

describe('calculateATSScore', () => {
  it('sums the four 0-25 breakdown scores into a 0-100 overall score', () => {
    const result = calculateATSScore(STRONG_RESUME_TEXT, STRONG_RESUME);
    const { formatting, sectionHeaders, parseability, keywordOptimization } = result.breakdown;
    expect(result.overallScore).toBe(formatting + sectionHeaders + parseability + keywordOptimization);
    for (const part of Object.values(result.breakdown)) {
      expect(part).toBeGreaterThanOrEqual(0);
      expect(part).toBeLessThanOrEqual(25);
    }
  });

  it('ranks a strong resume well above a weak one', () => {
    const strong = calculateATSScore(STRONG_RESUME_TEXT, STRONG_RESUME).overallScore;
    const weak = calculateATSScore(WEAK_RESUME_TEXT, WEAK_RESUME).overallScore;
    expect(strong).toBeGreaterThanOrEqual(85);
    expect(weak).toBeLessThan(30);
  });
});

describe('getIssues / getPassed', () => {
  it('flags a missing name and email as critical', () => {
    const issues = getIssues(WEAK_RESUME_TEXT, WEAK_RESUME);
    const critical = issues.filter((i) => i.severity === 'critical');
    expect(critical.length).toBeGreaterThanOrEqual(2);
    expect(critical.map((i) => i.category)).toContain('Contact Info');
    for (const issue of issues) {
      expect(issue.fix.length).toBeGreaterThan(0);
    }
  });

  it('reports no critical issues for a strong resume', () => {
    const issues = getIssues(STRONG_RESUME_TEXT, STRONG_RESUME);
    expect(issues.filter((i) => i.severity === 'critical')).toEqual([]);
  });

  it('lists passed checks for a strong resume and few for a weak one', () => {
    expect(getPassed(STRONG_RESUME_TEXT, STRONG_RESUME).length).toBeGreaterThan(
      getPassed(WEAK_RESUME_TEXT, WEAK_RESUME).length,
    );
  });
});
