// Menu de vérification du Coran. Version d'essai privée seulement : ajouté par outils/coran-protection/apercu.py, jamais par deployer.py.
// Exemples écrits ici, sans IA. Aucun verset n'est recopié : tous viennent du corpus contrôlé de l'app.
const COMMIT = '@@COMMIT@@', VERSION = '@@VERSION@@', $ = (s, d = document) => d.querySelector(s), attendre = ms => new Promise(o => setTimeout(o, ms));
const quand = async (s, ms = 20000) => { for (let t = 0; t < ms; t += 200) { const e = $(s); if (e && e.getClientRects().length) return e; await attendre(200); } return null; };
const verset = async r => (await (await import('/coran.js')).passage(r, 'fr')).versets[0].arabe;
function exemple(q, r) {
  const T = '[Exemple d’essai] ' + q; if (!STORE.recents.some(x => x.q === T)) { STORE.recents.unshift({ q: T, t: Date.now() }); localStorage.setItem('nour_recents', JSON.stringify(STORE.recents)); }
  let l = []; try { l = JSON.parse(localStorage.getItem('nour_reponses')) || []; } catch (e) {} localStorage.setItem('nour_reponses', JSON.stringify([{ q: T, r, l: 'fr', t: Date.now(), tr: {} }, ...l.filter(x => x.q !== T)])); rouvrir(T);
}
const VALIDE = 'Texte écrit à la main pour cet essai, sans IA.\n\nLa réponse donne seulement une référence. L’app pose elle-même le verset du mushaf et l’édition publiée de son sens :\n\n[[94:5-6]]\n\nSource du commentaire : (nour:sadi/94:5)\n';
const LISTE = [
  ['Coran en 3D', 'Ouvre le livre fermé, puis tourne une page.', () => menuCoran()],
  ['Al-Fatiha', 'Sourate 1, avec sa basmala numérotée.', () => menuCoran('1:1')],
  ['Al-Baqara', 'Sourate 2, première page.', () => menuCoran('2:1')],
  ['Verset 52:37', 'Le petit sin est dessiné sous le mot, comme dans la version 3.0.', () => menuCoran('52:37')],
  ['Page avec beaucoup de signes', 'Pauses, prolongations et petites lettres.', () => menuCoran('2:211')],
  ['Mémoriser', 'La rubrique complète. Rien ne quitte ce téléphone.', () => menuMemoire()],
  ['Ancien prêche protégé', 'Un verset recopié à la main, donc non contrôlé, y est remplacé par un avis.', ancienPreche],
  ['Réponse avec une référence valide', 'Verset posé par l’app, pas par une IA.', () => exemple('une référence valide', VALIDE)],
  ['Citation bloquée', 'Un avis remplace la citation. Le texte fautif n’est jamais montré.', async () => exemple('une citation bloquée', `Texte écrit à la main pour cet essai, sans IA.\n\nAllah dit : « ${await verset('112:1')} »\n\nCette citation a été recopiée au lieu d’être demandée par sa référence : l’app la retire, même si elle est juste.\n\nUne référence qui n’existe pas est retirée aussi : [[2:287]]\n`)],
  ['Explication d’un savant', 'As-Sa‘di, sourate 112, dans la bibliothèque.', () => menuLivres('sadi/112:1')],
  ['Traduction', 'Traduction publiée de la page, avec son édition.', async () => { menuCoran('112:1'); (await quand('.cr-bas [data-cr=traduire]'))?.click(); }],
  ['PDF de démonstration', 'Prépare le PDF de la réponse valide.', async () => { exemple('une référence valide', VALIDE); await attendre(1800); $('.m-pdf')?.click(); }]
];
// Version B : réponses structurées SIMULÉES, écrites ici. Aucun modèle n'est appelé.
const mur = async (q, blocs, suite = '') => { const S = await import('/essai-coran/reponse-structuree.js'), comptes = (await (await fetch('/assets/coran/index.json')).json()).sourates.map(s => s.v), reference = x => { const r = /^(\d+):(\d+)(?:-(\d+))?$/.exec(x); return !!r && +r[1] >= 1 && +r[1] <= 114 && +r[2] >= 1 && +(r[3] || r[2]) >= +r[2] && +(r[3] || r[2]) <= comptes[r[1] - 1]; };
  const v = S.valider({ blocs }, { reference, lang: 'fr' }), t = S.assembler(v.blocs, { mots: { lecture_differente: 'À vérifier par un spécialiste des lectures du Coran.' } }); exemple(q, t + suite + (v.refus.length ? `\n\nMorceaux refusés avant affichage : ${v.refus.map(x => x.raison).join(', ')}.` : '\n\nAucun morceau refusé.')); };
