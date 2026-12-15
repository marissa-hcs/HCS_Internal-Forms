/* Original pastel holiday doodles used for the decorative border.
   Each icon is self-contained SVG (no <use> references) so it renders
   correctly in the PDF snapshot as well as on the page. */
(function () {
  const C = {
    coral: '#EF7B73', coralDk: '#D9645C', pink: '#F7B9B3', teal: '#3E9E94',
    tealDk: '#2F7F77', mint: '#A8DCD2', mustard: '#E8B84F', cream: '#FFFDF8',
    ink: '#3B3434', brown: '#8A5A44'
  };
  const face = (x, y, s = 1) => `
    <circle cx="${x - 6 * s}" cy="${y}" r="${1.8 * s}" fill="${C.ink}"/>
    <circle cx="${x + 6 * s}" cy="${y}" r="${1.8 * s}" fill="${C.ink}"/>
    <path d="M${x - 3.5 * s} ${y + 4 * s} q${3.5 * s} ${3.5 * s} ${7 * s} 0" fill="none" stroke="${C.ink}" stroke-width="${1.6 * s}" stroke-linecap="round"/>
    <circle cx="${x - 10 * s}" cy="${y + 4 * s}" r="${2.4 * s}" fill="${C.pink}" opacity=".9"/>
    <circle cx="${x + 10 * s}" cy="${y + 4 * s}" r="${2.4 * s}" fill="${C.pink}" opacity=".9"/>`;
  const heart = (x, y, s, fill) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0 3 C-2 -1 -8 -1 -8 4 C-8 8 -3 11 0 14 C3 11 8 8 8 4 C8 -1 2 -1 0 3Z" fill="${fill}"/>`;
  const sparkle = (x, y, s, fill) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5Z" fill="${fill}"/>`;
  const flake = (x, y, r, col) => {
    let d = '';
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const ex = x + r * Math.cos(a), ey = y + r * Math.sin(a);
      const mx = x + r * 0.6 * Math.cos(a), my = y + r * 0.6 * Math.sin(a);
      d += `M${x} ${y} L${ex.toFixed(1)} ${ey.toFixed(1)} `;
      for (const off of [-0.6, 0.6]) {
        const bx = mx + r * 0.28 * Math.cos(a + off), by = my + r * 0.28 * Math.sin(a + off);
        d += `M${mx.toFixed(1)} ${my.toFixed(1)} L${bx.toFixed(1)} ${by.toFixed(1)} `;
      }
    }
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="${x}" cy="${y}" r="${r * 0.16}" fill="${C.cream}" stroke="${col}" stroke-width="1.8"/>`;
  };

  const ICONS = {
    ornament: `
      <path d="M50 30 C50 18 40 14 34 10" fill="none" stroke="${C.teal}" stroke-width="2.5" stroke-linecap="round"/>
      ${heart(30, 3, 0.9, C.coral)}
      <rect x="43" y="27" width="14" height="9" rx="2.5" fill="${C.coral}" stroke="${C.coralDk}" stroke-width="1.5"/>
      <circle cx="50" cy="63" r="27" fill="${C.coral}" stroke="${C.coralDk}" stroke-width="2"/>
      <path d="M27 69 l6 -6 l6 6 l6 -6 l5 6 l6 -6 l6 6 l6 -6 l5 6" fill="none" stroke="${C.mint}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M33 47 q6 -8 14 -9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
      ${face(50, 55, 0.8)}
      <path d="M77 63 q10 2 6 10" fill="none" stroke="${C.teal}" stroke-width="2.5" stroke-linecap="round"/>`,

    candycane: `
      <path d="M62 92 L62 34 A15 15 0 0 0 32 34" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
      <path d="M62 92 L62 34 A15 15 0 0 0 32 34" fill="none" stroke="${C.coral}" stroke-width="12" stroke-linecap="round" stroke-dasharray="6 7"/>
      <path d="M62 92 L62 34 A15 15 0 0 0 32 34" fill="none" stroke="${C.coralDk}" stroke-width="13" stroke-linecap="round" opacity=".25" stroke-dasharray="0.1 200"/>
      <path d="M62 50 L46 40 L46 60 Z M62 50 L78 40 L78 60 Z" fill="${C.teal}" stroke="${C.tealDk}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M60 52 L52 70 M64 52 L72 70" stroke="${C.teal}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="62" cy="50" r="5" fill="${C.mustard}"/>`,

    bells: `
      <g transform="rotate(-14 38 58)">
        <path d="M38 30 C24 30 21 44 21 56 L16 74 L60 74 L55 56 C55 44 52 30 38 30Z" fill="${C.coral}" stroke="${C.coralDk}" stroke-width="2"/>
        <circle cx="38" cy="78" r="5" fill="${C.mustard}"/>
        ${face(38, 56, 0.75)}
      </g>
      <g transform="rotate(14 64 58)">
        <path d="M64 30 C50 30 47 44 47 56 L42 74 L86 74 L81 56 C81 44 78 30 64 30Z" fill="${C.pink}" stroke="${C.coralDk}" stroke-width="2"/>
        <circle cx="64" cy="78" r="5" fill="${C.mustard}"/>
      </g>
      <path d="M51 26 C38 8 28 18 34 28 Z M51 26 C64 8 74 18 68 28 Z" fill="${C.mustard}" stroke="#C99A33" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="40" cy="20" r="2" fill="${C.teal}"/><circle cx="62" cy="20" r="2" fill="${C.teal}"/>
      <circle cx="51" cy="27" r="5" fill="${C.mustard}" stroke="#C99A33" stroke-width="1.5"/>`,

    tree: `
      ${sparkle(50, 8, 1.2, C.mustard)}
      <path d="M50 14 L70 40 L60 40 L78 62 L66 62 L84 84 L16 84 L34 62 L22 62 L40 40 L30 40 Z" fill="${C.teal}" stroke="${C.tealDk}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M32 46 Q52 56 68 42 M26 70 Q52 80 76 64" fill="none" stroke="${C.coral}" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="45" y="84" width="10" height="10" rx="1.5" fill="${C.brown}"/>
      ${face(50, 58, 0.75)}
      <circle cx="38" cy="36" r="2.4" fill="${C.mustard}"/><circle cx="66" cy="76" r="2.4" fill="${C.mustard}"/>
      ${heart(84, 30, 0.6, C.coral)}${sparkle(14, 50, 0.7, C.coral)}`,

    snowflakes: `
      ${flake(30, 56, 18, C.coral)}
      ${flake(66, 34, 15, C.mustard)}
      ${flake(70, 74, 14, C.teal)}`,

    stocking: `
      <path d="M36 30 L66 30 L66 62 C66 72 60 76 54 80 L38 90 C28 96 18 90 20 80 C22 72 30 70 36 66 Z" fill="${C.coral}" stroke="${C.coralDk}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="32" y="20" width="38" height="14" rx="4" fill="${C.mint}" stroke="${C.tealDk}" stroke-width="1.8"/>
      <path d="M38 20 l-4 14 M48 20 l-4 14 M58 20 l-4 14 M68 20 l-4 14" stroke="#fff" stroke-width="2.5" opacity=".8"/>
      <circle cx="44" cy="50" r="3" fill="${C.mustard}"/><circle cx="54" cy="58" r="3" fill="${C.mint}"/><circle cx="40" cy="64" r="2.5" fill="#fff"/>
      <path d="M44 20 L40 4 M52 20 L58 6" stroke="${C.coral}" stroke-width="3" stroke-linecap="round"/>
      ${sparkle(80, 14, 0.8, C.mustard)}`,

    gift: `
      <rect x="20" y="42" width="60" height="44" rx="4" fill="${C.teal}" stroke="${C.tealDk}" stroke-width="2"/>
      <rect x="16" y="32" width="68" height="14" rx="3" fill="${C.mint}" stroke="${C.tealDk}" stroke-width="2"/>
      <rect x="45" y="32" width="10" height="54" fill="${C.coral}"/>
      <path d="M50 32 C38 14 26 24 36 32 Z M50 32 C62 14 74 24 64 32 Z" fill="${C.coral}" stroke="${C.coralDk}" stroke-width="1.6" stroke-linejoin="round"/>
      ${face(34, 62, 0.7)}`,

    hat: `
      <path d="M16 72 C20 44 38 18 64 16 C80 15 90 26 90 42 C84 34 74 32 68 38 C72 48 78 60 84 72 Z" fill="#E04B43" stroke="#B8352F" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M30 66 C34 46 46 28 62 24" fill="none" stroke="#F27A72" stroke-width="5" stroke-linecap="round" opacity=".7"/>
      <rect x="8" y="64" width="84" height="20" rx="10" fill="#FFFDF8" stroke="#E8DCD3" stroke-width="2"/>
      <circle cx="22" cy="72" r="2.2" fill="#EADFD6"/><circle cx="40" cy="76" r="2.2" fill="#EADFD6"/><circle cx="60" cy="72" r="2.2" fill="#EADFD6"/><circle cx="78" cy="76" r="2.2" fill="#EADFD6"/>
      <circle cx="90" cy="44" r="10" fill="#FFFDF8" stroke="#E8DCD3" stroke-width="2"/>`
  };

  const ORDER = ['stocking', 'bells', 'candycane', 'ornament', 'tree', 'snowflakes', 'gift', 'candycane', 'ornament', 'bells'];

  window.HolidayIcons = {
    svg(name) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">${ICONS[name]}</svg>`;
    },
    dataUri(name) {
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(this.svg(name).replace('width="100%" height="100%"', 'width="200" height="200"'));
    },
    order: ORDER,
    sparkle(color) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-7 -7 14 14" width="1em" height="1em">${sparkle(0, 0, 1, color)}</svg>`;
    }
  };
})();
