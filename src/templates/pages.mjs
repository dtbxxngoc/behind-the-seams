// Page templates. Every page is built from content/*.json; nothing here should need editing to swap artwork or copy.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const LOGO = readFileSync(join(ROOT, 'assets/identity/logo.svg'), 'utf8').replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
const PIECES = Object.fromEntries(['tee', 'sleeve', 'back', 'front', 'skirt', 'trouser'].map((n) => {
  const s = readFileSync(join(ROOT, `assets/icons/pattern-${n}.svg`), 'utf8');
  return [n, { vb: s.match(/viewBox="([^"]+)"/)[1], d: s.match(/ d="([^"]+)"/)[1] }];
}));

// ---------- text helpers
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// *word* → script accent, [X] → script capital inside display type (the campaign's "T|IP" lettering)
const t = (s = '') => esc(s).replace(/\*([^*]+)\*/g, '<em class="scr">$1</em>').replace(/\[([^\]]+)\]/g, '<span class="cap">$1</span>');
const p = (arr, cls = '') => (arr || []).map((x) => `<p${cls ? ` class="${cls}"` : ''}>${t(x)}</p>`).join('');
const capWord = (w) => `<span class="cap">${esc(w[0])}</span>${esc(w.slice(1))}`;

export function pages(D) {
  const { site, posters, inv, sources, sizes, spreads } = D;
  const P = Object.fromEntries(posters.map((x) => [x.id, x]));
  const chapterName = Object.fromEntries(inv.parts.map((x) => [x.id, x.name]));

  // ---------- image helper: real width/height from the file, lazy by default
  const img = (key, alt = '', { cls = '', eager = false, sizesAttr = '' } = {}) => {
    const s = sizes[key];
    if (!s) { D.missing.push(key); return placeholder(`Missing: ${key}`); }
    return `<img src="assets/${key}.webp" width="${s[0]}" height="${s[1]}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${sizesAttr}>`;
  };
  const spread = (key, alt, o) => { const m = spreads[key] || {}; return img(`book/${key}`, alt || `Book, ${m.pages || ''}${m.state === 'open' ? ', interaction opened' : ''}`, o); };
  const poster = (id, small = true, o) => img(`posters/poster-${id}${small ? '-sm' : ''}`, `Poster ${id}: ${P[id].title}`, o);
  const placeholder = (label, cls = '') => `<div class="ph ${cls}" role="img" aria-label="${esc(label)}"><span>PLACEHOLDER</span><b>${esc(label)}</b></div>`;
  const piece = (name, cls = '', extra = '') => `<svg class="piece ${cls}" viewBox="${PIECES[name].vb}" aria-hidden="true" ${extra}><path d="${PIECES[name].d}"/></svg>`;
  const btn = (l, href, cls = '') => `<a class="btn ${cls}" href="${esc(href)}"><span>${esc(l)}</span><i aria-hidden="true">→</i></a>`;
  const label = (s) => `<span class="lbl">[ ${esc(s)} ]</span>`;
  const evidence = (k) => {
    const e = sources.evidence[k]; if (!e) return '';
    return `<details class="ev${e.status === 'review' ? ' ev--review' : ''}"><summary>${e.status === 'review' ? 'Source: needs review' : 'Evidence'}</summary><dl><dt>Claim</dt><dd>${esc(e.claim)}</dd><dt>Source</dt><dd>${esc(e.source)}</dd>${e.period ? `<dt>Date</dt><dd>${esc(e.period)}</dd>` : ''}<dt>Limit</dt><dd>${esc(e.limit)}</dd></dl></details>`;
  };

  // ---------- layout
  const header = (cur) => `
<a class="skip" href="#main">Skip to content</a>
<header class="hd">
  <a class="hd__logo" href="index.html" aria-label="Behind the Seams, home">${LOGO}</a>
  <nav class="hd__nav" aria-label="Main">${site.nav.slice(1).map((n) => `<a href="${n.href}"${cur === n.href ? ' aria-current="page"' : ''}><sup>${n.n}</sup>${esc(n.label)}</a>`).join('')}</nav>
  <span class="hd__tag" aria-hidden="true">199K</span>
  <a class="hd__lang" href="%%ALT%%" hreflang="%%ALTLANG%%" aria-label="%%ALTLABEL%%"><b>%%CUR%%</b><span>/</span>%%ALTCODE%%</a>
  <button class="hd__menu" aria-expanded="false" aria-controls="menu">Menu</button>
</header>
<div class="menu" id="menu" hidden>
  <nav aria-label="Menu">${site.nav.map((n) => `<a href="${n.href}"${cur === n.href ? ' aria-current="page"' : ''}><sup>${n.n}</sup><span>${esc(n.label)}</span></a>`).join('')}<a href="about.html#sources"><sup>08</sup><span>Sources</span></a><a href="%%ALT%%" hreflang="%%ALTLANG%%"><sup>%%ALTCODE%%</sup><span>%%ALTLABEL%%</span></a></nav>
  <p class="menu__foot">${esc(site.tagline)}</p>
</div>`;

  const footer = () => `
<footer class="ft">
  <div class="ft__top">
    <h2 class="ft__title d">${capWord('The')} seam <em class="scr">does not</em> end here.</h2>
    <div class="ft__copy">${p(site.footer.copy)}<p class="ft__chant d">Keep it.<br>Mend it.<br>Pass it on.</p></div>
  </div>
  <div class="ft__grid">
    <nav aria-label="Footer">${site.nav.map((n) => `<a href="${n.href}">${esc(n.label)}</a>`).join('')}<a href="about.html#sources">Sources</a><a href="about.html#credits">Credits</a><a href="about.html#contact">Contact</a></nav>
    <p class="ft__tags">${site.hashtags.map(esc).join('<br>')}</p>
    <p class="ft__note">Graduation project by Đinh Trần Bảo Ngọc, University of Greenwich (FPT). Images are staged campaign artwork.</p>
  </div>
  <div class="ft__logo">${LOGO}</div>
</footer>`;

  const doc = (file, title, body, { cls = '', desc = site.message } = {}) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} — Behind the Seams</title>
