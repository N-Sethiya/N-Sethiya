export function seededRandom(seed) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += h << 13; h ^= h >>> 7;
    h += h << 3;  h ^= h >>> 17;
    h += h << 5;
    return (h >>> 0) / 4294967296;
  };
}

export const escapeXml = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const LANG_COLORS = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5', Rust: '#dea584',
  Go: '#00ADD8', C: '#555555', 'C++': '#f34b7d', 'C#': '#178600', Java: '#b07219',
  HTML: '#e34c26', CSS: '#563d7c', Shell: '#89e051', Vue: '#41b883', Svelte: '#ff3e00',
};
export const langColor = (lang) => LANG_COLORS[lang] || '#8a8a82';

export const showreelLink = (url) => ({ label: '▶ Showreel', url });

export function renderLinks(p, { lead = [] } = {}) {
  const items = [...lead];
  if (p.website) items.push({ label: p.website.replace(/^https?:\/\//, ''), url: p.website });
  items.push({ label: `github.com/${p.login}`, url: `https://github.com/${p.login}` });
  const html = `<p align="center">${items.map((i) => `<a href="${i.url}">${i.label}</a>`).join(' · ')}</p>`;
  return { html, assets: {} };
}

export function renderSponsorWall() {
  return { html: '', assets: {} };
}
