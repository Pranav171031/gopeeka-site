/* Gopeeka Jewels: shared content loader.
   Order of priority (highest first):
   1. Changes saved in the Admin page in THIS browser (live preview for the owner)
   2. assets/site-data.json  (the published file; what every visitor sees)
   3. The text and photos written in the HTML pages themselves                      */
(function () {
  const KEY = 'gopeeka_admin';
  const SCHEMA = window.SITE_SCHEMA || { defaults: {} };
  const D = SCHEMA.defaults || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function readLocal() {
    try { const r = localStorage.getItem(KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; }
  }
  async function readPublished() {
    try {
      const r = await fetch('assets/site-data.json', { cache: 'no-cache' });
      return r.ok ? await r.json() : null;
    } catch (e) { return null; }
  }
  function merge(pub, loc) {
    const d = Object.assign({}, D, pub || {}, loc || {});
    d.content = Object.assign({}, (pub && pub.content) || {}, (loc && loc.content) || {});
    // older versions stored the contact photo separately
    if (d.contactPhoto && !d.content['contact.photo']) d.content['contact.photo'] = d.contactPhoto;
    if ((d.maps || '').match(/maps\/search|maps\/place|vyhjNK3Mhm4xspzY6|maps\?q=26\.463355/)) d.maps = D.maps;
    return d;
  }

  function applyContent(d) {
    const c = d.content || {};
    $$('[data-t]').forEach(e => {
      const v = c[e.dataset.t];
      if (typeof v === 'string' && v.trim()) e.textContent = v;
    });
    $$('[data-i]').forEach(e => {
      const v = c[e.dataset.i];
      if (v) {
        e.src = v;
        e.removeAttribute('srcset');
        e.removeAttribute('width');
        e.removeAttribute('height');
        e.alt = 'Gopeeka Jewels jewellery';
      }
    });
  }

  function applyContact(d) {
    const wa = String(d.wa || D.wa).replace(/\D/g, '');
    const tel = String(d.phone || D.phone).replace(/[^\d+]/g, '');
    $$('a[href*="wa.me/"]').forEach(a => {
      const u = a.getAttribute('href');
      a.href = 'https://wa.me/' + wa + (u.includes('?') ? u.slice(u.indexOf('?')) : '');
    });
    $$('a[href^="tel:"]').forEach(a => { a.href = 'tel:' + tel; });
    if (d.ig) $$('a[href*="instagram.com/"]').forEach(a => { a.href = d.ig; });
    const maps = $('#btnMaps'); if (maps && d.maps) maps.href = d.maps;
    const addr = $('#addr'); if (addr && d.address) addr.textContent = d.address;
    const form = $('#qform');
    if (form) form.onsubmit = e => {
      e.preventDefault();
      const f = new FormData(form);
      const t = `Hello Gopeeka Jewels, I am ${f.get('n')}. I am interested in: ${f.get('i')}. ${f.get('m') || ''}`;
      open('https://wa.me/' + wa + '?text=' + encodeURIComponent(t), '_blank');
    };
  }

  // images added after page load must be marked visible (the stylesheet fades images in once loaded)
  function showImgs(root) {
    $$('img', root).forEach(img => {
      if (img.complete && img.naturalWidth > 0) img.classList.add('loaded');
      else {
        img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
        img.addEventListener('error', () => img.classList.add('loaded'), { once: true });
      }
    });
  }

  
  function renderHomeReviews(d) {
    const root = $('#homeReviewsTeaser'); if (!root) return;
    const list = (d.reviews || []).slice(0, 3);
    if (!list.length) { root.innerHTML = ''; return; }
    root.innerHTML = list.map(r => {
      const n = Math.max(0, Math.min(5, +r.rating || 5));
      const stars = '★'.repeat(n) + '☆'.repeat(5 - n);
      const avatar = r.photo ? `<img src="${esc(r.photo)}" alt="">` : `<div class="avatar">${esc((r.name || '?').trim()[0] || '?')}</div>`;
      return `<article class="review-card rv"><div class="top">${avatar}<div><div class="name">${esc(r.name)}</div><div class="stars">${stars}</div></div></div><p>${esc(r.text)}</p></article>`;
    }).join('');
    showImgs(root);
    if (window.watchReveal) watchReveal();
  }

  function renderReviews(d) {
    const root = $('#reviewsRoot'); if (!root) return;
    const list = d.reviews || [];
    if (!list.length) { root.innerHTML = '<div class="empty">No reviews yet. Check back soon.</div>'; return; }
    root.innerHTML = list.map(r => {
      const n = Math.max(0, Math.min(5, +r.rating || 5));
      const stars = '★'.repeat(n) + '☆'.repeat(5 - n);
      const avatar = r.photo ? `<img src="${esc(r.photo)}" alt="">` : `<div class="avatar">${esc((r.name || '?').trim()[0] || '?')}</div>`;
      return `<article class="review-card rv"><div class="top">${avatar}<div><div class="name">${esc(r.name)}</div><div class="stars">${stars}</div></div></div><p>${esc(r.text)}</p></article>`;
    }).join('');
    showImgs(root);
    if (window.watchReveal) watchReveal();
  }

  function renderPartners(d) {
    const root = $('#partnersRoot'), sec = $('#partnersSec'); if (!root || !sec) return;
    const list = (d.partners || []).filter(p => p && (p.name || '').trim());
    sec.hidden = !list.length;
    root.innerHTML = list.map(p => {
      const ph = p.photo ? `<div class="ph"><img src="${esc(p.photo)}" alt="${esc(p.name)}"></div>` : `<div class="ph mono">${esc(p.name.trim()[0])}</div>`;
      return `<article class="partner rv">${ph}<h3>${esc(p.name)}</h3>${p.role ? `<span class="role">${esc(p.role)}</span>` : ''}${p.bio ? `<p>${esc(p.bio)}</p>` : ''}</article>`;
    }).join('');
    showImgs(root);
    if (window.watchReveal) watchReveal();
  }

  function run(d) { applyContent(d); applyContact(d); renderReviews(d); renderHomeReviews(d); renderPartners(d); }

  const local = readLocal();
  run(merge(null, local));                       // instant: owner's preview + defaults
  readPublished().then(pub => { if (pub) run(merge(pub, local)); });   // then the published file
})();