<meta name="claude:search" content="Website for Behind the Seams, a graphic design campaign about the hidden costs of fast fashion. Visitors scroll an editorial fashion site, uncrop photos, flip a price tag into a receipt, browse sixteen posters and the interactive book, and use a cost-per-wear calculator. Black, white, red and turquoise, with hand-cut display type and script lettering.">
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="assets/identity/favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/typography/display-sometimelater.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="https://use.typekit.net/obv5hjk.css">
<link rel="stylesheet" href="css/base.css">
<link rel="stylesheet" href="css/pages.css">
<link rel="stylesheet" href="css/vi.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body class="${cls}">
${header(file)}
<main id="main">${body}</main>
${footer()}
<div class="wipe" aria-hidden="true"><svg viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 5H100"/></svg></div>
<dialog class="lb" aria-label="Enlarged image"><button class="lb__x" aria-label="Close">Close</button><figure><div class="lb__img"></div><figcaption></figcaption></figure></dialog>
<script src="js/main.js" type="module"></script>
</body>
</html>`;


  // ======================================================= THE EVIDENCE (scroll-scrubbed; facts in content/evidence.json)
  const theEvidence = () => {
    const E = D.evidence, C = E.chapters;
    const pg = (f) => `p. ${f.pdf_pages.join(', ')}${f.note_page ? `, note p. ${f.note_page}` : ''}`;
    const fact = (f, k, cls = '', inn = 0.37) => `<div class="evf ${cls}" data-k="${k}" data-in="${inn}"><p class="evf__v">${esc(f.value[0])}</p><p class="evf__l">${esc(f.label[0])}</p><p class="evf__b">${esc(f.body[0])}</p><p class="evf__s"><span>${esc(f.context[0])}</span> · ${pg(f)}</p></div>`;
    const note = (k, txt, inn = 0.55, cls = '') => `<p class="evn ${cls}" data-k="${k}" data-in="${inn}">${esc(txt)}</p>`;
    const head = (c, i) => `<div class="evh" data-k="h" data-in="0"><span class="evh__n">(0${i + 1})</span><span class="evh__c d">${esc(c.chapter)}</span><h3 class="evh__t">${esc(c.title[0])}</h3></div>`;
    const extra = [
      note('x1', 'Over 100 billion garments were made each year', 0.55) + note('cap', 'One in five garments went unsold.', 0.37, 'evn--cap'),
      note('az', 'Zara · 2001', 0.37) + note('at', 'Traditional · about 6 months', 0.37) + note('aw', 'weeks', 0.37, 'evn--axis'),
      note('x1', '150 g of chemicals for the same pair', 0.55, 'evn--fact'),
      note('q', 'Which price wins?', 0.12, 'evn--q') + note('grid', 'Each dot is one percentage point, not one person.', 0.34, 'evn--axis'),
      note('s87', '87% landfilled or burned', 0.37) + note('s1', '1% recycled', 0.37) + note('s12', '12% not specified in this account', 0.37),
      note('x25', '25% cut and remade', 0.55, 'evn--fact') + `<p class="evn evn--end" data-k="end" data-in="0.69"><span>What will you wear again?</span> <a class="btn btn--red btn--sm" href="rewear.html"><span>RE:WEAR</span><i aria-hidden="true">→</i></a></p>`,
    ];
    const prov = C.map((c, i) => `<span class="evp__s" data-c="${i}"><span>Dana Thomas, Fashionopolis (Penguin Press, 2019)</span> · ${[...new Set(c.facts.flatMap((f) => f.pdf_pages))].sort((a, b) => a - b).map((n) => `p. ${n}`).join(', ')} · <span>historical figures</span></span>`).join('');
    const stage = `
  <div class="evs" data-module="evidence" aria-hidden="true">
    <div class="evs__stage">
      <div class="evs__top"><span class="lbl">[ The Evidence ]</span><ol class="evs__idx">${C.map((c, i) => `<li data-c="${i}"><b>0${i + 1}</b> ${esc(c.chapter)}</li>`).join('')}</ol></div>
      <svg class="evs__svg" xmlns="http://www.w3.org/2000/svg"></svg>
      ${C.map((c, i) => `<div class="evc" data-c="${i}">${head(c, i)}${c.facts.map((f, k) => fact(f, `f${k}`, k ? '' : 'evf--main', k ? 0.55 : 0.37)).join('')}${extra[i]}</div>`).join('')}
      <div class="evs__prov lbl">${prov}</div>
    </div>
  </div>`;
    const gridSvg = `<svg class="evl__grid" viewBox="0 0 100 100" aria-hidden="true">${Array.from({ length: 100 }, (_, k) => `<circle cx="${5 + (k % 10) * 10}" cy="${5 + Math.floor(k / 10) * 10}" r="3.6" class="${k < 67 ? 'on' : ''}"/>`).join('')}</svg>`;
    const stripSvg = `<svg class="evl__strip" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="evl-hatch" width="1.6" height="8" patternUnits="userSpaceOnUse"><path d="M0 8L1.6 0" stroke="#101010" stroke-width=".25"/></pattern></defs><rect width="87" height="8" fill="#101010"/><rect x="87" width="1" height="8" fill="#b01f24"/><rect x="88" width="12" height="8" fill="url(#evl-hatch)"/></svg>`;
    const list = `
  <div class="evl" id="ev-list">
    <h3 class="evl__h d">All figures <em class="scr">and sources.</em></h3>
    <p class="evl__note">${esc(E.book)}. File-page numbers refer to the 342-page edition used for this project. Historical estimates, not current data.</p>
    <ol class="evl__c">${C.map((c, i) => `
      <li class="evl__ch">
        <figure class="evl__img">${img(`evidence/art-${['01', '04', '05', '08', '16', '17'][i]}`, `${c.chapter}: campaign image`, { eager: false })}</figure>
        <div class="evl__t">
          <p class="evl__n"><span>(0${i + 1})</span> <span class="d">${esc(c.chapter)}</span></p>
          <h4 class="evl__title">${esc(c.title[0])}</h4>
          ${i === 3 ? `<div class="evl__fig">${gridSvg}<p class="evn">Each dot is one percentage point, not one person.</p></div>` : ''}
          ${i === 4 ? `<div class="evl__fig">${stripSvg}<p class="evn"><span>87% landfilled or burned</span> · <span>1% recycled</span> · <span>12% not specified in this account</span></p></div>` : ''}
          <dl>${c.facts.map((f) => `<div class="evl__f"><dt>${esc(f.value[0])}</dt><dd><b>${esc(f.label[0])}</b> <span>${esc(f.body[0])}</span> <span class="evl__s"><span>${esc(f.context[0])}</span> · ${pg(f)} · <span>${esc(f.source)}</span></span></dd></div>`).join('')}</dl>
        </div>
      </li>`).join('')}
    </ol>
  </div>`;
    return `
