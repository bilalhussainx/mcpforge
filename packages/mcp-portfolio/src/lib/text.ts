function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * True when `term` appears in `text` as a whole word or phrase, case-insensitive.
 * "Java" is not found in "JavaScript" and "Go" is not found in "Django", but
 * terms with symbols such as "Node.js", "CI/CD" or "C++" still match.
 */
export function containsTerm(text: string, term: string): boolean {
  const t = term.trim();
  if (!t) return false;
  const re = new RegExp(`(^|[^a-z0-9])${escapeRegex(t.toLowerCase())}(?![a-z0-9])`, 'i');
  return re.test(text.toLowerCase());
}
