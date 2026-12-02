import { breakdownNumbers, heroSvg, scriptSvg, wrapSvg } from './art.js';
const FIRST_FRAME = 1001;
import { renderLinks, showreelLink } from './helpers.js';
import { renderSponsorWall } from './helpers.js';

const ASSETS = {
  heroDark: 'assets/breakdown-hero-dark.svg',
  heroLight: 'assets/breakdown-hero-light.svg',
  scriptDark: 'assets/breakdown-script-dark.svg',
  scriptLight: 'assets/breakdown-script-light.svg',
  endDark: 'assets/breakdown-end-dark.svg',
  endLight: 'assets/breakdown-end-light.svg',
};

const DEFAULT_SIGNOFF = 'Thanks for watching.';

const html = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const isUrl = (s) => /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(String(s || '').trim());

function picture(dark, light, alt) {
  return [
    '<p align="center">',
    '<picture>',
    `  <source media="(prefers-color-scheme: dark)" srcset="./${dark}">`,
    `  <img alt="${html(alt)}" src="./${light}" width="100%">`,
    '</picture>',
    '</p>',
  ].join('\n');
}

const defaultToolkit = (p) => (p.languages || []).slice(0, 4).map((l) => l.name).join(' · ');

function options(p) {
  const o = p.templateData?.breakdown || {};
  const reel = o.reel?.trim();
  return {
    role: o.role?.trim() || '',
    reel: isUrl(reel) ? reel : '',
    toolkit: o.toolkit?.trim() || defaultToolkit(p),
    signoff: o.signoff?.trim() || DEFAULT_SIGNOFF,
  };
}

export function render(p) {
  const opts = options(p);
  const contact = renderLinks(p, { lead: opts.reel ? [showreelLink(opts.reel)] : [] });
  const wall = renderSponsorWall(p);
  const name = p.name || p.login;
  const n = breakdownNumbers(p);
  const featured = p.featured.map((r) => p.repos.find((x) => x.name === r)).filter(Boolean);
  const fmt = (v) => v.toLocaleString('en-US');
  const langs = (p.languages || []).slice(0, 6);
  const last = FIRST_FRAME + n.frames - 1;
  const ver = `v${String(n.version).padStart(3, '0')}`;
  const day = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });

  const out = [
    picture(
      ASSETS.heroDark,
      ASSETS.heroLight,
      `${name}: ${(p.headline || 'GitHub profile').replace(/[.!?\s]+$/, '')}. A visual-effects shot breakdown: a city with one tower for every day of the last year, as tall as that day was busy, shown as wireframe, clay, normals and depth passes and then the final sunset beauty pass, with the name as the title. ${fmt(n.total)} contributions on ${fmt(n.active)} active days.`
    ),
    '',
    `<p align="center"><b>${html(name)}</b>${opts.role ? ` · ${html(opts.role)}` : ''}${p.headline ? ` · ${html(p.headline)}` : ''}</p>`,
    contact.html,
    '',
  ];

  if (p.intro) out.push(`**Logline.** ${p.intro}`, '');
  if (p.now) out.push(`**In production:** ${p.now}`, '');

  out.push(
    '#### Comp script',
    '',
    picture(
      ASSETS.scriptDark,
      ASSETS.scriptLight,
      `Comp script: the last year is the background plate, frames ${FIRST_FRAME} to ${last}` +
        (featured.length ? `, with ${featured.map((r) => r.name).join(', ')} merged over it` : '') +
        `, then graded, written out as ${ver} and viewed. Render log: ${fmt(n.total)} contributions on ${fmt(n.active)} active days, longest streak ${n.streak} ${n.streak === 1 ? 'day' : 'days'}, longest break ${n.rest} ${n.rest === 1 ? 'day' : 'days'}` +
        (n.peak ? `, peak day ${day(n.peak.date)} with ${fmt(n.peak.count)}` : '') +
        `, ${fmt(n.followers)} followers, ${fmt(n.stars)} stars, on GitHub since ${n.since}.` +
        (langs.length ? ` Languages: ${langs.map((l) => `${l.name} ${Math.round(l.share * 100)}%`).join(', ')}.` : '')
    ),
    '',
    '<details>',
    '<summary><sub>Reading the breakdown</sub></summary>',
    '',
    `- **The shot:** one tower per day of the last 12 months and one row per week, laid out like the contribution calendar (Sunday on the left). A tower is as tall as that day was busy, relative to your busiest day. This week is nearest the camera; the oldest week recedes toward the sun.`,
    `- **The passes:** wireframe, clay, normals and depth are the render passes a CG artist checks before a shot goes out. The hero wipes through them to the final beauty pass, the way a breakdown reel does.`,
    `- **The timeline:** one frame per day, from frame ${FIRST_FRAME} (where shots start) to ${last}. Bar heights are daily contributions, and the diamond marks your busiest day.`,
    `- **Comp script:** the year is the background plate. Featured repositories are Read nodes merged over it, each with a material preview in its language colour. The result is graded, then written out as version ${ver}: one version for every active day.`,
    `- **Colour chart:** language share by bytes across public repositories, above a grey ramp.`,
    `- **The end card:** an on-set lighting reference kit, with a grey ball, a chrome ball reflecting the shot's sunset and a colour chart.`,
    '',
    '<sub>Artwork: original animated SVG, generated by README Templates · template: Breakdown. Motion stops if your system asks for reduced motion.</sub>',
    '',
    '</details>',
    ''
  );

  if (featured.length) {
    out.push('#### Credits', '');
    featured.forEach((repo) => {
      out.push(`- **[${repo.name}](${repo.url})**${repo.description ? ` · ${repo.description}` : ''}  `);
      const meta = [repo.language, repo.stars ? `★ ${repo.stars >= 1000 ? `${(repo.stars / 1000).toFixed(1)}k` : repo.stars}` : '']
        .filter(Boolean)
        .join(' · ');
      if (meta) out.push(`  <sub>${meta}</sub>`);
    });
    out.push('');
  }

  if (opts.toolkit) out.push(`**Toolkit:** ${opts.toolkit}`, '');

  if (wall.html) out.push(wall.html, '');

  out.push(
    picture(
      ASSETS.endDark,
      ASSETS.endLight,
      `End card: an on-set lighting reference kit, with a grey ball, a chrome ball and a colour chart. ${opts.signoff}${opts.reel ? ' The showreel link is above.' : ''}`
    )
  );

  return {
    markdown: out.join('\n') + '\n',
    assets: {
      ...contact.assets,
      ...wall.assets,
      [ASSETS.heroDark]: heroSvg(p, 'dark', opts),
      [ASSETS.heroLight]: heroSvg(p, 'light', opts),
      [ASSETS.scriptDark]: scriptSvg(p, 'dark', opts),
      [ASSETS.scriptLight]: scriptSvg(p, 'light', opts),
      [ASSETS.endDark]: wrapSvg(p, 'dark', opts),
      [ASSETS.endLight]: wrapSvg(p, 'light', opts),
    },
  };
}