<section class="evd" id="evidence" aria-labelledby="ev-h">
  <div class="evd__intro">
    <p class="lbl">[ The Evidence ]</p>
    <h2 class="d evd__h" id="ev-h">Pull the <em class="scr">thread.</em></h2>
    <p>Eighteen figures from Dana Thomas’s <i>Fashionopolis</i>, in six chapters. Scroll down to sew them together, scroll up to unpick them.</p>
    <p><a class="evd__skip lbl" href="#ev-list">Skip the animation · read all figures ↓</a></p>
  </div>
  ${stage}
  ${list}
</section>`;
  };

  // ======================================================= shared modules
  const receipt = (id = 'receipt') => `
<div class="rc" data-module="receipt" id="${id}">
  <div class="rc__tag">
    <button class="rc__card" aria-expanded="false" aria-controls="${id}-paper">
      <span class="rc__hole" aria-hidden="true"></span>
      <span class="rc__brand">${LOGO}</span>
      <span class="rc__item d">Shirt</span>
      <span class="rc__price d">199K</span>
      <span class="rc__hint">Turn the tag</span>
    </button>
  </div>
  <div class="rc__paper" id="${id}-paper" aria-live="polite">
    <p class="rc__head"><span>Hidden receipt</span><span>No. 000199</span></p>
    <div class="rc__bar" aria-hidden="true"></div>
    <table>
      <thead><tr><th>Item</th><th>Cost</th></tr></thead>
      <tbody>
        <tr><td>Retail price</td><td>199,000 VND</td></tr>
        <tr><td>Cotton and materials</td><td class="u">Undisclosed</td></tr>
        <tr><td>Water</td><td class="u">Unknown</td></tr>
        <tr><td>Dye and chemicals</td><td class="u">Undisclosed</td></tr>
        <tr><td>Labour: hours and wages</td><td class="u">Undisclosed</td></tr>
        <tr><td>Shipping</td><td class="u">Unknown</td></tr>
        <tr><td>End of life</td><td class="u">Unknown</td></tr>
      </tbody>
    </table>
    <p class="rc__total"><span>Paid at till</span><span>199,000 VND</span></p>
    <p class="rc__total rc__total--r"><span>Total cost</span><span>Not on this receipt</span></p>
    <p class="rc__end d">The price <em class="scr">is not</em> the cost.</p>
    <p class="rc__note">199,000 VND is an illustrative retail price. This receipt does not invent a total for the costs it cannot see.</p>
  </div>
</div>`;

  const frame = (key = site.home.frame.img) => `
<div class="fr" data-module="frame" style="--r:0">
  <div class="fr__view">
    ${img(key, 'Poster 02, Tip of the Haul: a model posing on a mountain of discarded clothes', { cls: 'fr__img' })}
    <span class="fr__crop" aria-hidden="true"></span>
    <p class="fr__msg d" aria-live="polite"><span>${esc(site.home.frame.closing[0])}</span><span><em class="scr">${esc(site.home.frame.closing[1])}</em></span></p>
    <button class="fr__handle" role="slider" aria-label="Uncrop the photograph" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="Cropped"><span>Drag to uncrop</span></button>
  </div>
  <p class="fr__alt"><button class="link" data-uncrop>Show the whole picture</button></p>
</div>`;

  const trace = () => `
<div class="tr" data-module="trace">
  <div class="tr__head"><h3 class="d">Follow <em class="scr">the red</em> thread.</h3><p>${label('Educational model, not the verified supply chain of one product')}</p></div>
  <div class="tr__rail" aria-hidden="true"><svg preserveAspectRatio="none" viewBox="0 0 100 4"><path class="tr__line" d="M0 2H100"/></svg></div>
  <ol class="tr__track" tabindex="0" aria-label="Eight stages of a garment, scroll sideways">
    ${inv.trace.map((s, i) => `<li class="tr__st"><span class="tr__n">${s.n}</span><h4 class="d">${esc(s.name)}</h4>
      <div class="tr__pic">${s.img ? img(s.img, `${s.name}: campaign photograph`) : s.piece ? `<div class="tr__piece">${piece(s.piece)}${piece('sleeve', 'b')}${piece('back', 'c')}</div>` : placeholder(s.placeholder)}</div>
      <p>${esc(s.text)}</p>${i < inv.trace.length - 1 ? `<p class="tr__next">→ ${esc(s.next)}</p>` : `<p class="tr__next tr__next--end">${esc(s.next)}</p>`}</li>`).join('')}
  </ol>
  <div class="tr__nav"><button data-step="-1" aria-label="Previous stage">←</button><span class="tr__count">01 / 08</span><button data-step="1" aria-label="Next stage">→</button></div>
  <p class="tr__note">The country printed on a label cannot necessarily explain the entire journey.</p>
</div>`;

  const speed = () => `
<div class="sp" data-module="speed">
  <p class="sp__lbl">${label('Historical comparison, 2001')}</p>
  ${[['Conventional production', 26, 'About six months', 'a'], ['Zara, 2001', 5.5, 'About five to six weeks', 'b']].map(([n, w, s, c]) => `
  <div class="sp__row sp__row--${c}" style="--w:${w}">
    <p class="sp__name">${esc(n)}</p>
    <div class="sp__tape" role="img" aria-label="${esc(n)}: ${esc(s)}"><div class="sp__fill"><span class="sp__ticks"></span><span class="sp__end d">${esc(s)}</span></div></div>
  </div>`).join('')}
  <div class="sp__scale" aria-hidden="true">${[0, 4, 8, 12, 16, 20, 24].map((x) => `<span style="--x:${x}">${x}</span>`).join('')}<span class="sp__u">weeks</span></div>
  <button class="link sp__again">Measure again</button>
  <p class="sp__note">A historical example. It does not mean every product today follows this timescale.</p>
</div>`;

  const loop = () => `
<div class="lp" data-module="loop">
  <div class="lp__ring">
    <svg viewBox="0 0 200 200" aria-hidden="true"><circle class="lp__track" cx="100" cy="100" r="80"/><circle class="lp__run" cx="100" cy="100" r="80"/></svg>
    ${inv.loop.map((s, i) => `<button class="lp__node" style="--i:${i}" aria-pressed="${i === 0}"><b class="d">${esc(s.name)}</b></button>`).join('')}
    <div class="lp__mid" aria-live="polite"><p class="lp__text">${esc(inv.loop[0].text)}</p></div>
  </div>
  <div class="lp__side">
    <p class="lp__q d">What would happen <em class="scr">if you interrupted</em> the loop?</p>
    <button class="btn btn--red lp__break"><span>Interrupt the loop</span><i aria-hidden="true">×</i></button>
    <p class="lp__after" hidden>The loop stops where you pause. ${btn('Ask again in two days', '#fortyeight', 'btn--line')}</p>
    <p class="lp__note">An illustrative behavioural model, not a diagnosis.</p>
  </div>
