'use strict';
// Content smoke check (Dec 2026 restored client-approved copy): approved home + about + footer copy present, old copy absent,
// intended structure present, and class/id/src/href unchanged vs a baseline.
// Default baseline: committed fixture scripts/structure-baseline.json (?v= stripped, footer removed from href).
// Opt-in: --base <ref> (or SMOKE_BASE=<ref>) compares against `git show <ref>:<page>` instead (exit 2 if unreadable).
// --write-baseline regenerates the fixture from the working tree and prints what changed; never the default.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const repoRoot = path.resolve(__dirname, '..');
const argi = process.argv.indexOf('--base');
const base = (argi > -1 && process.argv[argi + 1]) || process.env.SMOKE_BASE || '';
const writeBaseline = process.argv.includes('--write-baseline');
const fixturePath = path.join(__dirname, 'structure-baseline.json');
const pages = ['index.html', 'about.html', 'verticals.html', 'approach.html', 'contact.html', 'intellectual-property.html'];

let failures = 0;
function check(name, cond, detail) {
  if (!cond) failures++;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${detail && !cond ? ' - ' + detail : ''}`);
}
const count = (s, sub) => s.split(sub).length - 1;
const grab = (html, attr) => [...html.matchAll(new RegExp(`\\s${attr}="([^"]*)"`, 'g'))].map((m) => m[1]);

const FOOT_RE = /<footer class="foot">[\s\S]*?<\/footer>/;
const footerOf = (h) => (h.match(FOOT_RE) || [""])[0];

const noV = (h) => h.replace(/(\s(?:src|href)="[^"?]*)\?v=[^"]*"/g, (m, a1) => a1 + '"');
const noFoot = (h) => h.replace(FOOT_RE, '');
const ATTRS = ['class', 'id', 'src', 'href'];
const structureOf = (html) => ({
  class: grab(html, 'class'),
  id: grab(html, 'id'),
  src: grab(noV(html), 'src'),
  href: grab(noV(noFoot(html)), 'href'),
});

if (writeBaseline) {
  let prev = {};
  try { prev = JSON.parse(fs.readFileSync(fixturePath, 'utf8')); } catch (e) { /* none yet */ }
  const next = {};
  for (const f of pages) next[f] = structureOf(fs.readFileSync(path.join(repoRoot, f), 'utf8'));
  let changed = 0;
  for (const f of pages) for (const attr of ATTRS) {
    const x = (prev[f] || {})[attr] || [], y = next[f][attr];
    if (x.length !== y.length || x.some((v, i) => v !== y[i])) { changed++; console.log(`CHANGED ${f} ${attr}: ${x.length} -> ${y.length} entries`); }
  }
  const NL = String.fromCharCode(10);
  const body = pages.map((f) => '  ' + JSON.stringify(f) + ': {' + NL + ATTRS.map((a) => '    ' + JSON.stringify(a) + ': ' + JSON.stringify(next[f][a])).join(',' + NL) + NL + '  }');
  const out = '{' + NL + body.join(',' + NL) + NL + '}' + NL;
  fs.writeFileSync(fixturePath, out);
  console.log(`Wrote ${path.relative(repoRoot, fixturePath)} (${changed} page/attribute sets changed)`);
  process.exit(0);
}

