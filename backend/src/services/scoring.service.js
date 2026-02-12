'use strict';

const ACTION_VERBS = [
  'achieved',
  'reduced',
  'increased',
  'improved',
  'delivered',
  'optimized',
  'led',
  'built',
  'designed',
  'implemented',
  'launched',
  'migrated',
  'automated',
];

const ROLE_SKILLS = {
  frontend: [
    'react',
    'javascript',
    'typescript',
    'html',
    'css',
    'redux',
    'zustand',
    'rest',
    'graphql',
    'jest',
    'vite',
    'webpack',
    'tailwind',
    'accessibility',
    'performance',
  ],
  backend: [
    'node',
    'express',
    'rest',
    'graphql',
    'mongodb',
    'sql',
    'jwt',
    'redis',
    'queue',
    'docker',
    'testing',
    'aws',
  ],
  data: [
    'python',
    'pandas',
    'numpy',
    'sql',
    'scikit-learn',
    'statistics',
    'etl',
    'matplotlib',
    'seaborn',
    'machine learning',
  ],
  fullstack: [
    // frontend
    'react', 'javascript', 'typescript', 'html', 'css', 'redux', 'zustand', 'rest', 'graphql', 'jest', 'vite', 'webpack', 'tailwind', 'accessibility', 'performance',
    // backend
    'node', 'express', 'mongodb', 'sql', 'jwt', 'redis', 'queue', 'docker', 'testing', 'aws',
  ],
};

function normalize(text) {
  return (text || '').toLowerCase();
}

function getSkillsMatched(text, role) {
  const tokens = normalize(text);
  const required = ROLE_SKILLS[role] || [];
  const matched = [];
  for (const s of required) {
    if (tokens.includes(s)) matched.push(s);
  }
  const gaps = required.filter((s) => !matched.includes(s));
  return { matched, gaps };
}

function calcStructureScore(text) {
  const t = normalize(text);
  const checks = [
    /summary|objective/, // summary
    /experience|work history|employment/, // experience
    /education|bachelor|master|degree/, // education
    /skills|technologies|tech stack/, // skills
    /projects|portfolio/, // projects
    /contact|email|phone|linkedin/, // contact
  ];
  let count = 0;
  for (const re of checks) if (re.test(t)) count++;
  return Math.round((count / checks.length) * 20); // out of 20
}

function calcKeywordCoverage(text, role) {
  const t = normalize(text);
  const required = ROLE_SKILLS[role] || [];
  let hits = 0;
  for (const s of required) if (t.includes(s)) hits++;
  const ratio = required.length ? hits / required.length : 0;
  return Math.round(ratio * 20); // out of 20
}

function calcAchievementsQuality(text) {
  const t = normalize(text);
  const numbers = (t.match(/\b\d+\b/g) || []).length;
  const verbs = ACTION_VERBS.reduce((acc, v) => acc + (t.includes(v) ? 1 : 0), 0);
  const score = Math.min(10, Math.round(numbers * 0.5 + verbs)); // cap at 10
  return score; // out of 10
}

function calcFormatting(text) {
  const t = normalize(text);
  const bullets = (t.match(/\n\s*[-•*]/g) || []).length;
  const dates = (t.match(/\b(20\d{2}|19\d{2})\b/g) || []).length;
  const lines = t.split(/\n/).length;
  const density = lines ? Math.min(1, (bullets + dates) / lines) : 0;
  return Math.round(density * 10); // out of 10
}

function scoreResume(resumeText, linkedinText, role) {
  const combined = `${resumeText}\n\n${linkedinText || ''}`;

  const { matched, gaps } = getSkillsMatched(combined, role);
  const coreMatch = Math.round(((matched.length || 0) / ((ROLE_SKILLS[role] || []).length || 1)) * 40); // out of 40

  const structure = calcStructureScore(resumeText); // 0-20
  const keyword = calcKeywordCoverage(combined, role); // 0-20
  const achievements = calcAchievementsQuality(combined); // 0-10
  const formatting = calcFormatting(resumeText); // 0-10

  const atsScore = Math.max(
    0,
    Math.min(100, coreMatch + structure + keyword + achievements + formatting)
  );

  return { atsScore, matchedSkills: matched, skillGaps: gaps };
}

module.exports = { scoreResume, ROLE_SKILLS };
