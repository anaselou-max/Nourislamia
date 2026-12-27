// theme.js — Habillage de l'interface. Aucun texte, aucune donnée, aucun parcours n'est modifié ici.
//   1. Icônes : le pictogramme d'origine reste dans le texte, un tracé est dessiné par-dessus.
//   2. Scène d'accueil : la 3D est chargée après le contenu, et seulement si l'appareil s'y prête.
(function () {
  'use strict';

  // ── ICÔNES ── tracés Lucide (licence ISC) et tracés propres à NourIslamia
  const ICONS = {
    "1️⃣": "<rect x='3' y='3' width='18' height='18' rx='5'/><path d='M10.2 9.3 12.4 8v8'/>",
    "2️⃣": "<rect x='3' y='3' width='18' height='18' rx='5'/><path d='M9.8 9.8a2.2 2.2 0 1 1 3.9 1.4L9.8 16h4.5'/>",
    "3️⃣": "<rect x='3' y='3' width='18' height='18' rx='5'/><path d='M9.8 8h4.4l-2.5 3.1a2.45 2.45 0 1 1-2.1 3.9'/>",
    "4️⃣": "<rect x='3' y='3' width='18' height='18' rx='5'/><path d='M12.8 16V8l-3.6 5.4h5.4'/>",
    "5️⃣": "<rect x='3' y='3' width='18' height='18' rx='5'/><path d='M14 8h-3.6l-.5 3.7a2.4 2.4 0 1 1-.3 3.4'/>",
    "🌟": "<path d='M22.00 12.00L19.07 14.93L19.07 19.07L14.93 19.07L12.00 22.00L9.07 19.07L4.93 19.07L4.93 14.93L2.00 12.00L4.93 9.07L4.93 4.93L9.07 4.93L12.00 2.00L14.93 4.93L19.07 4.93L19.07 9.07Z'/><circle cx='12' cy='12' r='2.6'/>",
    "✨": "<path d='M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z'/><path d='M20 2v4'/><path d='M22 4h-4'/><circle cx='4' cy='20' r='2'/>",
    "🤖": "<path d='M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z'/><path d='M20 2v4'/><path d='M22 4h-4'/><circle cx='4' cy='20' r='2'/>",
    "📖": "<path d='M12 5v16'/><path d='M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z'/>",
    "🕌": "<path d='M4 21v-8h16v8M2.5 21h19M6 13c0-3.6 3.4-4.4 6-7.2 2.6 2.8 6 3.6 6 7.2M12 5.8V3M10 21v-3.2a2 2 0 0 1 4 0V21'/>",
    "🕋": "<path d='M4 7.5 12 4l8 3.5v9L12 20l-8-3.5zM4 7.5 12 11l8-3.5M12 11v9M4 10.7l8 3.5 8-3.5'/>",
    "⭐": "<path d='M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z'/>",
    "☆": "<path d='M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z'/>",
    "📜": "<path d='M15 12h-5'/><path d='M15 8h-5'/><path d='M19 17V5a2 2 0 0 0-2-2H4'/><path d='M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3'/>",
    "⚖": "<path d='M12 3v18'/><path d='m19 8 3 8a5 5 0 0 1-6 0zV7'/><path d='M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1'/><path d='m5 8 3 8a5 5 0 0 1-6 0zV7'/><path d='M7 21h10'/>",
    "🌙": "<path d='M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401'/>",
    "🌿": "<path d='M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20'/><path d='M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13'/>",
    "🔗": "<path d='m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13'/><path d='m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11'/><path d='m9 15 6-6'/>",
    "⛓": "<path d='m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13'/><path d='m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11'/><path d='m9 15 6-6'/>",
    "🧭": "<circle cx='12' cy='12' r='10'/><path d='m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z'/>",
    "💎": "<path d='M10.5 3 8 9l4 13 4-13-2.5-6'/><path d='M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z'/><path d='M2 9h20'/>",
    "📍": "<path d='M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0'/><circle cx='12' cy='10' r='3'/>",
    "📿": "<path d='M10.1 2.182a10 10 0 0 1 3.8 0'/><path d='M13.9 21.818a10 10 0 0 1-3.8 0'/><path d='M17.609 3.721a10 10 0 0 1 2.69 2.7'/><path d='M2.182 13.9a10 10 0 0 1 0-3.8'/><path d='M20.279 17.609a10 10 0 0 1-2.7 2.69'/><path d='M21.818 10.1a10 10 0 0 1 0 3.8'/><path d='M3.721 6.391a10 10 0 0 1 2.7-2.69'/><path d='M6.391 20.279a10 10 0 0 1-2.69-2.7'/>",
    "🔍": "<path d='m21 21-4.34-4.34'/><circle cx='11' cy='11' r='8'/>",
    "👆": "<path d='M22 14a8 8 0 0 1-8 8'/><path d='M18 11v-1a2 2 0 0 0-2-2 2 2 0 0 0-2 2'/><path d='M14 10V9a2 2 0 0 0-2-2 2 2 0 0 0-2 2v1'/><path d='M10 9.5V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v10'/><path d='M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15'/>",
    "☝": "<path d='M22 14a8 8 0 0 1-8 8'/><path d='M18 11v-1a2 2 0 0 0-2-2 2 2 0 0 0-2 2'/><path d='M14 10V9a2 2 0 0 0-2-2 2 2 0 0 0-2 2v1'/><path d='M10 9.5V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v10'/><path d='M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15'/>",
    "📚": "<path d='m16 6 4 14'/><path d='M12 6v14'/><path d='M8 8v12'/><path d='M4 4v16'/>",
    "📡": "<path d='M16.247 7.761a6 6 0 0 1 0 8.478'/><path d='M19.075 4.933a10 10 0 0 1 0 14.134'/><path d='M4.925 19.067a10 10 0 0 1 0-14.134'/><path d='M7.753 16.239a6 6 0 0 1 0-8.478'/><circle cx='12' cy='12' r='2'/>",
    "📄": "<path d='M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z'/><path d='M14 2v5a1 1 0 0 0 1 1h5'/><path d='M10 9H8'/><path d='M16 13H8'/><path d='M16 17H8'/>",
    "💡": "<path d='M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5'/><path d='M9 18h6'/><path d='M10 22h4'/>",
    "💧": "<path d='M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7'/>",
    "🤲": "<path d='M11 12h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 14'/><path d='m7 18 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9'/><path d='m2 13 6 6'/>",
    "💬": "<path d='M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719'/>",
    "🌐": "<path d='m5 8 6 6'/><path d='m4 14 6-6 2-3'/><path d='M2 5h12'/><path d='M7 2h1'/><path d='m22 22-5-10-5 10'/><path d='M14 18h6'/>",
    "📋": "<rect width='14' height='14' x='8' y='8' rx='2' ry='2'/><path d='M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2'/>",
    "↗": "<circle cx='18' cy='5' r='3'/><circle cx='6' cy='12' r='3'/><circle cx='18' cy='19' r='3'/><line x1='8.59' x2='15.42' y1='13.51' y2='17.49'/><line x1='15.41' x2='8.59' y1='6.51' y2='10.49'/>",
    "📅": "<path d='M8 2v3'/><path d='M16 2v3'/><rect x='3' y='3' width='18' height='18' rx='2'/><path d='M3 9h18'/>",
    "👤": "<path d='M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2'/><circle cx='12' cy='7' r='4'/>",
    "🌸": "<path d='M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1'/><circle cx='12' cy='8' r='2'/><path d='M12 10v12'/><path d='M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5'/><path d='M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5'/>",
    "📂": "<path d='m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2'/>",
    "📁": "<path d='M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z'/>",
    "🏮": "<path d='M9 6h6l2 4H7Z'/><path d='M8 10v8h8v-8'/><path d='M6.5 21h11'/><path d='M12 3v3'/><path d='M12 10v8'/>",
    "⛺": "<path d='M3.5 21 14 3'/><path d='M20.5 21 10 3'/><path d='M15.5 21 12 15l-3.5 6'/><path d='M2 21h20'/>",
    "🗄": "<path d='M4 21V8l8-5 8 5v13Z'/><path d='M4 14h16'/><path d='M8 14V9.5'/><path d='M12 14V8.5'/><path d='M16 14V9.5'/><path d='M8 21v-4.5'/><path d='M12 21v-4.5'/>",
    "⚠": "<path d='m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3'/><path d='M12 9v4'/><path d='M12 17h.01'/>"
  };
  const TARGETS = '.cap-i,.sug-e,.cat-ico,.folder-ico,.vp-ico,#accBtn>span[aria-hidden],.sug-sec,.detail-label,.detail-hadith-title,.detail-isnad-label,.src-card-era,.src-card-more,.ask-cat-btn,.m-ai-badge,.m-act,.mc-btn,#modalTitle,.cat-intro,.qibla-block-title,.qibla-activate-btn,.qibla-btn,.loc-btn,.trad-loading,.prayer-empty,.m-err .m-av';
  // ── FORMES EN CÉRAMIQUE ── assets/icones/<nom>.webp ; les petites étiquettes gardent leur tracé, plus lisible
  const RELIEF = { "📖": "coran", "🕌": "sira", "⭐": "anbiya", "📜": "hadith", "⚖": "fiqh", "🌙": "aqida", "💎": "diamant", "🌿": "feuille", "🔗": "chaine", "🌟": "khatam", "✨": "eclat", "☝": "doigt", "💧": "goutte", "📿": "perles", "🤲": "dua", "🕋": "kaaba", "⛺": "tawaf", "🏮": "lanterne", "📚": "livres", "🗄": "bibliotheque", "🧭": "boussole", "👤": "personne", "📁": "dossier", "📂": "dossier" };
  // Questions de l'accueil dont le pictogramme n'illustrait pas le sujet
  const SUJET = { salat: 'tapis', zakat: 'pieces', sawm: 'lanterne', hajj: 'kaaba', prophet: 'sira' };
  const EN_RELIEF = '.cap-i,.sug-e,.sug-sec,.cat-ico,.folder-ico,#accBtn>span,#modalTitle';
  const forme = (el, e) => {
    if (!el.matches(EN_RELIEF)) return '';
    const sug = el.matches('.sug-e') && el.closest('.sug');
    if (sug && e === '🕋' && sug.dataset.arg === 'chahada') return 'hadith';
    return (sug && SUJET[sug.dataset.arg]) || RELIEF[e] || '';
  };
  const uri = {};
  const mask = e => uri[e] || (uri[e] = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'>${ICONS[e]}</svg>`)}")`);
  const LEAD = new RegExp('^(\\s*)(' + Object.keys(ICONS).join('|') + ')(\\uFE0F?)', 'u');

  function decorate() {
    document.querySelectorAll(TARGETS).forEach(el => {
      const first = [...el.childNodes].find(n => (n.nodeType === 3 ? n.data.trim() : !n.classList || !n.classList.contains('e-ico')));
      if (!first || first.nodeType !== 3) return;
      const m = LEAD.exec(first.data);
      if (!m) return;
      const s = document.createElement('span');
      s.className = 'e-ico'; s.textContent = m[2] + m[3];
      s.style.setProperty('--ico', mask(m[2]));
      const nom = forme(el, m[2]);
      if (nom) { s.classList.add('e-relief'); s.style.setProperty('--relief', `url("${new URL(`assets/icones/${nom}.webp`, document.baseURI)}")`); }
      first.data = first.data.slice(m[0].length);
      el.insertBefore(s, first); if (m[1]) s.before(m[1]);
    });
    // Cartes déjà cliquables au doigt : les rendre atteignables au clavier
    document.querySelectorAll('.src-card.clickable:not([tabindex])').forEach(c => { c.tabIndex = 0; c.setAttribute('role', 'button'); });
  }
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.src-card.clickable')) { e.preventDefault(); e.target.click(); }
  });
  const inner = document.getElementById('modalBody');
  new MutationObserver(list => {
    // Un écran intérieur s'ouvre toujours par son début
    if (list.some(m => m.target === inner)) inner.closest('.modal').scrollTop = 0;
    // Pendant l'écriture d'une réponse, il n'y a rien à décorer
    if (list.some(m => !(m.target.closest && m.target.closest('.m-ai-b')))) decorate();
  }).observe(document.body, { childList: true, subtree: true });
  decorate();

  // ── SCÈNE D'ACCUEIL ───────────────────────────────
  const stage = document.getElementById('stage'), scroller = document.getElementById('msgsWrap');
  if (!stage || !scroller) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const still = document.getElementById('etagere'), qi = document.getElementById('qi');
  const net = navigator.connection || {};
  const modest = () => window.nourLeger || calm.matches || net.saveData || /2g/.test(net.effectiveType || '') || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);

  // À l'ouverture, aucune ligne ne doit être coupée par le champ fixe : si l'une l'est,
  // le décor s'allonge juste assez pour la faire passer entière sous le pli.
  let snapped = 0;
  function snap() {
    if (!stage.offsetHeight || (qi && qi.value)) return;
    const box = scroller.getBoundingClientRect(), fold = box.height, range = document.createRange(), lines = [];
    document.querySelectorAll('.stage-text>*,.w-desc,.verify-pill,.cap-t,.cap-d').forEach(el => {
      if (el.matches('.seuil')) { for (const b of el.children) { const q = b.getBoundingClientRect(); lines.push([q.top - box.top + scroller.scrollTop - snapped, q.height]); } return; }
      range.selectNodeContents(el);
      for (const q of range.getClientRects()) if (q.width) lines.push([q.top - box.top + scroller.scrollTop - snapped, q.height]);
    });
    let push = 0;
    for (let i = 0; i < 8; i++) {
      const hit = lines.filter(([top, h]) => top + push < fold && top + push + h > fold).map(([top]) => fold - top);
      if (!hit.length) break;
      push = Math.ceil(Math.max(...hit)) + 1;
    }
    const b = document.getElementById('lire').getBoundingClientRect().bottom - box.top + scroller.scrollTop - snapped;
    if (push > 90 || (b <= fold && b + push > fold)) push = 0;      // jamais au prix de l'action principale
    if (push !== snapped) { snapped = push; stage.style.setProperty('--snap', push + 'px'); }
  }
  snap();
  new ResizeObserver(snap).observe(scroller);
  if (document.fonts) document.fonts.ready.then(snap);
  new MutationObserver(snap).observe(document.getElementById('tDesc'), { childList: true });

  // ── LE LIVRE DE L'ACCUEIL ── l'image fixe est toujours là ; la 3D, tirée de la même scène, la recouvre quand le navigateur est libre
  const etroit = matchMedia('(max-width:560px) and (orientation:portrait)');
  let view = null, essai = 0;
  const stop = () => { essai++; still.classList.remove('vif'); if (view) { const v = view; view = null; v.dispose(); v.toile.remove(); } };
  const enVue = () => { const r = still.getBoundingClientRect(), b = scroller.getBoundingClientRect(); return r.height > 0 && r.bottom > b.top + r.height * .5; };
  async function start() {
    if (view || modest() || !stage.offsetHeight) return; const moi = ++essai;
    try {
      const m = await import(new URL('coran.js', document.baseURI).href), v = await m.accueil(still, { echec: stop, murale: etroit.matches }); if (!v) return; if (moi !== essai) { v.dispose(); v.toile.remove(); return; }
      view = v; requestAnimationFrame(() => requestAnimationFrame(() => { if (view === v) still.classList.add('vif'); }));
      if (/3g/.test(net.effectiveType || '')) return; const i = await v.nette(); if (view === v) v.dalle(i);
    } catch (e) { console.error('[accueil]', e); stop(); }
  }
  // Où reprendre, et la prochaine prière si une ville est choisie
  async function situer() {
    try { if (!(lsLire('nour_coran', {}).p | 0)) return renderSeuil(); const m = await import(new URL('coran.js', document.baseURI).href), l = APP.lang; if (view) view.marquer((m.marquePage().p - 1) / 603); renderSeuil(); ouLire = await m.situation(l, L); renderSeuil(); } catch (e) {}
  }
  async function prier() { try { prochaine = APP_PRAYER.loc ? (await import(new URL('priere.js', document.baseURI).href)).prochaine(APP_PRAYER) : null; renderSeuil(); } catch (e) {} }
  window.nourAccueil = { depart: (l, h) => (view && enVue() ? view.depart(l, h) : null), get vue() { return view; } };
  addEventListener('nour-lecture', situer); addEventListener('nour-horaires', prier); addEventListener('nour-langue', situer);
  setInterval(() => { if (!document.hidden && stage.offsetHeight && APP_PRAYER.loc) prier(); }, 30000); document.addEventListener('visibilitychange', () => { if (!document.hidden && APP_PRAYER.loc) prier(); });
  // Le livre suit à peine le doigt ou la souris ; glisser vers le haut fait défiler la page
  const suivre = e => { if (!view) return; const r = still.getBoundingClientRect(); view.regarder((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); }, rendre = () => { if (view) view.regarder(0, 0); };
  still.addEventListener('pointermove', suivre); for (const t of ['pointerleave', 'pointerup', 'pointercancel']) still.addEventListener(t, rendre);
  etroit.addEventListener('change', () => { if (view) { stop(); start(); } });
  calm.addEventListener('change', () => (calm.matches ? stop() : start()));
  addEventListener('nour-leger', () => (modest() ? stop() : start()));
  const later = () => { const f = () => { prier(); start().then(situer); }; 'requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 600); };
  if (document.readyState === 'complete') later(); else addEventListener('load', later);
})();
