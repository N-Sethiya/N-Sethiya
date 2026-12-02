import fs from 'node:fs';
import path from 'node:path';
import { render } from './index.js';

const token = process.env.GITHUB_TOKEN;
const login = process.env.GITHUB_REPOSITORY_OWNER;

// Customize your Breakdown options here:
const CUSTOM = {
  role: 'VFX Compositor',                 // Shown above your name (leave '' to show @handle)
  reel: '',                               // Optional showreel URL e.g. 'https://vimeo.com/...'
  toolkit: 'Nuke · Houdini · Blender',    // Leave '' to auto-fill from your top GitHub languages
  signoff: 'Thanks for watching.',        // Closing line on the end card
  intro: '',                              // Optional Logline paragraph
  now: '',                                // Optional "In production" status line
};

const query = `
query($login: String!) {
  user(login: $login) {
    name login bio location websiteUrl createdAt
    followers { totalCount }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
    pinnedItems(first: 4, types: REPOSITORY) {
      nodes { ... on Repository { name url description stargazerCount primaryLanguage { name } } }
    }
    repositories(first: 30, ownerAffiliations: OWNER, isFork: false, orderBy: { field: STARGAZERS, direction: DESC }) {
      nodes {
        name url description stargazerCount
        primaryLanguage { name }
        languages(first: 6, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name } }
        }
      }
    }
  }
}`;

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ query, variables: { login } }),
});
const { data } = await res.json();
const u = data.user;

const days = u.contributionsCollection.contributionCalendar.weeks.flatMap((w) =>
  w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount }))
);

const langBytes = {};
let totalBytes = 0;
let totalStars = 0;
for (const r of u.repositories.nodes) {
  totalStars += r.stargazerCount;
  for (const edge of r.languages.edges) {
    langBytes[edge.node.name] = (langBytes[edge.node.name] || 0) + edge.size;
    totalBytes += edge.size;
  }
}

const languages = Object.entries(langBytes)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 6)
  .map(([name, bytes]) => ({ name, share: totalBytes ? bytes / totalBytes : 0 }));

const repoList = (u.pinnedItems.nodes.length ? u.pinnedItems.nodes : u.repositories.nodes.slice(0, 4)).map((r) => ({
  name: r.name,
  url: r.url,
  description: r.description,
  language: r.primaryLanguage?.name || '',
  stars: r.stargazerCount,
}));

const profile = {
  login: u.login,
  name: u.name || u.login,
  headline: u.bio || '',
  location: u.location || '',
  website: u.websiteUrl || '',
  intro: CUSTOM.intro,
  now: CUSTOM.now,
  joinedYear: new Date(u.createdAt).getFullYear(),
  followers: u.followers.totalCount,
  totalStars,
  featured: repoList.map((r) => r.name),
  repos: repoList,
  languages,
  contributions: { total: u.contributionsCollection.contributionCalendar.totalContributions, days },
  templateData: { breakdown: CUSTOM },
};

const { markdown, assets } = render(profile);
fs.writeFileSync('README.md', markdown, 'utf8');
for (const [filePath, content] of Object.entries(assets)) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}
