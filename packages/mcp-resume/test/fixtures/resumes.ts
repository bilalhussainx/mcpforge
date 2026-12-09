import type { ResumeData } from '../../src/types.js';

export const STRONG_RESUME_TEXT = `Jane Doe
jane.doe@example.com | (416) 555-0100 | Toronto, ON

SUMMARY
Senior full-stack engineer with 7 years building TypeScript, React and Node.js products for SaaS teams.

EXPERIENCE
Acme Corp — Senior Software Engineer (Jan 2021 – Present)
- Led migration of 40 services to Kubernetes, cutting deploy time by 60%
- Built a React and TypeScript design system used by 12 teams
- Reduced API latency by 35% by adding Redis caching to Node.js services
- Mentored 6 engineers and improved onboarding time by 50%
- Designed PostgreSQL schemas serving 2,000,000 records per day

Globex — Software Engineer (Jun 2018 – Dec 2020)
- Developed GraphQL APIs consumed by 300+ customers
- Automated CI pipelines with GitHub Actions, saving $50K per year
- Implemented end-to-end tests with Playwright

EDUCATION
University of Toronto — BSc Computer Science (2018)

SKILLS
TypeScript, JavaScript, React, Next.js, Node.js, Express, PostgreSQL, Redis, GraphQL, Docker, Kubernetes, AWS, Playwright
`;

export const STRONG_RESUME: ResumeData = {
  name: 'Jane Doe',
  email: 'jane.doe@example.com',
  phone: '(416) 555-0100',
  location: 'Toronto, ON',
  title: 'Senior Software Engineer',
  summary:
    'Senior full-stack engineer with 7 years building TypeScript, React and Node.js products for SaaS teams.',
  skills: [
    'TypeScript', 'JavaScript', 'React', 'Next.js', 'Node.js', 'Express', 'PostgreSQL',
    'Redis', 'GraphQL', 'Docker', 'Kubernetes', 'AWS', 'Playwright',
  ],
  experience: [
    {
      company: 'Acme Corp',
      title: 'Senior Software Engineer',
      startDate: 'Jan 2021',
      endDate: 'Present',
      bullets: [
        'Led migration of 40 services to Kubernetes, cutting deploy time by 60%',
        'Built a React and TypeScript design system used by 12 teams',
        'Reduced API latency by 35% by adding Redis caching to Node.js services',
        'Mentored 6 engineers and improved onboarding time by 50%',
        'Designed PostgreSQL schemas serving 2,000,000 records per day',
      ],
    },
    {
      company: 'Globex',
      title: 'Software Engineer',
      startDate: 'Jun 2018',
      endDate: 'Dec 2020',
      bullets: [
        'Developed GraphQL APIs consumed by 300+ customers',
        'Automated CI pipelines with GitHub Actions, saving $50K per year',
        'Implemented end-to-end tests with Playwright',
      ],
    },
  ],
  education: [
    { institution: 'University of Toronto', degree: 'BSc', field: 'Computer Science', year: '2018' },
  ],
  certifications: [],
  rawText: STRONG_RESUME_TEXT,
};

export const WEAK_RESUME_TEXT = `[photo]
★ ★ ★ My Resume ★ ★ ★
| Skills | Years | Level |
| stuff | 2 | good |
worked on things`;

export const WEAK_RESUME: ResumeData = {
  name: 'Unknown',
  email: null,
  phone: null,
  location: null,
  title: null,
  summary: null,
  skills: [],
  experience: [],
  education: [],
  certifications: [],
  rawText: WEAK_RESUME_TEXT,
};

export const JOB_POST = `Senior Full-Stack Engineer

Requirements:
- 5+ years with TypeScript and React
- Strong Node.js and PostgreSQL experience
- Experience with Docker

Nice to have:
- Kubernetes
- GraphQL
- Rust

We value strong communication and teamwork. You will build, design and ship features.`;