const baseline = {};
if (base) {
  for (const f of pages) {
    try {
      baseline[f] = structureOf(execFileSync('git', ['show', `${base}:${f}`], { cwd: repoRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
    } catch (e) {
      console.error(`Cannot read ${f} at base ref "${base}" via git show: ${(e.stderr || e.message).toString().trim()}
If this is a shallow checkout or the ref is wrong, fetch full history or pass another ref with --base <ref> (or SMOKE_BASE=<ref>). Omit --base to compare against the committed fixture scripts/structure-baseline.json.`);
      process.exit(2);
    }
  }
} else {
  try {
    const fx = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
    for (const f of pages) {
      if (!fx[f] || !ATTRS.every((a) => Array.isArray(fx[f][a]))) throw new Error(`fixture missing ${f}`);
      baseline[f] = fx[f];
    }
  } catch (e) {
    console.error(`Cannot load structure fixture ${fixturePath}: ${e.message}
Regenerate it with: node scripts/content-smoke.js --write-baseline (or compare against a git ref with --base <ref>).`);
    process.exit(2);
  }
}

const allMust = [
  'Citadel Corporation is a diversified international business with interests spanning global commodity trading, mining, acquisitions and investments, and real estate.',
];
const footMails = [
  '<a href="mailto:info@citadelcorporation.com">info@citadelcorporation.com</a>',
  '<a href="mailto:partnerships@citadelcorporation.com">partnerships@citadelcorporation.com</a>',
  '<a href="mailto:hr@citadelcorporation.com">hr@citadelcorporation.com</a>',
];
const allMustNot = ['Investor Disclaimer', 'business@citadelcorporation.com', 'A multi-sector business group in global trading'];
const indexMust = [
  '<span class="line"><span>Connecting markets.</span></span><span class="line"><span>Advancing global trade.</span></span>',
  'Citadel Corporation is an international trading company operating across global commodity markets. Built on commercial experience, strategic relationships and a long-term perspective, we connect markets and pursue opportunities across the global trading landscape.',
  'Citadel brings together three distinct businesses across global trading, mining, acquisitions and investments, and real estate. Each operates with a defined commercial focus, guided by a shared approach to identifying opportunities, building strategic partnerships and executing with discipline. Across every sector, our emphasis remains on sound judgement, responsible business practices and long-term commercial value.',
  '<span><b>Global trading</b></span><span><b>Mining</b></span><span><b>Acquisitions &amp; investments</b></span><span><b>Real estate</b></span>',
  '<b>Citadel Ventures</b><span>Acquisitions &amp; investments</span>',
  'Citadel Gold trades physical commodities internationally, connecting producers, suppliers and buyers across global markets. Its interests span gold, metals, minerals and fuel, in both containerised and bulk cargoes.',
  '<li>Precious metals</li><li>Industrial metals &amp; minerals</li><li>Containerised &amp; bulk cargo</li>',
  'Citadel Gold’s mining interests cover the exploration, development and production of metals, minerals and fertilisers, through partnerships and participation in mining projects.',
  '<li>Mining partnerships</li><li>Precious metals &amp; minerals</li><li>Fertilisers</li><li>Exploration &amp; production</li>',
  '<h3 class="display display--s">Acquisitions &amp; investments</h3>',
  'Citadel Ventures acquires and invests in businesses with strong fundamentals and clear growth potential, working actively with management to build long-term value.',
  '<li>Business acquisitions</li><li>Strategic investments</li><li>Growth capital</li><li>Management &amp; board support</li>',
  'Citadel Developments pursues residential, commercial and hospitality opportunities through partnerships and joint ventures, from initial site planning through to completed assets.',
  '<li>Commercial &amp; mixed-use</li><li>Hospitality assets</li><li>Joint-venture partnerships</li>',
  '<h2 class="display" data-split>Let’s build something of lasting value.</h2>',
  'Whether you represent a business, a commodity producer, a strategic partner or an investment opportunity, we welcome conversations built around shared interests and long-term commercial potential.',
  '<span>Contact Citadel</span>',
  '<span class="city">Dubai<span class="hq"><i aria-hidden="true"></i>Head office</span></span><span class="country">United Arab Emirates</span>',
];
const indexMustNot = [
  'Building the future', 'of global enterprise', 'Explore the group', 'Established in Dubai, Citadel Corporation brings',
  'Citadel’s business interests reflect', '<span><b>Citadel Gold</b></span>', '<span><b>Citadel Ventures</b></span>',
  '<span><b>Citadel Developments</b></span>', 'Have a business worth building?', '<span>See our sectors</span>',
  'Residential · Commercial · Mixed-Use · Hospitality', 'Acquisitions and investments</h3>',
  // run (b) shortened copy, reverted Dec 2026 (user: "reduced the content too much")
  'global commodity markets, built on commercial experience and long-term relationships',
  'Citadel Gold, Citadel Ventures and Citadel Developments span',
  'Each has its own focus.',
  'Citadel Gold trades physical commodities internationally: gold',
  'fertilisers through partnerships and project participation',
  'hospitality projects through partnerships',
  'we welcome the conversation.',
];
const aboutMust = [
  'The foundations, principles and vision that have shaped Citadel since its establishment in 2017. The journey behind the group, the philosophy that guides its decisions and the evolution of its business interests.',
  'Founded in Dubai. Built on a foundation of diverse commercial expertise.',
  'Established in Dubai in 2017 by two partners with backgrounds in institutional finance, international trade and asset development, Citadel brought together expertise spanning investment banking, M&amp;A, capital markets, logistics and physical commodity trading. From the outset, the ambition was to build an enduring enterprise with the strength, structure and acumen to create a lasting legacy.',
  'Building with purpose. Growing with discipline.',
  'We believe enduring businesses are built through sound judgment, disciplined execution and responsible ownership. We combine active ownership with a long-term perspective, working alongside capable partners with clear accountability. Growth is measured not solely by scale, but by the quality of what is built and its capacity to endure.',
  'From commercial foundations to a diversified international group.',
  'From its trading and investment foundations, Citadel has grown into a diversified group spanning global trading, mining, acquisitions and investments, and real estate. These activities are pursued through Citadel Gold, Citadel Ventures and Citadel Developments, within a group framework built on commercial capability, institutional discipline and enduring value.',
  'Governance is central to how we build enduring businesses. Disciplined capital allocation, appropriate oversight, transparency and clear accountability shape how we evaluate opportunities and pursue long-term growth.',
  'Material decisions require appropriate scrutiny, defined responsibilities and oversight proportionate to their significance.',
  'Capital is directed according to commercial fundamentals, risk considerations and long-term objectives.',
  'Clear information and consistent reporting underpin effective oversight of performance, risks and developments.',
  'Responsibilities are clearly defined at every level of the group, with decisions and outcomes subject to proper review.',
];
const aboutMustNot = [
  // run (b) shortened copy, reverted Dec 2026
  'How Citadel was founded in Dubai in 2017',
  'Built for the long term.',
  'Citadel began with expertise across',
  'Enduring businesses are built on sound judgement',
  'and real estate, pursued through Citadel Gold',
  'evaluate opportunities and grow.',
  'Material decisions receive scrutiny',
  'Capital is directed by commercial fundamentals',
  'underpin oversight of performance',
  'Responsibilities are defined at every level,',
];


for (const f of pages) {
  const html = fs.readFileSync(path.join(repoRoot, f), 'utf8');
  const old = baseline[f];

  const cur = structureOf(html);
  for (const attr of ATTRS) {
    const a = cur[attr], b = old[attr];
    const same = a.length === b.length && a.every((v, i) => v === b[i]);
    const i = a.findIndex((v, k) => v !== b[k]);
    check(`${f} structure:${attr}`, same, `count ${a.length} vs base ${b.length}, first diff at #${i} "${a[i]}" vs "${b[i]}"`);
  }

  const foot = footerOf(html);
  const mailIdx = footMails.map((m) => foot.indexOf(m));
  check(`${f} structure:footer-mails`, mailIdx.every((v, k) => v > -1 && (k === 0 || v > mailIdx[k - 1])), `footer mailto anchors missing or out of order: ${JSON.stringify(mailIdx)}`);

  let must = allMust;
  let mustNot = allMustNot;
  if (f === 'index.html') { must = must.concat(indexMust); mustNot = mustNot.concat(indexMustNot); }
  if (f === 'about.html') { must = must.concat(aboutMust); mustNot = mustNot.concat(aboutMustNot); }
  const missing = must.filter((s) => !html.includes(s));
  check(`${f} content:required`, missing.length === 0, `${missing.length} missing, e.g. "${(missing[0] || '').slice(0, 70)}"`);
  const present = mustNot.filter((s) => html.includes(s));
  check(`${f} content:forbidden`, present.length === 0, `${present.length} present, e.g. "${(present[0] || '').slice(0, 70)}"`);
  const cookies = count(html, '<a href="#">Cookie Policy</a>');
  check(`${f} content:cookie-links`, cookies >= 2, `found ${cookies}, need >= 2`);

  const foots = count(html, 'class="foot__contact"');
  check(`${f} intent:foot-contact`, foots === 1, `found ${foots}, need exactly 1`);

  if (f === 'about.html') {
    const once = ['id="story"', 'class="sec story-sec"', 'class="sec pillars-sec"'];
    const bad = once.filter((t) => count(html, t) !== 1);
    const gone = ['id="panels"', 'class="panel', 'class="sec wrap team"', 'class="member'].filter((t) => html.includes(t));
    check(`${f} intent:story-pillars`, bad.length === 0 && gone.length === 0, `not exactly once: ${JSON.stringify(bad)}; should be absent: ${JSON.stringify(gone)}`);
    const n1 = count(html, '<article class="chapter'), n2 = count(html, '<figure class="story__pic'), n3 = count(html, '<div class="pillar">');
    check(`${f} structure:about-counts`, n1 === 3 && n2 === 3 && n3 === 4, `chapters=${n1} (3), story pics=${n2} (3), pillars=${n3} (4)`);
  }

  if (f === 'index.html') {
    const hm = count(html, 'class="hero__meta"');
    check(`${f} intent:hero-meta`, hm === 1, `found ${hm}, need exactly 1`);
    const h1 = html.split('<h1 class="hero__title">')[1] || '';
    const lines = count(h1.split('</h1>')[0], '<span class="line">');
    check(`${f} structure:hero-lines`, lines === 2, `found ${lines}, need 2`);
    const ctas = count(html, '<span>Explore our sectors</span>');
    check(`${f} content:explore-cta`, ctas === 2, `found ${ctas}, need exactly 2`);

    const track = (html.split('<div class="marquee__track">')[1] || '').split('</div>')[0];
    const spans = count(track, '<span>');
    const bs = [...track.matchAll(/<b>([^<]*)<\/b>/g)].map((m) => m[1]);
    const allowed = ['Global trading', 'Mining', 'Acquisitions &amp; investments', 'Real estate'];
    check(`${f} content:marquee`, (spans === 4 || spans === 8) && bs.length > 0 && bs.every((t) => allowed.includes(t) && !t.includes('Citadel')),
      `spans=${spans}, labels=${JSON.stringify([...new Set(bs)])}`);
  }
}

console.log(failures ? `SMOKE FAIL (${failures} failures)` : 'SMOKE PASS');
process.exit(failures ? 1 : 0);