</div>`;

  const fortyeight = () => `
<div class="fe" data-module="fortyeight" id="fortyeight">
  <div class="fe__clock"><p class="lbl">[ Saved, not bought ]</p><p class="fe__time d">48:00</p><p class="fe__date">Ask again on <b class="fe__when">—</b></p></div>
  <ol class="fe__qs">
    ${inv.fortyeight.questions.map((q, i) => `<li class="fe__q" ${i ? 'hidden' : ''}><span class="fe__n">${String(i + 1).padStart(2, '0')} / 05</span><p class="fe__text d">${esc(q)}</p>
      <div class="fe__ans" role="group" aria-label="Your answer"><button>Yes</button><button>Not sure</button><button>No</button></div><button class="link fe__skip">Think about it, then continue</button></li>`).join('')}
    <li class="fe__done" hidden><p class="d">${esc(inv.fortyeight.closing[0])}</p><p>${esc(inv.fortyeight.closing[1])}</p><p class="fe__small">Nothing you choose here is scored, sent or saved.</p><button class="link fe__again">Start again</button></li>
  </ol>
  <div class="fe__card">${placeholder('Downloadable reminder card, waiting for approval', 'ph--sm')}</div>
</div>`;

  const posterStrip = (ids, ttl = 'Related posters') => `
<div class="ps"><p class="ps__t">${label(ttl)}</p><ul>${ids.map((id) => `<li><a href="campaign.html#poster-${id}" aria-label="Poster ${id}: ${esc(P[id].title)}">${poster(id)}<span>${id} ${esc(P[id].title)}</span></a></li>`).join('')}</ul></div>`;

  // ======================================================= HOME
  const H = site.home;
  const home = doc('index.html', 'The price is not the cost', `
<section class="hero" data-module="hero" aria-label="Introduction">
  <div class="hero__bg" aria-hidden="true"></div>
  <div class="hero__looks" aria-roledescription="carousel" aria-label="Campaign looks">
    ${H.hero.looks.map((l, i) => `<figure class="hero__look" data-i="${i}" aria-roledescription="slide" aria-label="Look ${i + 1} of ${H.hero.looks.length}">${img(l.img, `Campaign look ${i + 1}: ${l.tags[1]}`, { eager: i < 3 })}<figcaption><span class="lbl">[ ${esc(l.tags[0])} ]</span><span class="hero__price d">199K</span><span class="hero__desc">${esc(l.tags[1])}</span></figcaption></figure>`).join('')}
    <figure class="hero__back" aria-hidden="true">${img(H.hero.back, '', { eager: false })}</figure>
  </div>
  <div class="hero__text">
    <p class="lbl hero__kick">[ Collection 01 — The other side of fashion ]</p>
    <h1 class="hero__h d"><span class="hero__l1">${capWord('The')} price</span><span class="hero__l2"><em class="scr">is not the</em></span><span class="hero__l3">${capWord('Cost')}.</span></h1>
    <div class="hero__copy">${p(H.hero.copy)}</div>
    <div class="hero__ctas"><a class="btn btn--red" href="#opening" data-reveal-back><span>${esc(H.hero.cta.label)}</span><i aria-hidden="true">↓</i></a>${btn(H.hero.cta2.label, H.hero.cta2.href, 'btn--line')}</div>
  </div>
  <div class="hero__ctrl"><button data-go="-1" aria-label="Previous look">←</button><span class="hero__count">01 / 0${H.hero.looks.length}</span><button data-go="1" aria-label="Next look">→</button><button class="hero__pause" aria-label="Pause looks" aria-pressed="false">Pause</button></div>
  <p class="hero__side lbl" aria-hidden="true">[ The other side of fashion ]</p>
</section>

<section class="guide" aria-labelledby="guide-h">
  <div class="guide__t">
    <p class="lbl">[ ${esc(H.guide.kicker)} ]</p>
    <h2 class="d guide__h" id="guide-h"><span>${esc(H.guide.title[0])}</span> <em class="scr">${esc(H.guide.title[1])}</em></h2>
    <p class="big">${esc(H.guide.intro)}</p>
  </div>
  <ol class="guide__steps">${H.guide.steps.map((g) => `<li><a href="${g.href}"><span class="guide__n d">${g.n}</span><span class="guide__s d">${esc(g.t)}</span><span class="guide__d">${esc(g.d)}</span><span class="guide__go lbl">${esc(g.cta)} →</span></a></li>`).join('')}</ol>
  <p class="guide__hint lbl">${esc(H.guide.hint)}</p>
</section>

<section class="opening" id="opening">
  <div class="opening__t">
    <h2 class="d opening__h"><span>${esc(H.opening.title[0])}</span><em class="scr">${esc(H.opening.title[1])}</em></h2>
    <div class="opening__b">${p(H.opening.body)}<p class="note">${esc(H.opening.note)}</p></div>
  </div>
  ${receipt('receipt-home')}
</section>

<section class="frame" id="outside-the-frame">
  <div class="frame__t">
    <p class="lbl">[ Experience 01 ]</p>
    <h2 class="d frame__h">What was <em class="scr">left out</em> of the frame?</h2>
    <div class="frame__b">${p(H.frame.body)}</div>
    <p class="frame__st d">${capWord('The')} innocence <em class="scr">illusion.</em></p>
  </div>
  ${frame()}
</section>

<section class="intro">
  <h2 class="intro__h d"><span>Fashion</span> <span class="intro__pic">${img('photography/photo-8722', 'Campaign photograph: model in a black knit')}</span> <span>has <em class="scr">another</em></span> <span class="intro__pic intro__pic--b">${img('photography/photo-8830', 'Campaign photograph: hands at a sewing machine')}</span> <span>side.</span></h2>
  <div class="intro__b">${p(H.intro.body)}<p class="intro__k d">${esc(H.intro.kicker[0])}<br><em class="scr">${esc(H.intro.kicker[1])}</em></p>${btn(H.intro.cta.label, H.intro.cta.href, 'btn--red')}</div>
</section>

<section class="closer" aria-labelledby="closer-h">
  <h2 class="closer__h d" id="closer-h"><span>Look</span><span>closer.</span></h2>
  <ul class="closer__fan">${posters.filter((x) => x.featured).map((x, i) => `<li style="--i:${i};--d:${Math.abs(i - 2.5)}"><a href="campaign.html#poster-${x.id}">${poster(x.id)}<span class="closer__cap"><b>${x.id}</b> ${esc(x.title)}<em>${esc(x.question)}</em></span></a></li>`).join('')}</ul>
  <p class="closer__cta">${btn('All sixteen posters', 'campaign.html', 'btn--line')}</p>
