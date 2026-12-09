function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * True when `term` appears in `text` as a whole word or phrase, case-insensitive.
 * "Java" is not found in "JavaScript" and "Go" is not found in "Django", but
 * terms with symbols such as "Node.js", "CI/CD" or "C++" still match, and
 * plurals of longer terms ("APIs", "databases") count as the term.
 */
export function containsTerm(text: string, term: string): boolean {
  const t = term.trim();
  if (!t) return false;
  // Plurals count ("APIs", "databases") for terms of 3+ letters. Short terms
  // stay exact so "go" does not match "goes".
  const plural = /^[a-z]{3,}$/i.test(t) ? '(?:e?s)?' : '';
  const re = new RegExp(`(^|[^a-z0-9])${escapeRegex(t.toLowerCase())}${plural}(?![a-z0-9])`, 'i');
  return re.test(text.toLowerCase());
}