if (VERSION === 'B') LISTE.push(
  ['Réponse structurée simulée', 'Une case « référence », jamais de case pour le texte du verset.', () => mur('une réponse structurée simulée', [{ type: 'explication', texte: 'Réponse simulée, écrite à la main. Le verset n’est donné que par son numéro :' }, { type: 'coran', sourate: 94, verset: 5, fin: 6 }, { type: 'question', texte: 'Veux-tu lire la sourate entière ?' }])],
  ['Morceaux refusés', 'Un texte arabe glissé dans une case, une sourate qui n’existe pas.', async () => mur('des morceaux refusés', [{ type: 'explication', texte: 'Réponse simulée : trois morceaux fautifs ont été préparés exprès.' }, { type: 'coran', sourate: 112, verset: 1, fin: null, texte: await verset('112:1') }, { type: 'coran', sourate: 115, verset: 1, fin: null }, { type: 'explication', texte: await verset('112:1') + ' ' + await verset('112:2') }])],
  ['Autre lecture du Coran', 'Renvoyée au spécialiste, sans être dite fausse.', () => exemple('une autre lecture', 'Texte écrit à la main pour cet essai, sans IA.\n\nقرأ نافع: مَلِكِ يَوْمِ الدِّينِ، بغير ألف.\n\nL’app n’a que le mushaf de Hafs : elle ne juge pas cette lecture.')]
);
async function ancienPreche() {
  const G = await import('/imam-garde.js'), D = await import('/imam-document.js'), id = 'essaicoran', corps = Object.fromEntries(D.TOUTES.map(s => [s, []]));
  corps[D.TOUTES[1]] = [{ k: 'texte', x: 'Exemple d’essai, écrit sans IA. Allah dit : « ' + await verset('2:153') + ' »' }];
  await G.garder({ id, lang: 'fr', titre: 'Exemple d’essai', sujet: 'La patience', public: 'tous', contexte: '', date: '2026-12-25', duree: 15, rythme: 'normal', corps, refs: {}, maj: Date.now(), cree: Date.now() });
  entrer('imam'); (await quand('[data-im=entrer]'))?.click(); await attendre(900); $('.im-portes button')?.click(); (await quand(`[data-im=ouvrir][data-id=${id}]`))?.click();
}
async function controler(z) {
  z.textContent = 'Contrôle en cours…';
  try {
    const { TEXTE } = await import('/coran-empreintes.js'), hex = async o => [...new Uint8Array(await crypto.subtle.digest('SHA-256', o))].map(x => x.toString(16).padStart(2, '0')).join('');
    const bons = (await Promise.all(TEXTE.map(async (h, i) => await hex(await (await fetch(`/assets/coran/texte/${String(i + 1).padStart(2, '0')}.json`, { cache: 'no-store' })).arrayBuffer()) === h))).filter(Boolean).length;
    // Une voyelle changée en mémoire seulement : le résultat est compté, le texte n'est ni montré ni gardé
    const m = await import('/coran.js'), v = await verset('2:201'), i = v.search(/[\u064e\u0650]/), faux = v.slice(0, i) + (v[i] === '\u064e' ? '\u0650' : '\u064e') + v.slice(i + 1), r = await m.proteger('Allah dit : « ' + faux + ' »', 'fr', '—');
    z.textContent = `${bons === 31 ? '✓' : '✗'} ${bons} fichiers du Coran sur 31 identiques à la référence. ${r.retires && !r.texte.includes(faux) ? '✓ Une voyelle changée exprès est bien bloquée.' : '✗ L’altération d’essai n’est pas bloquée.'}`;
  } catch (e) { z.textContent = '✗ Contrôle impossible : ' + e.message; }
}
const css = document.createElement('style'); css.textContent = `.v3{position:fixed;right:10px;bottom:150px;z-index:240;border:0;border-radius:22px;background:#7A2E1D;color:#fff;font:600 .9rem/1.2 inherit;padding:0 16px;height:44px;box-shadow:0 3px 10px #0004}
.v3-f{position:fixed;inset:0;z-index:260;background:#FCFBF9;color:#211F1B;overflow:auto;padding:16px max(16px,calc(50vw - 300px)) 40px;font-size:1rem;line-height:1.45}.v3-f[hidden]{display:none}.v3-f h2{font-size:1.35rem;margin:8px 0}.v3-f p{margin:6px 0 14px}
.v3-f button{display:block;width:100%;min-height:52px;text-align:start;border:1px solid #C9C2B4;border-radius:12px;background:#fff;color:inherit;font:inherit;padding:12px 14px;margin:0 0 10px}.v3-f button b{display:block}.v3-f button.x{width:auto;background:#1F4A3A;color:#fff;border:0}.v3-f output{display:block;background:#EFEBE1;border-radius:12px;padding:12px 14px;margin:0 0 16px}`; document.head.append(css);
const b = document.createElement('button'), f = document.createElement('section'); b.className = 'v3'; b.type = 'button'; b.textContent = 'Vérifier'; f.className = 'v3-f'; f.hidden = true; f.lang = 'fr'; f.dir = 'ltr'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'Vérification');
f.innerHTML = `<button type="button" class="x">Fermer</button><h2>Vérification du Coran, version ${VERSION}</h2><p>Version d’essai privée. L’IA est coupée ; les exemples sont écrits à la main. Code testé : ${COMMIT}.</p><button type="button" class="c"><b>Contrôler les 31 fichiers</b></button><output aria-live="polite">Pas encore lancé.</output>${LISTE.map(([t, d], i) => `<button type="button" data-i="${i}"><b>${i + 1}. ${t}</b>${d}</button>`).join('')}<p>« Retour » ramène à l’accueil ; « Vérifier » rouvre cette liste.</p>`;
const fermer = () => { f.hidden = true; b.focus({ preventScroll: true }); };
b.onclick = () => { f.hidden = false; f.scrollTop = 0; $('.x', f).focus({ preventScroll: true }); }; $('.x', f).onclick = fermer; $('.c', f).onclick = () => controler($('output', f));
f.addEventListener('click', e => { const x = e.target.closest('[data-i]'); if (x) { fermer(); Promise.resolve(LISTE[x.dataset.i][2]()).catch(e => console.error('[essai]', e)); } }); f.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } });
document.body.append(b, f);