</section>

<section class="arch" data-module="archive" aria-labelledby="arch-h">
  <div class="arch__t">
    <p class="lbl">[ The book — final layout, 100 pages ]</p>
    <h2 class="d arch__h" id="arch-h">A garment, <em class="scr">taken apart.</em></h2>
    <p>${esc(H.book.body)}</p>
    ${btn(H.book.cta.label, H.book.cta.href, 'btn--tq')}
  </div>
  <div class="arch__pile">
    ${H.book.stack.map((k, i) => `<button class="arch__item" style="--i:${i}" data-i="${i}" aria-label="Bring spread ${i + 1} to the front">${spread(k)}</button>`).join('')}
    <div class="arch__card" aria-live="polite"><p class="arch__n lbl">[ 01 / 0${H.book.stack.length} ]</p><p class="arch__name d">Cover</p><p class="arch__info">Click a spread to bring it forward.</p><button class="btn btn--sm arch__open">Enlarge</button></div>
  </div>
</section>

<section class="act">
  <h2 class="act__h d">${H.action.title.map((x, i) => `<span>${i === 1 ? `<em class="scr">${esc(x)}</em>` : esc(x)}</span>`).join('<svg class="act__st" viewBox="0 0 200 20" aria-hidden="true"><path d="M0 10H200"/></svg>')}</h2>
  <div class="act__b">${p(H.action.body)}${btn(H.action.cta.label, H.action.cta.href, 'btn--white')}</div>
</section>`, { cls: 'pg-home' });

  // ======================================================= INVESTIGATION
  const story = (s, part) => {
    const mod = { frame: frame(), receipt: receipt(`receipt-${part.id}`), trace: trace(), speed: speed(), loop: loop(), fortyeight: fortyeight() }[s.module] || '';
    return `
<article class="st${s.module ? ' st--mod' : ''}" id="${part.id}-${s.n}">
  <header class="st__hd"><span class="st__n">${part.n}.${s.n}</span><h3 class="st__t">${esc(s.title)}</h3></header>
  ${s.head ? `<p class="st__head d">${t(s.head)}</p>` : ''}
  <div class="st__body">
    <p class="st__lead">${t(s.lead)}</p>
    ${s.body && s.body.length ? `<div class="st__more">${p(s.body)}</div>` : ''}
    ${s.questions ? `<ul class="st__qs">${s.questions.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>` : ''}
    ${s.ladder ? `<ol class="st__ladder">${s.ladder.map((x, i) => `<li style="--i:${i}" class="d">${esc(x)}</li>`).join('')}</ol>` : ''}
    ${s.stat ? `<p class="st__stat"><b class="d">${esc(s.stat.value)}</b><span class="scr">${esc(s.stat.unit)}</span><small>${esc(s.stat.label)}</small></p>` : ''}
    ${s.silent ? `<p class="st__silent">${esc(s.silent)}<small>Rana Plaza, Savar, Bangladesh. Shown with type only. Campaign photographs are not used as evidence.</small></p>` : ''}
    ${s.materials ? `<ul class="st__mat">${s.materials.map((m) => `<li><h4>${esc(m.name)}</h4><p><b>+</b> ${esc(m.plus)}</p><p><b>−</b> ${esc(m.minus)}</p></li>`).join('')}</ul>` : ''}
    ${s.ask ? `<p class="st__ask d">${esc(s.ask)}</p>` : ''}
    ${s.link ? btn(s.link.label, s.link.href, 'btn--line') : ''}
    ${s.evidence ? evidence(s.evidence) : ''}
  </div>
  ${mod ? `<div class="st__mod">${mod}</div>` : ''}
</article>`;
  };
  const invPage = doc('investigation.html', 'The investigation', `
<section class="ivh">
  <h1 class="ivh__h d"><span>${capWord('Follow')}</span><em class="scr">the seam.</em></h1>
  <div class="ivh__b"><p class="big">${esc(inv.intro.copy)}</p><p>${esc(inv.intro.more)}</p></div>
  <ol class="ivh__pieces" aria-label="Six parts">
    ${inv.parts.map((x, i) => `<li class="ivh__p ivh__p--${i}"><a href="#${x.id}">${piece(x.piece)}<span class="ivh__pn">[${i + 1}]</span><span class="ivh__pt d">${esc(x.name)}</span><span class="ivh__ps">${esc(x.subtitle)}</span></a></li>`).join('')}
  </ol>
</section>
${theEvidence()}
${inv.parts.map((x, i) => `
<section class="part part--${x.id}" id="${x.id}" aria-labelledby="${x.id}-h">
  <header class="part__hd">
    <p class="part__n d">${x.n}</p>
    <h2 class="part__h d" id="${x.id}-h"><span>The</span> <em class="scr">${esc(x.script)}</em></h2>
    <p class="part__sub">${esc(x.subtitle)}</p>
    <div class="part__intro">${p(x.intro)}</div>
    <figure class="part__op"><button class="zoom" data-zoom="assets/book/${x.opener}.webp" aria-label="Enlarge the book's chapter opener">${spread(x.opener, `Book chapter opener: ${x.name}`)}</button><figcaption>${label('Chapter opener in the book')}</figcaption></figure>
  </header>
  ${x.stories.map((s) => story(s, x)).join('')}
  ${posterStrip(x.posters)}
  ${x.cta ? `<p class="part__cta">${btn(x.cta.label, x.cta.href, 'btn--red')}</p>` : ''}
</section>`).join('')}`, { cls: 'pg-inv' });

  // ======================================================= CAMPAIGN
  const C = site.campaign;
  const camp = doc('campaign.html', 'The campaign', `
<section class="cph">
  <h1 class="cph__h d"><span>${capWord('Sixteen')} images.</span><em class="scr">More than sixteen questions.</em></h1>
  <div class="cph__b">${p(C.body)}</div>
