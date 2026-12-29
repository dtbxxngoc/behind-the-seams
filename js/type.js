/* marks headings that sit on a dark ground so their accent line turns turquoise instead of red (one red per view) */
(() => {
  const lum = el => { while (el && el !== document.documentElement) { const c = getComputedStyle(el).backgroundColor; const m = c.match(/[\d.]+/g); if (m && (m.length < 4 || +m[3] > .5)) { const [r, g, b] = m.map(Number); return (.2126 * r + .7152 * g + .0722 * b) / 255; } el = el.parentElement; } return 1; };
  const run = () => document.querySelectorAll('.d').forEach(h => { if (lum(h) < .35) h.classList.add('is-dark'); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', run) : run();
})();
