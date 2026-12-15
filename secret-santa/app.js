/* Secret Santa Questionnaire – front end
   Renders the form, draws the doodle border, builds a PDF of the answers,
   and posts everything to the Google Apps Script web app. */
(function () {
  // Keys here must match COLUMNS in apps-script/Code.gs
  const FIELDS = {
    favorites: [
      ['color', 'Color'], ['book', 'Book'],
      ['movie', 'Movie'], ['animal', 'Animal'],
      ['snack', 'Snack / Treat'], ['band', 'Band / Artist'],
      ['hobby', 'Hobby / Activity'], ['store', 'Store'],
      ['season', 'Season'], ['tvShow', 'TV Show'],
      ['sportsTeam', 'Sports Team'], ['magazine', 'Magazine'],
      ['scent', 'Scent'], ['foodBeverage', 'Food / Beverage']
    ],
    thisOrThat: [
      ['booksMovies', 'Books', 'Movies'],
      ['coffeeTea', 'Coffee', 'Tea'],
      ['itemGiftCard', 'Item', 'Gift Card'],
      ['sweetSavory', 'Sweet Treats', 'Savory Snacks'],
      ['handmadeStore', 'Handmade', 'Store-Bought'],
      ['practicalFun', 'Practical', 'Fun'],
      ['candlesOils', 'Candles', 'Essential Oils'],
      ['chocolateCandy', 'Chocolate', 'Candy'],
      ['stationeryTech', 'Stationery', 'Tech Gadgets'],
      ['neutralsBright', 'Neutrals', 'Bright Colors']
    ],
    specifics: [
      ['needMore', 'Things I need more of', 'gift'],
      ['dontNeed', "Things I don't need", 'stocking'],
      ['allergies', 'Allergies', 'candycane']
    ]
  };

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const Icons = window.HolidayIcons;

  /* ---------- Event banner ---------- */
  function introHtml() {
    const c = window.SS_CONFIG || {};
    return `
      <p class="intro-lead">Get ready to jingle! Our gift exchange is almost here.</p>
      <div class="intro-chips">
        <span class="chip chip-date"><small>Exchange day</small>${esc(c.EXCHANGE_DATE || '')}</span>
        <span class="chip chip-budget"><small>Gift value</small>${esc(c.GIFT_BUDGET || '')}</span>
      </div>
      <p class="intro-ask">Fill this out so your Secret Santa can find you something you'll love.</p>`;
  }

  /* ---------- Build the form ---------- */
  function renderForm() {
    $('#intro').innerHTML = introHtml();
    document.querySelectorAll('img.hat').forEach((im) => { im.src = Icons.dataUri('hat'); });
    $('#favGrid').innerHTML = FIELDS.favorites.map(([k, label]) => `
      <div class="fav-box">
        <label for="f_${k}">${esc(label)}:</label>
        <textarea id="f_${k}" name="${k}" maxlength="200" rows="1" class="grow oneline" autocomplete="off"></textarea>
        <span class="count" data-for="f_${k}"></span>
      </div>`).join('');

    $('#totList').innerHTML = FIELDS.thisOrThat.map(([k, a, b]) => `
      <li class="tot-row" role="radiogroup" aria-label="${esc(a)} or ${esc(b)}">
        <span class="dot"></span>
        <label class="choice"><input type="radio" name="${k}" value="${esc(a)}"><span>${esc(a)}</span></label>
        <span class="or">or</span>
        <label class="choice"><input type="radio" name="${k}" value="${esc(b)}"><span>${esc(b)}</span></label>
      </li>`).join('');

    $('#specList').innerHTML = FIELDS.specifics.map(([k, label, icon]) => `
      <div class="spec-box">
        <div class="spec-icon" aria-hidden="true">${Icons.svg(icon)}</div>
        <label for="s_${k}">${esc(label)}</label>
        <textarea id="s_${k}" name="${k}" maxlength="300" class="grow"></textarea>
        <span class="count" data-for="s_${k}"></span>
      </div>`).join('');

    document.querySelectorAll('.spk').forEach((el, i) => { el.innerHTML = Icons.sparkle(i % 2 ? '#3E9E94' : '#E8B84F'); });
  }

  /* ---------- Auto-growing boxes (web) ---------- */
  function autoGrow(el) {
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }
  function initAutoGrow() {
    document.querySelectorAll('textarea.grow').forEach((el) => {
      el.addEventListener('input', () => autoGrow(el));
      if (el.classList.contains('oneline')) {
        // Favorites are one answer each: Enter moves on instead of adding a line break
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            const all = [...document.querySelectorAll('#ssForm input:not(.hp), #ssForm textarea')];
            const next = all[all.indexOf(el) + 1];
            if (next) next.focus();
          }
        });
        el.addEventListener('input', () => {
          if (/[\r\n]/.test(el.value)) el.value = el.value.replace(/[\r\n]+/g, ' ');
        });
      }
      autoGrow(el);
    });
  }
  const regrowAll = () => document.querySelectorAll('textarea.grow').forEach(autoGrow);

  /* ---------- Shrink-to-fit text (PDF) ---------- */
  // Lowers the font size until the text fits its box; if it still overflows
  // at the minimum size, the box is allowed to grow so nothing is cut off.
  function fitText(el, maxPx, minPx) {
    el.style.fontSize = maxPx + 'px';
    let size = maxPx;
    while ((el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) && size > minPx) {
      size -= 0.5;
      el.style.fontSize = size + 'px';
    }
    if (el.scrollHeight > el.clientHeight + 1) {
      el.style.height = 'auto';
      el.style.maxHeight = 'none';
      el.style.overflow = 'visible';
    }
  }

  /* ---------- Character counters ---------- */
  function updateCount(el) {
    const c = document.querySelector(`.count[data-for="${el.id}"]`);
    if (!c) return;
    const max = el.maxLength, n = el.value.length;
    c.textContent = `${n} / ${max}`;
    c.classList.toggle('near', n >= max * 0.9);
    c.classList.toggle('typed', n > 0);
  }
  function initCounters() {
    document.querySelectorAll('.count').forEach((c) => {
      const el = document.getElementById(c.dataset.for);
      if (!el) return;
      el.addEventListener('input', () => updateCount(el));
      updateCount(el);
    });
  }
  const refreshCounts = () => document.querySelectorAll('.count').forEach((c) => {
    const el = document.getElementById(c.dataset.for); if (el) updateCount(el);
  });

  /* ---------- Doodle border ---------- */
  function decorate(container, w, h, size) {
    container.innerHTML = '';
    const pad = Math.round(size * 0.18);
    const gap = size * 1.55;
    const nx = Math.max(2, Math.round((w - 2 * pad - size) / gap));
    const ny = Math.max(2, Math.round((h - 2 * pad - size) / gap));
    const xs = (i) => pad + i * (w - 2 * pad - size) / nx;
    const ys = (i) => pad + i * (h - 2 * pad - size) / ny;
    const pts = [];
    for (let i = 0; i <= nx; i++) pts.push([xs(i), pad]);                         // top
    for (let i = 1; i < ny; i++) pts.push([w - pad - size, ys(i)]);               // right
    for (let i = nx; i >= 0; i--) pts.push([xs(i), h - pad - size]);              // bottom
    for (let i = ny - 1; i >= 1; i--) pts.push([pad, ys(i)]);                     // left
    const html = pts.map(([x, y], i) => {
      const rot = ((i * 37) % 26) - 13;
      const name = Icons.order[i % Icons.order.length];
      return `<div class="deco-icon" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${size}px;height:${size}px;transform:rotate(${rot}deg)"><img src="${Icons.dataUri(name)}" alt="" width="${size}" height="${size}"></div>`;
    }).join('');
    container.innerHTML = garland(w, h, pad + size / 2, size) + html;
  }

  /* Wavy candy-stripe ribbon that strings the border doodles together */
  function garland(w, h, inset, size) {
    const x0 = inset, y0 = inset, rw = Math.max(0, w - 2 * inset), rh = Math.max(0, h - 2 * inset);
    const r = Math.min(size * 0.7, rw / 2, rh / 2);
    const sw = Math.max(4, Math.round(size * 0.1));
    const amp = size * 0.13;
    // Walk the rounded rectangle, recording each point and its outward normal
    const segs = [
      { len: rw - 2 * r, at: (t) => [x0 + r + t, y0, 0, -1] },
      { len: Math.PI * r / 2, at: (t) => { const a = -Math.PI / 2 + t / r; return [x0 + rw - r + r * Math.cos(a), y0 + r + r * Math.sin(a), Math.cos(a), Math.sin(a)]; } },
      { len: rh - 2 * r, at: (t) => [x0 + rw, y0 + r + t, 1, 0] },
      { len: Math.PI * r / 2, at: (t) => { const a = t / r; return [x0 + rw - r + r * Math.cos(a), y0 + rh - r + r * Math.sin(a), Math.cos(a), Math.sin(a)]; } },
      { len: rw - 2 * r, at: (t) => [x0 + rw - r - t, y0 + rh, 0, 1] },
      { len: Math.PI * r / 2, at: (t) => { const a = Math.PI / 2 + t / r; return [x0 + r + r * Math.cos(a), y0 + rh - r + r * Math.sin(a), Math.cos(a), Math.sin(a)]; } },
      { len: rh - 2 * r, at: (t) => [x0, y0 + rh - r - t, -1, 0] },
      { len: Math.PI * r / 2, at: (t) => { const a = Math.PI + t / r; return [x0 + r + r * Math.cos(a), y0 + r + r * Math.sin(a), Math.cos(a), Math.sin(a)]; } }
    ];
    const total = segs.reduce((n, g) => n + Math.max(0, g.len), 0);
    const waves = Math.max(8, Math.round(total / (size * 0.95)));
    const step = 3;
    const pts = [];
    let dist = 0;
    for (const g of segs) {
      const L = Math.max(0, g.len);
      for (let t = 0; t < L; t += step) {
        const [px, py, nx, ny] = g.at(t);
        const off = amp * Math.sin((2 * Math.PI * waves * (dist + t)) / total);
        pts.push(`${(px + nx * off).toFixed(1)} ${(py + ny * off).toFixed(1)}`);
      }
      dist += L;
    }
    const d = 'M' + pts.join(' L') + ' Z';
    const path = (extra) => `<path d="${d}" fill="none" stroke-linejoin="round" ${extra}/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      ${path(`stroke="#FBE3DF" stroke-width="${sw + 4}"`)}
      ${path(`stroke="#ffffff" stroke-width="${sw}"`)}
      ${path(`stroke="#EF7B73" stroke-width="${sw}" stroke-dasharray="${sw * 1.6} ${sw * 1.6}"`)}
    </svg>`;
    const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    return `<img class="garland" src="${uri}" alt="" width="${w}" height="${h}">`;
  }

  function decorateCard() {
    const card = $('#ssForm');
    const size = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--deco'), 10) || 64;
    decorate($('.deco', card), card.clientWidth, card.clientHeight, size);
  }

  /* ---------- Collect answers ---------- */
  function collect() {
    const form = $('#ssForm');
    const fd = new FormData(form);
    const answers = { name: (fd.get('name') || '').trim() };
    FIELDS.favorites.forEach(([k]) => (answers[k] = (fd.get(k) || '').trim()));
    FIELDS.thisOrThat.forEach(([k]) => (answers[k] = fd.get(k) || ''));
    FIELDS.specifics.forEach(([k]) => (answers[k] = (fd.get(k) || '').trim()));
    return { answers, website: fd.get('website') || '' };
  }

  /* ---------- PDF ---------- */
  function fillSheet(a) {
    const sheet = $('#pdfSheet');
    const date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    sheet.innerHTML = `
      <div class="deco"></div>
      <div class="s-inner">
        <div class="title-block">
          <h1><span class="t-top">Secret <span class="santa">Santa<img class="hat" alt="" src="${Icons.dataUri('hat')}"></span></span><span class="t-script">questionnaire</span></h1>
          <div class="intro">${introHtml()}</div>
          <div class="s-name">Name: <b>${esc(a.name)}</b></div>
        </div>
        <h2 class="sec-title"><span class="spk">${Icons.sparkle('#E8B84F')}</span>Favorites<span class="spk">${Icons.sparkle('#3E9E94')}</span></h2>
        <div class="fav-grid">
          ${FIELDS.favorites.map(([k, l]) => `<div class="fav-box"><span class="lbl">${esc(l)}:</span><span class="val">${esc(a[k])}</span></div>`).join('')}
        </div>
        <div class="two-col">
          <div>
            <h2 class="sec-title">This <em>or</em> That</h2>
            <ul class="tot-list">
              ${FIELDS.thisOrThat.map(([k, x, y]) => `
                <li class="tot-row"><span class="dot"></span>
                  <span class="s-opt ${a[k] === x ? 'on' : ''}">${esc(x)}</span>
                  <span class="or">or</span>
                  <span class="s-opt ${a[k] === y ? 'on' : ''}">${esc(y)}</span>
                </li>`).join('')}
            </ul>
          </div>
          <div>
            <h2 class="sec-title">Specifics</h2>
            <div class="spec-list">
              ${FIELDS.specifics.map(([k, l]) => `<div class="spec-box"><span class="lbl">${esc(l)}</span><div class="val">${esc(a[k])}</div></div>`).join('')}
            </div>
          </div>
        </div>
        <div class="s-foot">Submitted ${esc(date)}</div>
      </div>`;
    // Shrink long answers so they fit their boxes
    sheet.querySelectorAll('.fav-box .val').forEach((el) => fitText(el, 13, 8.5));
    sheet.querySelectorAll('.spec-box .val').forEach((el) => fitText(el, 12.5, 8.5));
    fitText(sheet.querySelector('.s-name b'), 16, 10);
    // Size the sheet to whole Letter pages, then draw its border
    const PAGE = 1056;
    sheet.style.height = 'auto';
    const pages = Math.max(1, Math.ceil(sheet.scrollHeight / PAGE));
    sheet.style.height = (pages * PAGE - 2) + 'px';
    decorate($('.deco', sheet), 816, pages * PAGE - 2, 54);
    return sheet;
  }

  async function makePdf(a) {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const sheet = fillSheet(a);
    await Promise.all([...sheet.querySelectorAll('img')].map((im) => im.decode ? im.decode().catch(() => {}) : null));
    const opts = {
      margin: 0,
      image: { type: 'jpeg', quality: 0.92 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#FFFDF8', scrollX: 0, scrollY: 0 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
      pagebreak: { mode: ['css'], avoid: ['.fav-box', '.tot-row', '.spec-box', '.s-foot'] }
    };
    const uri = await window.html2pdf().set(opts).from(sheet).outputPdf('datauristring');
    return uri.slice(uri.indexOf('base64,') + 7);
  }

  const slug = (s) => s.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'Guest';

  /* ---------- After a successful send: keep answers visible, prevent duplicates ---------- */
  function lockForm() {
    const form = $('#ssForm');
    form.classList.add('submitted');
    form.querySelectorAll('input, textarea').forEach((el) => {
      if (el.type === 'radio') el.disabled = true;
      else el.readOnly = true;
    });
    const btn = $('#submitBtn');
    btn.textContent = 'Sent!';
    btn.disabled = true;
  }

  /* ---------- Submit ---------- */
  function setStatus(html, isErr) {
    const el = $('#status');
    el.className = 'status' + (isErr ? ' err' : '');
    el.innerHTML = html;
  }

  async function onSubmit(e) {
    e.preventDefault();
    const { answers, website } = collect();
    if (website) return; // bot
    if (!answers.name) {
      setStatus('Please add your name so Santa knows who you are!', true);
      $('#name').focus();
      return;
    }
    const btn = $('#submitBtn');
    btn.disabled = true;
    try {
      setStatus('Wrapping up your PDF…');
      const pdfBase64 = await makePdf(answers);
      const pdfName = `Secret Santa - ${slug(answers.name)}.pdf`;

      const url = (window.SS_CONFIG && window.SS_CONFIG.SCRIPT_URL || '').trim();
      if (!url) {
        setStatus('Demo mode: nothing was saved (add your script URL in config.js).');
        return;
      }
      setStatus('Sending to the North Pole…');
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // avoids a CORS preflight
        body: JSON.stringify({ answers, website, pdfBase64, pdfName })
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || 'Unknown error');
      setStatus(`Delivered to the North Pole! Thank you, ${esc(answers.name)}. Santa and his elves are already working on finding you something you'll love.`);
      lockForm();
    } catch (err) {
      console.error(err);
      setStatus('Something went wrong sending your answers. Please try again in a moment.', true);
    } finally {
      if (!$('#ssForm').classList.contains('submitted')) btn.disabled = false;
    }
  }

  /* ---------- Init ---------- */
  renderForm();
  initCounters();
  initAutoGrow();
  decorateCard();
  window.addEventListener('resize', regrowAll);
  if ('ResizeObserver' in window) new ResizeObserver(decorateCard).observe($('#ssForm'));
  else window.addEventListener('resize', decorateCard);
  if (document.fonts) document.fonts.ready.then(decorateCard);
  $('#ssForm').addEventListener('submit', onSubmit);

  // Exposed for previewing the PDF layout during design review
  window.__ssPreview = { fillSheet, makePdf, FIELDS };
})();