</section>
<section class="gal" data-module="gallery" aria-label="Poster collection">
  <div class="gal__filters" role="group" aria-label="Filter by chapter"><button aria-pressed="true" data-f="all">All 16</button>${inv.parts.map((x) => `<button aria-pressed="false" data-f="${x.id}">${esc(x.name)}</button>`).join('')}</div>
  <ol class="gal__grid">
    ${posters.map((x) => `<li class="gal__it" id="poster-${x.id}" data-ch="${x.chapter.join(' ')}"><a href="#poster-${x.id}" data-open="${x.id}">${poster(x.id)}</a><div class="gal__meta"><span class="gal__no">P.${x.id}</span><h2 class="gal__t">${esc(x.title)}</h2><span class="gal__th">${esc(x.theme)}</span><span class="gal__ch">${x.chapter.map((c) => `[${esc(chapterName[c])}]`).join(' ')}</span></div></li>`).join('')}
  </ol>
</section>
<dialog class="pv" aria-labelledby="pv-t">
  <div class="pv__in">
    <div class="pv__art"><img alt="" width="1200" height="1800"></div>
    <div class="pv__info">
      <p class="pv__no lbl"></p>
      <h2 class="pv__t d" id="pv-t"></h2>
      <dl class="pv__dl"><dt>Theme</dt><dd class="pv__th"></dd><dt>Visual subject</dt><dd class="pv__su"></dd></dl>
      <p class="pv__copy"></p>
      <p class="pv__q d"></p>
      <p class="pv__ch"></p>
      <div class="pv__rel"><p class="lbl">[ Related posters ]</p><ul></ul></div>
      <div class="pv__nav"><button class="pv__prev" aria-label="Previous poster">← Prev</button><button class="pv__copylink link">Copy link</button><button class="pv__next" aria-label="Next poster">Next →</button></div>
    </div>
    <button class="pv__x" aria-label="Close">Close</button>
  </div>
</dialog>
<section class="soc" data-module="social" aria-labelledby="soc-h">
  <h2 class="soc__h d" id="soc-h">${capWord('The')} conversation <em class="scr">continues.</em></h2>
  <p class="soc__note">${esc(C.social.intro)}</p>
  <div class="soc__stage"><div class="soc__ring">${C.social.posts.map((x, i) => `<div class="soc__card" style="--i:${i}"><div class="soc__top"><span class="soc__av" aria-hidden="true"></span>behindtheseams</div><button class="soc__art soc__art--img zoom" data-zoom="assets/social/${x.cover}.webp">${img(`social/${x.cover}-sm`, `Post ${x.n}: ${x.title}`)}</button><div class="soc__bot"><span class="lbl">${esc(x.n)} · ${esc(x.phase)}</span></div></div>`).join('')}</div></div>
  <div class="soc__ctrl"><button data-r="-1" aria-label="Previous post">←</button><button data-r="1" aria-label="Next post">→</button></div>
</section>
<section class="socp" aria-labelledby="socp-h">
  <h2 class="lbl" id="socp-h">[ All nine posts ]</h2>
  <ol class="socp__list">${C.social.posts.map((x) => `<li class="socp__it"><div class="socp__meta"><span class="socp__n d">${esc(x.n)}</span><span class="lbl">${esc(x.phase)}</span><h3 class="socp__t d">${esc(x.title)}</h3><p class="socp__f">${esc(x.format)}</p><p class="socp__c">${esc(x.cta)}</p></div><div class="socp__strip">${x.slides.map((k, j) => `<button class="zoom socp__sl${x.n === '06' ? ' socp__sl--v' : ''}" data-zoom="assets/social/${k}.webp">${img(`social/${k}-sm`, `Post ${x.n}, slide ${j + 1}`)}</button>`).join('')}</div></li>`).join('')}</ol>
  <h2 class="lbl socp__sh">[ Stories ]</h2>
  <div class="socp__strip socp__strip--st">${C.social.stories.map((k, j) => `<button class="zoom socp__sl socp__sl--v" data-zoom="assets/social/${k}.webp">${img(`social/${k}-sm`, `Story ${j + 1}`)}</button>`).join('')}</div>
  <p class="note">${esc(C.social.note)}</p>
</section>`, { cls: 'pg-camp' });

  // ======================================================= BOOK
  const B = site.book;
  const bookPage = doc('book.html', 'The book', `
<section class="bkh">
  <div class="bkh__t">
    <p class="lbl">[ Experimental interactive editorial book ]</p>
    <h1 class="bkh__h d"><span>A garment,</span><em class="scr">taken apart.</em></h1>
    <p class="bkh__2 d">${esc(B.second[0])}<br><em class="scr">${esc(B.second[1])}</em></p>
  </div>
  <figure class="bkh__cover"><button class="zoom" data-zoom="assets/book/${B.cover}.webp" aria-label="Enlarge the cover">${spread(B.cover, 'Back and front cover of the book, layout render', { eager: true })}</button><figcaption>${label(B.draft)}</figcaption></figure>
  <div class="bkh__b">${p(B.intro)}${btn('Explore selected spreads', '#spreads', 'btn--red')}</div>
</section>
<section class="chs" data-module="chapters" aria-labelledby="chs-h">
  <h2 class="lbl" id="chs-h">[ Six-part structure ]</h2>
  <ol class="chs__list">${B.chapters.map((c) => `<li><button class="chs__row" data-zoom="assets/book/${c.spread}.webp" data-img="assets/book/${c.spread}.webp"><span class="chs__n">${c.n}</span><span class="chs__name d">${esc(c.name)}</span><span class="chs__sub">${esc(c.sub)}</span><span class="chs__th">${spread(c.spread, `${c.name}: chapter opener`)}</span></button></li>`).join('')}</ol>
  <div class="chs__float" aria-hidden="true"><img alt=""></div>
</section>
<section class="ft10" aria-labelledby="ft10-h">
  <h2 class="ft10__h d" id="ft10-h">Read it <em class="scr">with your hands.</em></h2>
  <p class="ft10__b">Ten mechanisms. Switch each one between closed and open to see what the page hides.</p>
  <ol class="ft10__list">${B.features.map((f, i) => `
    <li class="mech" data-module="mech">
      <div class="mech__t"><span class="mech__n">${String(i + 1).padStart(2, '0')}</span><h3 class="mech__v d">${esc(f.verb)}</h3><p>${esc(f.text)}</p><p class="mech__pg">Pages ${esc(f.pages)}</p>
        <div class="mech__sw" role="group" aria-label="${esc(f.verb)}: page state"><button aria-pressed="true" data-s="closed">Closed</button><button aria-pressed="false" data-s="open">Open</button></div></div>
      <figure class="mech__pic"><div class="mech__a">${spread(f.closed, `${f.verb}: pages ${f.pages}, closed`)}</div><div class="mech__b">${spread(f.open, `${f.verb}: pages ${f.pages}, opened`)}</div></figure>
    </li>`).join('')}</ol>
