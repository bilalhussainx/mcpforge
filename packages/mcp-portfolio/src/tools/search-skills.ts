import { containsTerm } from '../lib/text.js';
import profileData from '../data/profile.json' with { type: 'json' };
import type { Profile, SkillLevel, SkillMatch } from '../types.js';

const profile = profileData as Profile;

const SKILL_ALIASES: Record<string, string[]> = {
  react: ['next.js', 'jsx', 'frontend'],
  'next.js': ['react', 'vercel', 'ssr'],
  'node.js': ['express', 'backend', 'server'],
  typescript: ['javascript', 'js', 'ts'],
  javascript: ['typescript', 'js', 'ts'],
  mongodb: ['mongoose', 'nosql', 'database'],
  postgresql: ['postgres', 'sql', 'database'],
  python: ['django', 'flask', 'ml'],
  solidity: ['blockchain', 'smart contracts', 'ethereum', 'avalanche', 'web3'],
  avalanche: ['blockchain', 'solidity', 'web3', 'defi'],
  docker: ['containers', 'devops', 'kubernetes'],
  aws: ['cloud', 'infrastructure', 'devops'],
  'claude api': ['ai', 'llm', 'anthropic', 'claude'],
  'claude code': ['ai', 'llm', 'anthropic', 'claude'],
  langgraph: ['agents', 'ai', 'llm', 'langchain'],
  ollama: ['ai', 'llm', 'local models'],
  websocket: ['real-time', 'socket', 'ws'],
  playwright: ['testing', 'e2e', 'automation'],
  'tailwind css': ['css', 'styling', 'ui'],
  graphql: ['api', 'query language'],
  redis: ['cache', 'database', 'in-memory'],
  supabase: ['database', 'backend', 'postgresql', 'baas'],
  jwt: ['auth', 'authentication', 'security'],
  web3auth: ['auth', 'web3', 'blockchain', 'authentication'],
  git: ['version control', 'github', 'source control'],
  express: ['node.js', 'backend', 'api', 'server'],
};

export interface SearchSkillsResult {
  matches: SkillMatch[];
  relatedSkills: string[];
  query: string;
  totalMatches: number;
}

/**
 * Languages whose names are prefixes of a different technology. Searching for
 * one of these must find that exact skill, never the longer one ("java" is not
 * "javascript").
 */
const DISTINCT_NAMES = new Set(['java', 'go', 'c', 'r', 'dart', 'scala']);

/**
 * Prefix match for queries of 3+ characters ("type" finds "typescript"), unless
 * the query is itself a distinct language name. Otherwise whole-word match, so
 * "go" does not find "django".
 */
function looselyMatches(candidate: string, query: string): boolean {
  if (query.length >= 3 && !DISTINCT_NAMES.has(query)) {
    if (candidate.split(/[\s/]+/).some((word) => word.startsWith(query))) return true;
  }
  return containsTerm(query, candidate) || containsTerm(candidate, query);
}

/** "reactjs" and "react.js" are common spellings of "react". */
function queryVariants(query: string): string[] {
  const variants = [query];
  const bare = query.replace(/\.?js$/, '');
  if (bare !== query && bare.length >= 3) variants.push(bare, `${bare}.js`);
  return variants;
}

export function searchSkills(query: string): SearchSkillsResult {
  const normalizedQuery = query.toLowerCase().trim();
  const matches: SkillMatch[] = [];
  const relatedSkillsSet = new Set<string>();
  const variants = queryVariants(normalizedQuery);
  const matchesQuery = (candidate: string) =>
    variants.some((v) => candidate === v || looselyMatches(candidate, v));

  const levels: SkillLevel[] = ['expert', 'proficient', 'familiar'];

  for (const level of levels) {
    for (const skill of profile.skills[level]) {
      const normalizedSkill = skill.toLowerCase();

      // Exact match
      if (normalizedSkill === normalizedQuery) {
        matches.push({ skill, level, query: normalizedQuery });
        addRelatedSkills(normalizedSkill, relatedSkillsSet, skill);
        continue;
      }

      // Substring match (query is part of skill name or vice versa)
      if (matchesQuery(normalizedSkill)) {
        matches.push({ skill, level, query: normalizedQuery });
        addRelatedSkills(normalizedSkill, relatedSkillsSet, skill);
        continue;
      }

      // Check if query matches any alias of this skill
      const aliases = SKILL_ALIASES[normalizedSkill];
      if (aliases) {
        const aliasMatch = aliases.some((alias) => matchesQuery(alias));
        if (aliasMatch) {
          matches.push({ skill, level, query: normalizedQuery });
          addRelatedSkills(normalizedSkill, relatedSkillsSet, skill);
        }
      }
    }
  }

  // Also check if query matches alias keys pointing to skills we haven't matched yet
  for (const [aliasKey, aliasValues] of Object.entries(SKILL_ALIASES)) {
    if (matchesQuery(aliasKey)) {
      for (const relatedAlias of aliasValues) {
        // Find if any profile skill matches this related alias
        for (const level of levels) {
          for (const skill of profile.skills[level]) {
            if (skill.toLowerCase() === relatedAlias) {
              const alreadyMatched = matches.some(
                (m) => m.skill.toLowerCase() === skill.toLowerCase()
              );
              if (!alreadyMatched) {
                relatedSkillsSet.add(skill);
              }
            }
          }
        }
      }
    }
  }

  // Remove matched skills from related skills
  for (const match of matches) {
    relatedSkillsSet.delete(match.skill);
  }

  return {
    matches,
    relatedSkills: Array.from(relatedSkillsSet),
    query: normalizedQuery,
    totalMatches: matches.length,
  };
}

function addRelatedSkills(
  normalizedSkill: string,
  relatedSet: Set<string>,
  _matchedSkill: string
): void {
  const aliases = SKILL_ALIASES[normalizedSkill];
  if (!aliases) return;

  const levels: SkillLevel[] = ['expert', 'proficient', 'familiar'];

  for (const alias of aliases) {
    for (const level of levels) {
      for (const skill of profile.skills[level]) {
        if (skill.toLowerCase() === alias) {
          relatedSet.add(skill);
        }
      }
    }
  }
}
