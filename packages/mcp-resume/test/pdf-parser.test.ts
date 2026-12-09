import { describe, expect, it, vi } from 'vitest';
import { STRONG_RESUME_TEXT } from './fixtures/resumes.js';

// pdf-parse needs a real PDF binary; we stub it to return extracted text so the
// test exercises our own text-to-ResumeData parsing logic.
const pdfText = vi.hoisted(() => ({ value: '' }));
vi.mock('pdf-parse', () => ({ default: vi.fn(async () => ({ text: pdfText.value })) }));

const { parsePdf } = await import('../src/lib/pdf-parser.js');
const toBase64 = () => Buffer.from('%PDF-1.4 stub').toString('base64');

describe('parsePdf', () => {
  it('extracts contact details from the header', async () => {
    pdfText.value = STRONG_RESUME_TEXT;
    const data = await parsePdf(toBase64());
    expect(data.name).toBe('Jane Doe');
    expect(data.email).toBe('jane.doe@example.com');
    expect(data.phone).toMatch(/416/);
  });

  it('extracts skills, experience with dates and education', async () => {
    pdfText.value = STRONG_RESUME_TEXT;
    const data = await parsePdf(toBase64());
    expect(data.skills).toEqual(expect.arrayContaining(['TypeScript', 'React', 'PostgreSQL']));
    expect(data.experience.length).toBeGreaterThanOrEqual(1);
    expect(data.experience.some((e) => e.startDate || e.endDate)).toBe(true);
    expect(data.experience.flatMap((e) => e.bullets).length).toBeGreaterThanOrEqual(5);
    expect(data.education.length).toBeGreaterThanOrEqual(1);
    expect(data.rawText).toBe(STRONG_RESUME_TEXT);
  });

  it('falls back to "Unknown" and nulls when the text has no structure', async () => {
    pdfText.value = 'lorem ipsum';
    const data = await parsePdf(toBase64());
    expect(data.email).toBeNull();
    expect(data.experience).toEqual([]);
  });
});

describe('parsePdf errors', () => {
  it('rejects an image-only PDF with a clear message', async () => {
    pdfText.value = '   ';
    await expect(parsePdf(toBase64())).rejects.toThrow(/no extractable text/);
  });
});