</section>
<section class="arch arch--full" data-module="archive" id="spreads" aria-labelledby="sp-h">
  <div class="arch__t"><p class="lbl">[ Selected spreads ]</p><h2 class="d arch__h" id="sp-h">The <em class="scr">evidence</em> pile.</h2><p>Twelve spreads from the book. Pick one up to look closer.</p><p class="note">${esc(B.draft)}</p></div>
  <div class="arch__pile">${B.archive.map((k, i) => `<button class="arch__item" style="--i:${i}" data-i="${i}" aria-label="Bring spread ${i + 1} to the front">${spread(k)}</button>`).join('')}
    <div class="arch__card" aria-live="polite"><p class="arch__n lbl">[ 01 / ${B.archive.length} ]</p><p class="arch__name d">Spread</p><p class="arch__info">Click a spread to bring it forward.</p><button class="btn btn--sm arch__open">Enlarge</button></div></div>
</section>
<section class="phys">
  <h2 class="d">${capWord('The')} object.</h2>
  <div class="phys__grid">${placeholder('Photograph: the garment-inspired enclosure')}${placeholder('Photograph: opening the package')}${placeholder('Photograph: exposed red stitching')}${placeholder('Photograph: paper and fabric materials')}</div>
  <p class="note">${esc(B.physical)}</p>
</section>`, { cls: 'pg-book' });

  // ======================================================= RESISTANCE
  const R = site.resistance;
  const stitchSvg = (i) => [
    '<path d="M5 30H35M50 30H80M95 30H125M140 30H170"/>',
    '<path d="M5 30H40M30 30H70M60 30H100M90 30H130M120 30H165"/><path class="s2" d="M40 30q-5 10-10 0M70 30q-5 10-10 0M100 30q-5 10-10 0M130 30q-5 10-10 0"/>',
    '<path d="M0 14H175M0 46H175" class="s2"/><path d="M10 14L30 46M40 14L60 46M70 14L90 46M100 14L120 46M130 14L150 46"/>',
    '<path d="M10 14L40 46M40 14L10 46M55 14L85 46M85 14L55 46M100 14L130 46M130 14L100 46M145 14L175 46M175 14L145 46"/>',
    '<circle class="s2" cx="88" cy="30" r="24"/><path d="M78 20L98 40M98 20L78 40"/><circle cx="78" cy="20" r="2.4"/><circle cx="98" cy="20" r="2.4"/><circle cx="78" cy="40" r="2.4"/><circle cx="98" cy="40" r="2.4"/>'][i];
  const resPage = doc('resistance.html', 'The resistance', `
<section class="rsh">
  <h1 class="rsh__h d"><span>${capWord('The')} next move</span><em class="scr">is yours.</em></h1>
  <p class="rsh__st d">${R.statement.map(esc).join('<svg class="rsh__x" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 8L32 32M32 8L8 32"/></svg>')}</p>
  <div class="rsh__b">${p(R.body)}</div>
</section>
<section class="acts">
  <ol>${R.actions.map((a, i) => `<li class="acts__it acts__it--${i}">${piece(['tee', 'sleeve', 'front', 'trouser'][i], 'acts__piece')}<div class="acts__in"><span class="lbl">[${a.n}] ${esc(a.tag)}</span><h2 class="d">${t(a.title)}</h2>${p(a.body)}${a.link ? btn(a.link.label, a.link.href, 'btn--line') : ''}</div></li>`).join('')}</ol>
</section>
<section class="cpw" id="cost-per-wear" data-module="cpw" aria-labelledby="cpw-h">
  <div class="cpw__t">
    <p class="lbl">[ Tool — Cost per wear ]</p>
    <h2 class="d cpw__h" id="cpw-h">The same shirt. <em class="scr">A different value.</em></h2>
    <form class="cpw__f" novalidate>
      <label>Purchase price (VND)<input name="price" type="number" inputmode="numeric" min="0" step="1000" value="199000"></label>
      <label>Number of wears<input name="wears" type="number" inputmode="numeric" min="1" step="1" value="5"></label>
      <input class="cpw__range" name="wr" type="range" min="1" max="200" value="5" aria-label="Number of wears, slider">
      <p class="cpw__err" role="alert" hidden></p>
      <div class="cpw__pre" role="group" aria-label="Examples"><button type="button" data-w="5">Worn 5 times</button><button type="button" data-w="50">Worn 50 times</button></div>
    </form>
  </div>
  <div class="cpw__wheel">
    <svg class="cpw__disc" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96"/>${Array.from({ length: 50 }, (_, i) => `<line x1="100" y1="8" x2="100" y2="${i % 5 ? 16 : 24}" transform="rotate(${i * 7.2} 100 100)"/>`).join('')}<circle class="cpw__hub" cx="100" cy="100" r="8"/></svg>
    <span class="cpw__ptr" aria-hidden="true"></span>
    <output class="cpw__out" aria-live="polite"><b class="d">39,800</b><span>VND per wear</span></output>
  </div>
  <p class="cpw__note">This tool measures purchase cost per wear only. It does not calculate environmental impact, labour conditions or the total lifetime cost of a garment.</p>
</section>
<section class="ex" id="examine" data-module="examine" aria-labelledby="ex-h">
  <div class="ex__t"><p class="lbl">[ Experience 07 ]</p><h2 class="d ex__h" id="ex-h">Subject: <em class="scr">the shirt you are wearing.</em></h2><p>Five places to look. Tap a point, then check your own garment.</p></div>
  <div class="ex__fig">${piece('tee', 'ex__tee')}${R.examine.map((e, i) => `<button class="ex__pt" style="--x:${e.x};--y:${e.y}" aria-pressed="${i === 0}" data-i="${i}"><span>${e.n}</span><span class="vh">${esc(e.name)}</span></button>`).join('')}</div>
  <ol class="ex__list">${R.examine.map((e, i) => `<li data-i="${i}"${i ? '' : ' class="on"'}><span class="ex__n">${e.n}</span><h3 class="d">${esc(e.name)}</h3><p>${esc(e.q)}</p><label class="ex__ck"><input type="checkbox"> Looked at it</label></li>`).join('')}</ol>
  <p class="note ex__note">No score. The aim is to notice your clothes, not to grade them.</p>
</section>
<section class="rp" id="repair" aria-labelledby="rp-h">
  <h2 class="d rp__h" id="rp-h">No more <em class="scr">loose ends.</em></h2>
  <ol class="rp__list">${R.stitches.map((s, i) => `<li><svg viewBox="0 0 180 60" aria-hidden="true">${stitchSvg(i)}</svg><h3 class="d">${esc(s.name)}</h3><p>${esc(s.use)}</p></li>`).join('')}</ol>
  <p class="note">${esc(R.stitchesNote)}</p>
