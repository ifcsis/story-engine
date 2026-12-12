// Builds the crawlable pages: one static page per element (c/<Symbol>.html),
// a characters index, the Houses page, sitemap.xml and robots.txt.
// Run from the repo root:  node tools/build_seo.js
const fs = require('fs');
const path = require('path');
global.window = {};
require(path.resolve('data.js'));
const SE = window.SE;
const SITE = 'https://table.superelements.com';
const TODAY = new Date().toISOString().slice(0, 10);

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const HOUSE = Object.fromEntries(SE.houses.map(h => [h.coat, h]));
const houseName = e => (HOUSE[e.coat] && (HOUSE[e.coat].name || HOUSE[e.coat].word + ' House')) || e.coat;
const art = sym => fs.existsSync(path.join('art', sym + '.png')) ? `/art/${sym}.png` : '';

const page = ({ title, desc, canon, body, jsonld, image }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${canon}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="The Super Elements">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${canon}">
${image ? `<meta property="og:image" content="${SITE}${image}">` : ''}
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
<style>
body{margin:0;background:#fff;color:#1d1d24;font:16px/1.6 Georgia,"Times New Roman",serif}
main{max-width:820px;margin:0 auto;padding:24px 18px 48px}
nav{font:14px -apple-system,Segoe UI,Roboto,sans-serif;margin-bottom:18px}
nav a{color:#6B2FA0;margin-right:14px}
h1{font-size:34px;line-height:1.15;margin:0 0 4px}
h2{font-size:21px;margin:28px 0 6px}
.sub{color:#5d6377;margin:0 0 14px}
.coat{display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:-2px;margin-right:6px}
img.art{float:right;max-width:220px;margin:0 0 12px 18px;border-radius:6px}
dl{display:grid;grid-template-columns:max-content 1fr;gap:4px 14px}dt{color:#5d6377}dd{margin:0}
ul.grid{columns:3 200px;padding-left:18px}
table{border-collapse:collapse;width:100%;font-size:15px}td,th{text-align:left;padding:6px;border-bottom:1px solid #e2e0da;vertical-align:top}
footer{margin-top:40px;font:13px sans-serif;color:#5d6377}
</style>
</head>
<body><main>
<nav><a href="/">Story Engine</a><a href="/characters.html">All 118 characters</a><a href="/houses.html">The ten Houses</a><a href="/complexity.html">Complexity in storytelling</a><a href="https://www.superelements.com">superelements.com</a></nav>
${body}
<footer>The Super Elements, by Canut Acier. Free to read and play, with no ads.</footer>
</main></body></html>
`;

// ---- one page per element ----
fs.mkdirSync('c', { recursive: true });
const urls = ['/', '/characters.html', '/houses.html', '/complexity.html'];
for (const e of SE.elements) {
  const h = HOUSE[e.coat] || {};
  const nick = e.character || e.name;
  const title = `${nick} (${e.name}, ${e.symbol}) — The Super Elements`;
  const desc = `${nick} is ${e.name}, element ${e.z} (${e.symbol}), in the ${houseName(e)} of the Super Elements.` +
    (e.hair ? ` Her hair is ${e.hair}.` : '') + (h.rule ? ` House rule: ${h.rule}` : '');
  const canonLines = (e.canon || []).map(c => `<dt>${esc(c[0])}</dt><dd>${esc(c[1])}</dd>`).join('');
  const people = (e.people || []).map(p =>
    `<li><b>${esc(p.name)}</b> (${esc(p.year)}, ${esc(p.place)}): ${esc(p.did)}</li>`).join('');
  const facets = Object.entries(e.facets || {}).map(([k, v]) =>
    `<li><b>${esc(k.replace('_', ' '))}:</b> ${esc(v)}</li>`).join('');
  const mentors = (e.mentor_chain || []).map(m =>
    `<li><b>${esc(m.name)}</b> (${esc(m.culture)}, ${esc(m.era)}): ${esc(m.did)}</li>`).join('');
  const img = art(e.symbol);
  const body = `
<h1>${esc(nick)}</h1>
<p class="sub"><span class="coat" style="background:${esc(e.coat_hex)}"></span>${esc(e.name)} · ${esc(e.symbol)} · element ${e.z} · ${esc(houseName(e))}</p>
${img ? `<img class="art" src="${img}" alt="${esc(nick)}, the Super Elements heroine for ${esc(e.name)}">` : ''}
<dl>
<dt>Element</dt><dd>${esc(e.name)} (${esc(e.symbol)}), atomic number ${e.z}</dd>
<dt>House</dt><dd>${esc(houseName(e))}${h.word ? ` (${esc(h.word)} coat)` : ''}</dd>
${h.rule ? `<dt>House rule</dt><dd>${esc(h.rule)}</dd>` : ''}
${e.hair ? `<dt>Hair</dt><dd>${esc(e.hair)}${e.hair_line ? ` — ${esc(e.hair_line)}` : ''}</dd>` : ''}
${e.mentor ? `<dt>Mentor</dt><dd>${esc(e.mentor)}</dd>` : ''}
<dt>Discovered</dt><dd>${e.ancient ? 'Known since antiquity' : esc([e.year, e.where].filter(Boolean).join(', ') || '—')}</dd>
${e.name_origin ? `<dt>Her name</dt><dd>${esc(e.name_origin)}</dd>` : ''}
${e.names && e.names.length > 1 ? `<dt>Also spelled</dt><dd>${esc(e.names.slice(1).join(', '))}</dd>` : ''}
${e.instrument ? `<dt>Her music</dt><dd>${esc(e.instrument)}</dd>` : ''}
</dl>
${canonLines ? `<h2>Who she is</h2><dl>${canonLines}</dl>` : ''}
${e.uses ? `<h2>What she does</h2><p>${esc(e.uses)}</p>` : ''}
${facets ? `<h2>In the world</h2><ul>${facets}</ul>` : ''}
${people ? `<h2>The people in her story</h2><ul>${people}</ul>` : ''}
${mentors ? `<h2>Her mentors, in order</h2><ul>${mentors}</ul>` : ''}
${e.condition ? `<h2>Health</h2><p>${esc(e.condition)}</p>` : ''}
<p><a href="/#canon-${esc(e.symbol)}">See ${esc(nick)} in the Story Engine</a></p>`;
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'Thing', name: nick,
    alternateName: [e.name, e.symbol, ...(e.names || [])], description: desc,
    url: `${SITE}/c/${e.symbol}.html`, image: img ? SITE + img : undefined,
    subjectOf: { '@type': 'CreativeWork', name: 'The Super Elements', author: { '@type': 'Person', name: 'Canut Acier' } },
    sameAs: e.wiki ? [e.wiki] : undefined
  };
  fs.writeFileSync(`c/${e.symbol}.html`, page({ title, desc, canon: `/c/${e.symbol}.html`, body, jsonld, image: img }));
  urls.push(`/c/${e.symbol}.html`);
}

// ---- characters index ----
const byHouse = SE.houses.slice().sort((a, b) => a.priority - b.priority).map(h => {
  const mem = SE.elements.filter(e => e.coat === h.coat);
  return `<h2><span class="coat" style="background:${esc(mem[0] ? mem[0].coat_hex : '#999')}"></span>${esc(h.name || h.word + ' House')}</h2>
<ul class="grid">${mem.map(e => `<li><a href="/c/${e.symbol}.html">${esc(e.character || e.name)}</a> — ${esc(e.name)} (${esc(e.symbol)})</li>`).join('')}</ul>`;
}).join('\n');
fs.writeFileSync('characters.html', page({
  title: 'All 118 Super Elements characters — The Super Elements',
  desc: 'Every heroine of the Super Elements: one for each of the 118 elements of the periodic table, sorted into ten Houses.',
  canon: '/characters.html',
  body: `<h1>All 118 characters</h1><p class="sub">One heroine for every element of the periodic table, sorted into ten Houses.</p>${byHouse}`
}));

// ---- houses page ----
const housesBody = SE.houses.slice().sort((a, b) => a.priority - b.priority).map(h => {
  const mem = SE.elements.filter(e => e.coat === h.coat);
  const leads = (h.leads || []).map(s => SE.elements.find(e => e.symbol === s)).filter(Boolean);
  return `<h2><span class="coat" style="background:${esc(mem[0] ? mem[0].coat_hex : '#999')}"></span>${esc(h.name || h.word + ' House')} <span class="sub">(${esc(h.word)}, ${esc(h.kind)})</span></h2>
<p><b>House rule.</b> ${esc(h.rule)}</p>
${leads.length ? `<p><b>Leading.</b> ${leads.map(e => `<a href="/c/${e.symbol}.html">${esc(e.character)}</a>`).join(', ')}</p>` : ''}
${h.era ? `<p><b>Her time.</b> ${esc(h.era)}</p>` : ''}
${h.history ? `<p>${esc(h.history)}</p>` : ''}
${h.arc ? `<p>${esc(h.arc)}</p>` : ''}
${h.learn ? `<p><b>What you learn.</b> ${esc(h.learn)}</p>` : ''}
<p>${mem.map(e => `<a href="/c/${e.symbol}.html">${esc(e.character || e.name)}</a>`).join(' · ')}</p>`;
}).join('\n');
const teamsBody = (SE.teams || []).map(t => `<tr><td><b>${esc(t.name)}</b> ${esc(t.formula)}</td><td>${t.members.map(s => {
  const e = SE.elements.find(x => x.symbol === s); return e ? `<a href="/c/${s}.html">${esc(e.character)}</a>` : esc(s); }).join(' + ')}</td><td>${esc(t.hook)}</td></tr>`).join('');
fs.writeFileSync('houses.html', page({
  title: 'The ten Houses and the teams — The Super Elements',
  desc: 'The Super Elements are ten Houses, not 118 strangers. Each House has one rule, and the girls team up by building real molecules.',
  canon: '/houses.html',
  body: `<h1>The ten Houses</h1><p class="sub">Super Elements is ten Houses, not 118 strangers. Every House has one rule that holds for every sister.</p>${housesBody}
${teamsBody ? `<h2>The teams</h2><p>When the girls need to work together, they build a molecule.</p><table><tr><th>Team</th><th>Members</th><th>Story</th></tr>${teamsBody}</table>` : ''}`
}));

// ---- sitemap + robots ----
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('built', urls.length, 'urls');