</section>
<section class="shared">
  <h2 class="d shared__h">Shared <em class="scr">responsibility.</em></h2>
  <div>${p(inv.parts[5].stories[3].body.length ? [inv.parts[5].stories[3].lead, ...inv.parts[5].stories[3].body] : [])}</div>
  <p class="shared__close d">${esc(R.closing[0])}<br><em class="scr">${esc(R.closing[1])}</em></p>
  ${btn('Give clothes another life', 'rewear.html', 'btn--red')}
</section>`, { cls: 'pg-res' });

  // ======================================================= RE:WEAR
  const W = site.rewear;
  const rewearPage = doc('rewear.html', 'RE:WEAR', `
<section class="rwh" data-module="scrap">
  <div class="rwh__layers" aria-hidden="true">
    <span class="rw-l rw-l--a" data-depth="0.3">${piece('back')}</span>
    <span class="rw-l rw-l--b" data-depth="0.6">${img('photography/photo-9198', '')}</span>
    <span class="rw-l rw-l--c" data-depth="0.15">${piece('sleeve')}</span>
    <span class="rw-l rw-l--d" data-depth="0.45">${img('photography/photo-9286', '')}</span>
    <span class="rw-l rw-l--e" data-depth="0.25"><span class="tagmini"><b>RE:WEAR</b><i>Story tag</i></span></span>
  </div>
  <div class="rwh__t">
    <p class="rwh__status">${esc(W.status)}</p>
    <h1 class="rwh__h d"><span class="rwh__name">RE:WEAR</span><span>${esc(W.title[0])}</span><em class="scr">${esc(W.title[1])}</em></h1>
    <p class="rwh__tag d">${esc(W.tagline)}</p>
    <div class="rwh__b">${p(W.intro)}${btn(W.event.confirmed ? W.ctaConfirmed.label : W.cta.label, W.event.confirmed ? W.ctaConfirmed.href : W.cta.href, 'btn--red')}</div>
  </div>
</section>
<section class="jr" id="journey" aria-labelledby="jr-h">
  <h2 class="lbl" id="jr-h">[ Activation journey ]</h2>
  <ol class="jr__list">${W.steps.map((s, i) => `<li class="jr__card" style="--i:${i}"><span class="jr__n d">${s.n}</span><h3 class="jr__name d">${capWord(s.name)}</h3><p>${esc(s.text)}</p></li>`).join('')}</ol>
</section>
<section class="tag" aria-labelledby="tag-h">
  <div class="tag__t"><h2 class="d tag__h" id="tag-h">${esc(W.tag.title[0])}<br><em class="scr">${esc(W.tag.title[1])}</em></h2><p>Write a garment's story on the tag. It stays on this screen: nothing is sent or saved.</p><p class="note">Prototype tag. The final Story Tag design has not been supplied.</p></div>
  <form class="tag__card" onsubmit="return false"><span class="tag__hole" aria-hidden="true"></span><p class="tag__brand">RE:WEAR <span>Story tag</span></p>${W.tag.fields.map((f) => `<label>${esc(f)}<textarea rows="2" maxlength="120"></textarea></label>`).join('')}</form>
</section>
<section class="kit">
  <div>${placeholder('Swap token design not supplied')}<p class="kit__c">Swap token. One eligible garment in, one token out.</p></div>
  <div>${placeholder('Booth mockup not supplied')}<p class="kit__c">Booth concept. Shown only once an approved mockup exists.</p></div>
  <figure class="kit__book"><button class="zoom" data-zoom="assets/book/${W.spreads[0]}.webp" aria-label="Enlarge the RE:WEAR spread">${spread(W.spreads[0], 'RE:WEAR spread in the book')}</button><figcaption>${label('RE:WEAR in the book, pages 92–93')}</figcaption></figure>
</section>
<section class="ev-info" id="event" aria-labelledby="evi-h">
  <h2 class="d" id="evi-h">${esc(W.event.name)}</h2>
  <dl><dt>Date</dt><dd>${esc(W.event.date)}</dd><dt>Location</dt><dd>${esc(W.event.location)}</dd><dt>Registration</dt><dd>${esc(W.event.registration)}</dd></dl>
  <p class="note">Results will appear here only after a real event: garments accepted, garments exchanged, participants and repairs. No savings are estimated.</p>
</section>
<section class="rwc"><p class="d">${W.closing.map(esc).join('<br>')}</p></section>`, { cls: 'pg-rw' });

  // ======================================================= ABOUT / SOURCES
  const A = site.about;
  const review = Object.entries(sources.evidence).filter(([, e]) => e.status === 'review');
  const aboutPage = doc('about.html', 'About and sources', `
<section class="abh">
  <h1 class="abh__h d">${capWord('Behind')} the <em class="scr">project.</em></h1>
  <div class="abh__b">${p(A.body)}</div>
  <ol class="abh__obj">${A.objectives.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>
</section>
<section class="cr" id="credits" aria-labelledby="cr-h">
  <h2 class="lbl" id="cr-h">[ Credits ]</h2>
  <dl>${A.credits.map(([k, v]) => `<dt${k === 'Contact' ? ' id="contact"' : ''}>${esc(k)}</dt><dd${v ? '' : ' class="tbp"'}>${v ? esc(v) : 'To be provided'}</dd>`).join('')}</dl>
</section>
<section class="src" id="sources" aria-labelledby="src-h">
  <h2 class="d src__h" id="src-h">Where the numbers <em class="scr">come from.</em></h2>
  <p>${esc(sources.note)}</p>
  <div class="src__wrap"><table><thead><tr><th>Book page</th><th>Figure</th><th>Source</th><th>Limit</th></tr></thead><tbody>${sources.register.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <h3 class="lbl">[ References ]</h3>
  <ul class="src__refs">${sources.references.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
  <h3 class="lbl">[ Artwork ]</h3><p>${esc(sources.artwork)}</p>
  <h3 class="lbl">[ Marked for review before publishing ]</h3>
  <ul class="src__rev">${review.map(([k, e]) => `<li><b>${esc(e.claim)}</b> ${esc(e.limit)}</li>`).join('')}</ul>
</section>`, { cls: 'pg-about' });

  return { 'index.html': home, 'investigation.html': invPage, 'campaign.html': camp, 'book.html': bookPage, 'resistance.html': resPage, 'rewear.html': rewearPage, 'about.html': aboutPage };
}
