// coran-hybride.js — CORAN 04H, version hybride (essai, éteinte par défaut : NOUR_HYBRIDE=1). Lue par le serveur et par la page d'essai.
// Une citation exacte, reconnue sans aucun doute, laisse la place à la référence du verset : le programme affiche alors le mushaf, jamais les lettres de l'IA.
// Une citation altérée, incertaine ou ambiguë n'est jamais « corrigée » : elle part, et ce qui en dépend est retiré ou signalé (coran-sens.js).
// Rien ici n'écrit ni ne change un verset : le texte rendu est toujours copié, mot pour mot, du corpus contrôlé.

// ── LA MÊME LETTRE, DANS TOUTES LES ÉCRITURES ── Un motif par mot du mushaf : il accepte l'orthographe courante du mot (« الصلوٰة » = « الصلاة ») et rien d'autre.
const SIGNES = /[\u0610-\u061a\u0640\u064b-\u0652\u0656-\u065f\u06d6-\u06df\u06e0-\u06e4\u06e7-\u06ed\u08d0-\u08ff\u200b-\u200f\u2060-\u2069\ufeff\u00ad\u061c*_]/g;
const PLUS = { 'ٱ': 'ا', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٲ': 'ا', 'ٳ': 'ا', 'ى': 'ي', 'ی': 'ي', 'ې': 'ي', 'ے': 'ي', 'ک': 'ك', 'ڪ': 'ك', 'ہ': 'ه', 'ھ': 'ه', 'ە': 'ه', 'ۃ': 'ة', 'ۀ': 'ه', 'ؤ': 'W', 'ئ': 'Y', 'ء': 'H', 'ٔ': 'H', 'ٕ': 'H' };
const ecrit = m => (/[\ufb50-\ufdfc\ufe70-\ufefc]/.test(m) ? m.normalize('NFKC') : m).normalize('NFC').replace(/[\u0653]/g, '').replace(SIGNES, '').replace(/[^\u0621-\u064a]|[أإآؤئءى]/g, c => PLUS[c] ?? (/[\u0670\u06e5\u06e6\u0654\u0655]/.test(c) ? (c === '\u0670' ? 'i' : c === '\u06e5' ? 'u' : c === '\u06e6' ? 'y' : 'H') : ''));
function motif(o) {
  const c = [...o.normalize('NFC').replace(/[\u0640\u0653]/g, '')]; let r = '';
  const sous = k => { let j = k + 1, s = ''; while (j < c.length && /[\u064b-\u0655\u0670\u06d6-\u06ed]/.test(c[j])) s += c[j++]; return s; };
  for (let k = 0; k < c.length; k++) {
    const x = c[k], s = sous(k), fin = k + s.length + 1 >= c.length;
    if (x === '\u0670') { r += '[اi]?'; continue; } if (x === '\u06e5') { r += '[وu]?'; continue; } if (x === '\u06e6' || x === '\u06e7') { r += '[يy]?'; continue; } if (x === '\u06e8') { r += 'ن?'; continue; }
    if (x === '\u0654' || x === '\u0655') { r += '[HاWYوي]?'; continue; }
    if (/[\u064b-\u0652\u06d6-\u06ed]/.test(x)) continue;
    if (x === 'و' && s.includes('\u0670')) { r += '(?:وi|وا|iو|[وiا])'; k += s.length; continue; }
    if (x === 'ى' && s.includes('\u0670')) { r += '(?:يi|iي|[يiا])'; k += s.length; continue; }
    if (x === 'ا' && /[\u06df\u06e0\u0652]/.test(s)) { r += 'ا?'; continue; }
    if (x === 'و' && fin) { r += 'وا?'; continue; }
    if (x === 'ل' && s.includes('\u0651') && c[k + s.length + 1] === 'ه') { r += 'لi?'; continue; }
    if (x === 'ل' && s.includes('\u0651') && /^[ٱ]$|^[وفبك].?ٱ$/.test(c.slice(0, k).join('').replace(/[\u064b-\u0652]/g, '')) ) { r += /[ذت]/.test(c[k + s.length + 1]) ? 'ل' : 'لل?'; continue; }
    if (x === 'ء') { r += '[HاWYوي]?'; continue; } if (x === 'ؤ') { r += '[WوHا]'; continue; } if (x === 'ئ') { r += '(?:Y|ي|H)'; continue; }
    if (x === 'أ' || x === 'إ' || x === 'ٱ' || x === 'آ' || x === 'ا') { r += '(?:Hا|[اi][Hi]?)'; continue; }
    if (/[\u0621-\u064a]/.test(x)) r += PLUS[x] || x;
  }
  return r;
}

// ── VOYELLES ── Les signes écrits, lettre forte par lettre forte. Une voyelle absente ne dit rien ; une voyelle différente exclut.
const VOY = { '\u064e': 'a', '\u064f': 'u', '\u0650': 'i', '\u064b': 'A', '\u064c': 'U', '\u064d': 'I', '\u08f0': 'A', '\u08f1': 'U', '\u08f2': 'I', '\u0657': 'u', '\u0656': 'i', '\u0652': '0', '\u06e1': '0' };
function voyelles(m) {
  const r = []; for (const c of m.normalize('NFC').replace(/آ/g, 'ءَا')) { if (/[\u0621-\u063a\u0641-\u064a\u0671\u0654\u0655\u06a9\u06cc\u06c1\u06be\u066e]/.test(c)) { const l = /[أإؤئء\u0654\u0655]/.test(c) ? 'H' : c === 'ٱ' ? 'ا' : c === 'ى' || c === '\u06cc' ? 'ي' : c === '\u06a9' ? 'ك' : c === 'ة' || c === '\u06c1' || c === '\u06be' ? 'ه' : c; const p = r.at(-1); if (l === 'H' && p && /[\u0654\u0655]/.test(c)) { if ('اويه\u066e'.includes(p.l) && !p.v) { p.l = 'H'; continue; } const v = p.v; if ('اوي\u066e'.includes(p.l)) { p.l = 'H'; p.v = v; continue; } r.push({ l, v }); p.v = ''; continue; } r.push({ l, v: '' }); } else if (r.length && VOY[c]) r.at(-1).v = VOY[c]; else if (r.length && /[\u06e2\u06ed]/.test(c)) r.at(-1).v = r.at(-1).v.toUpperCase(); }
  return r;
}
export function voyellesContraires(lu, vrai) {
  const a = voyelles(lu), b = voyelles(vrai), fa = a.at(-1), fb = b.at(-1);
  for (const E of ['اويH\u066e', null]) for (const g of E ? ['durs'] : ['H', 'و', 'ي']) { const f = L => L.filter(x => (E ? !E.includes(x.l) : x.l === g)); const x = f(a), y = f(b); if (x.length !== y.length || x.some((m, i) => m.l !== y[i].l)) continue;
    for (let i = 0; i < x.length; i++) { const p = x[i].v, q = y[i].v; if (!p || !q || p === q) continue; if (x[i] === fa || y[i] === fb) { if (p === '0' || q === '0') continue; } if (g !== 'durs' && (p === '0' || q === '0')) continue; return true; } }
  return false;
}

export function creerHybride(G) {
  const { mots, plat, bords, motA, decoupe, groupes, ressemblances, rares, seuils } = G.interne, rang = []; { let n = -1, s = 0, a = 0; for (const m of mots) { if (m.s !== s || m.a !== a) { n++; s = m.s; a = m.a; } rang.push(n); } }
  const motifs = new Map(), de = o => { let x = motifs.get(o); if (!x) motifs.set(o, x = motif(o)); return x; };
  const refDe = (d, f) => `${mots[d].s}:${mots[d].a}${mots[f].a > mots[d].a ? '-' + mots[f].a : ''}`;
  /** Tous les endroits du mushaf où ces mots se lisent. sur : mêmes lettres (graphie courante admise), et aucune voyelle écrite ne contredit. */
  function situer(t) {
    const l = decoupe(t, 0), q = l.map(m => m.q).join(''), lu = l.map(m => ecrit(m.x)).join(''), R = []; if (!q || !lu) return R;
    for (let p = plat.indexOf(q), n = 0; p >= 0 && n < 400; p = plat.indexOf(q, p + 1), n++) {
      if (!bords[p] || !bords[p + q.length]) continue; let d = motA(p), f = d, s = mots[d].q.length; while (s < q.length && mots[f + 1]) s += mots[++f].q.length; if (s !== q.length || mots[f].s !== mots[d].s) continue;
      // Un mot sans lettre « forte » (إلى، أو، لا) n'a pas de squelette : il peut manquer ou dépasser au bord ; on ajuste, on ne devine pas
      const re = (a, b) => new RegExp('^' + mots.slice(a, b + 1).map(m => de(m.o)).join('') + '$'); let sur = null;
      for (const [x, y] of [[d, f], [d - 1, f], [d, f + 1], [d - 1, f + 1], [d - 2, f], [d, f + 2]]) { if (x < 0 || y >= mots.length || mots[x].s !== mots[d].s || mots[y].s !== mots[d].s) continue; if ((x < d && mots.slice(x, d).some(m => m.q)) || (y > f && mots.slice(f + 1, y + 1).some(m => m.q))) continue; if (re(x, y).test(lu)) { sur = [x, y]; break; } }
      const [a, b] = sur || [d, f]; let voy = !!sur; if (sur && l.length === b - a + 1 && l.some((m, i) => { const u = /^.?[أإ]/.exec(m.x)?.[0].slice(-1), v = /^.?[أإ]/.exec(mots[a + i].o.replace(/[\u064b-\u0652]/g, ''))?.[0].slice(-1); return u && v && u !== v; })) voy = false;
      if (sur && /[\u064b-\u0650]/.test(t)) { const M = mots.slice(a, b + 1).filter(m => /[\u0621-\u064a]/.test(m.o)); if (M.length === l.length) { if (l.some((m, i) => voyellesContraires(m.x, M[i].o))) voy = false; } else { let j = 0; for (let i = 0; i < l.length && voy; i++) { if (M[j] && M[j].q === l[i].q) { if (voyellesContraires(l[i].x, M[j].o)) voy = false; j++; } else { let z = ''; while (M[j] && z.length < l[i].q.length) z += M[j++].q; } } } }
      R.push({ ref: refDe(a, b), rang: rang[a], a, b, sur: !!sur, voy });
    }
    return R;
  }
  /** Les mots officiels d'un endroit, copiés du corpus */
  const officiel = x => mots.slice(x.a, x.b + 1).map(m => m.o).join(' ');
  /** Une citation certaine : { ref, a, b }, ou null. Un seul verset possible, trois mots au moins (deux si elle est rare et annoncée). */
  function certaine(t, mini = 3) {
    const l = decoupe(t, 0); if (l.length < mini || l.map(m => m.q).join('').length < 6) return null; const L = situer(t), S = L.filter(x => x.voy); if (!S.length) return null; return new Set(S.map(x => x.ref)).size === 1 && L.every(x => x.ref === S[0].ref || !x.sur) ? S[0] : null;
  }

  // ── LES CITATIONS D'UN LIVRE ── Chaque passage du Coran, exact, altéré ou coupé, est mis à part AVANT l'envoi : l'IA ne reçoit que des repères.
  const couper = (t, s) => groupes(decoupe(t, 0), t).flatMap(s);
  // « سبحان الله » dit trois fois reste ce qu'il est dit une fois : la répétition seule ne fait pas un verset
  const unefois = g => { for (let p = 1; p <= 8 && 2 * p <= g.length; p++) if (g.every((m, i) => i < p || m.q === g[i - p].q)) return g.slice(0, p); return g; };
  /** Les suites qui ressemblent à un verset, exactes ou non : [début, fin] */
  const proches = t => couper(t, g => [...ressemblances(g, 'ar').filter(([a, b, m]) => m === 'exacte' || rares(g.slice(a, b), 32).length), ...rares(g, seuils.seul).filter(([a, b]) => b - a > 3)].map(([a, b]) => [g[a].i, g[b - 1].f]));
  /** La part de ces mots qui se lit, à peu près, dans un même passage du mushaf */
  const part = t => { const l = decoupe(t, 0); if (!l.length) return 0; const pris = new Set(); for (const [a, b] of [...ressemblances(l, '', true), ...(l.length > 2 ? rares(l, seuils.voyelles) : [])]) for (let i = a; i < b; i++) pris.add(i); return pris.size / l.length; };
  const ANNONCE = /(?:قال|يقول|وقال|فقال|قول|قوله|بقوله|كقوله|لقوله|وقوله|قولُه)\s+(?:الله\s+|ربنا\s+|ربكم\s+|الحق\s+)?(?:تعالى|سبحانه(?:\s+وتعالى)?|عز\s+وجل|جل\s+(?:وعلا|ثناؤه|ذكره)|تبارك\s+وتعالى)\s*(?:في[^:«"﴿{]{0,40})?[:،]?\s*$|(?:قال|يقول)\s+الله\s*[:،]?\s*$|(?:في\s+)?(?:القرآن|التنزيل|الآية|آية)\s*:?\s*$/;
  const nu = t => t.replace(/[\u064b-\u065f\u0670\u06d6-\u06ed]/g, '');
  /** zones(t, { pres : verset commenté « 2:255 », accolades : ce livre écrit le Coran entre { } }) → [{ a, b, ref, sur }] : ref vide si le verset n'est pas certain, sur : mêmes lettres que le mushaf */
  function zones(t, { pres = '', accolades = true, tout = false, deja = [] } = {}) {
    const Z = [], libre = (a, b) => !Z.some(x => a < x.b && b > x.a), mettre = (a, b) => { for (let i = Z.length - 1; i >= 0; i--) if (Z[i].a < b && Z[i].b > a) { a = Math.min(a, Z[i].a); b = Math.max(b, Z[i].b); Z.splice(i, 1); } Z.push({ a, b }); };
    // Entre ses signes, une citation forme un tout
    for (const m of t.matchAll(accolades ? /\{([^{}]+)\}|﴿([^﴿﴾]+)﴾|﴾([^﴿﴾]+)﴿/g : /﴿([^﴿﴾]+)﴾|﴾([^﴿﴾]+)﴿/g)) { const x = m[1] || m[2] || m[3]; if (m[0][0] !== '{' ? decoupe(x, 0).length : decoupe(x, 0).length && (tout || situer(x).length || part(x) >= .5)) mettre(m.index, m.index + m[0].length); }
    // Entre guillemets après « قال تعالى », de même
    for (const m of t.matchAll(/[«"“(\[]([^«»"“”()\[\]\n]+)[»"”)\]]/g)) if (decoupe(m[1], 0).length > 1 && libre(m.index, m.index + m[0].length)) { const dit = ANNONCE.test(nu(t.slice(Math.max(0, m.index - 90), m.index))), p = part(m[1]); if (dit ? p >= .3 || situer(m[1]).length : decoupe(m[1], 0).length > 3 && p >= .75) mettre(m.index + (m[0][0] === '(' || m[0][0] === '[' ? 1 : 0), m.index + m[0].length - (/[)\]]$/.test(m[0]) ? 1 : 0)); }
    for (const x of deja) if (libre(x.a, x.b)) Z.push({ a: x.a, b: x.b });
    for (const [a, b] of proches(t)) { if (!Z.some(x => x.a <= a && x.b >= b)) { if (libre(a, b)) Z.push({ a, b, nu: 1 }); else if (!Z.some(x => a < x.b && b > x.a && /[{﴿﴾«"“]/.test(t[x.a]))) mettre(a, b); } }
    // Un verset coupé par des gloses entre parenthèses : chaque morceau est mis à part, la glose reste dans le texte
    const sans = G.interne.neutre(t).replace(/\(([^()\n]{1,80})\)/g, (m, x) => (decoupe(x, 0).length && part(x) >= .6 ? m : ' '.repeat(m.length)));
    if (sans !== t) for (const [a, b] of proches(sans)) { if (b - a < 2 || sans.slice(a, b) === t.slice(a, b)) continue; for (let i = Z.length - 1; i >= 0; i--) if (Z[i].a < b && Z[i].b > a && !/[{﴿﴾«"“]/.test(t[Z[i].a])) Z.splice(i, 1); let d = a; const poser = f => { const l = decoupe(sans.slice(d, f), d); if (l.length && libre(l[0].i, l.at(-1).f)) Z.push({ a: l[0].i, b: l.at(-1).f, morceau: 1 }); }; for (const m of t.slice(a, b).matchAll(/\([^()\n]{1,80}\)|\.{2,}|…|<[^<>\n]{1,12}>|\||\n\s*[\d٠-٩]{1,3}[.)-](?=\s)/g)) { if (sans.slice(a + m.index, a + m.index + m[0].length).trim()) continue; poser(a + m.index); d = a + m.index + m[0].length; } poser(b); }
    // Annoncé sans guillemets : la suite, jusqu'à la ponctuation, si elle ressemble au mushaf
    for (const m of nu2(t)) if (libre(m.a, m.a + 1)) { const f = t.slice(m.a).search(/[.؟!:؛\n{﴿«"“(]|$/), x = t.slice(m.a, m.a + f), l = decoupe(x, m.a); if (l.length < 3) continue; const R = [...ressemblances(l, '', true), ...rares(l, seuils.voyelles)].filter(r => r[0] <= 2); if (R.length) { const e = Math.max(...R.map(r => r[1])); if (libre(l[0].i, l[e - 1].f)) Z.push({ a: l[0].i, b: l[e - 1].f }); } }
    // Après la fin d'une ligne ou d'un guillemet, un mot pris à la phrase suivante lui est rendu
    for (const z of Z) { if (/[{﴿﴾«"“]/.test(t[z.a])) continue; const x = t.slice(z.a, z.b); for (const m of [...x.matchAll(/[»"”)\]﴾}]\s*|\n\s*/g)].reverse()) { const u = decoupe(x.slice(0, m.index), 0), v = decoupe(x.slice(m.index + m[0].length), 0); if (!u.length || !v.length || v.length > 8 || (v.length > 2 && situer(x.slice(m.index + m[0].length)).length)) continue; if (situer(x.slice(0, m.index)).length ? !situer(x.replace(/[^\u0600-\u06ff\s]/g, ' ')).length : !suit(u, v, Math.min(2, v.length))) { z.b = z.a + m.index + (/[»"”﴾}]/.test(m[0][0]) ? 1 : 0); break; } } }
    Z.sort((x, y) => x.a - y.a); for (const z of Z) { Object.assign(z, numero(t.slice(z.a, z.b), pres, t.slice(z.b, z.b + 60))); if ((z.nu || z.morceau) && z.ref && z.ref !== pres && decoupe(t.slice(z.a, z.b), 0).length < 6) z.ref = ''; } return Z;
  }
  function* nu2(t) { for (const m of t.matchAll(/تَ?عَ?ا?لَ?[\u064b-\u0655\u0670]*[ىي][\u0670]?\s*[:،]?\s+|سبحانه\s*[:،]?\s+|و?ج[\u064b-\u0655]*ل[\u064b-\u0655]*\s*[:،]\s*/g)) { const b = m.index + m[0].length; if (ANNONCE.test(nu(t.slice(Math.max(0, b - 90), b)))) yield { a: b }; } }
  // Un numéro n'est donné que s'il est certain : un seul verset possible, ou un seul tout près du verset commenté. Un ou deux mots seuls ne prouvent rien.
  function numero(x, pres, apres = '') {
    const L = situer(x).filter(y => y.voy), l = decoupe(x, 0).length, R = [...new Map(L.map(y => [y.ref, y])).values()], ok = y => ({ ref: y.ref, sur: 1, a0: y.a, b0: y.b }); if (!R.length) return { ref: '' };
    const d = /^(\d+):(\d+)$/.exec(pres); if (d) { const P = R.filter(y => { const [s, a] = y.ref.split(/[:-]/).map(Number); return s === +d[1] && Math.abs(a - d[2]) <= 6; }), I = P.filter(y => y.ref === pres); if (I.length === 1) return ok(I[0]); if (P.length === 1 && l > 2) return ok(P[0]); if (P.length) return { ref: '', sur: 1 }; }
    if (R.length === 1 && situer(nu(x)).filter(y => y.sur).every(y => y.ref === R[0].ref) && (l > 3 || (l > 2 && decoupe(x, 0).map(m => m.q).join('').length > 7))) return ok(R[0]);
    return { ref: '', sur: 1 };
  }
  const suit = G.interne.suit;
  /** Une citation coupée par des paragraphes : accolades ouvertes dans l'un, fermées dans l'autre, ou verset écrit d'un bloc à l'autre. Rend, par paragraphe, les morceaux à garder en arabe */
  function aCheval(T, accolades = true) {
    const D = [], R = []; let t = ''; for (const x of T) { D.push(t.length); t += x + '\n'; }
    const poser = (a, b) => { const L = T.map((x, i) => i).filter(i => D[i] < b && D[i] + T[i].length > a); if (L.length > 1) for (const i of L) { const p = { a: Math.max(0, a - D[i]), b: Math.min(T[i].length, b - D[i]) }; if (p.b > p.a && decoupe(T[i].slice(p.a, p.b), 0).length) (R[i] ||= []).push(p); } };
    for (const m of t.matchAll(accolades ? /\{([^{}]{1,1200})\}|﴿([^﴿﴾]{1,1200})﴾|«([^«»]{1,1200})»/g : /﴿([^﴿﴾]{1,1200})﴾/g)) if (/\n/.test(m[0]) && part(m[1] || m[2] || m[3]) >= .5) poser(m.index, m.index + m[0].length);
    // D'un paragraphe à l'autre, sans signe : la fin de l'un et le début du suivant se lisent ensemble
    for (let i = 0; i + 1 < T.length; i++) { const u = decoupe(T[i], 0).slice(-12), v = decoupe(T[i + 1], 0).slice(0, 12); if (!u.length || !v.length) continue; const j = [...u, ...v], q = u.length; if (/[.!؟?}﴾»"”)\]][\s*_.،]*$/.test(T[i])) continue; for (const [a, b] of [...ressemblances(j, 'ar'), ...rares(j, seuils.seul)]) if (a < q && b > q && suit(u, v, b - q)) { (R[i] ||= []).push({ a: u[a].i, b: u.at(-1).f }); (R[i + 1] ||= []).push({ a: v[0].i, b: v[b - q - 1].f }); } }
    return R;
  }
  // ── UNE RÉPONSE ── La citation exacte que l'IA a recopiée laisse la place au repère [[2:255]] : l'app affiche le mushaf et l'édition publiée, la phrase reste entière.
  // Une seule citation douteuse, altérée ou ambiguë dans la ligne : rien n'est remplacé, la ligne part. La « traduction » écrite par l'IA juste à côté du repère s'efface : l'app en donne une publiée.
  function remplacer(t, retraits) {
    if (retraits.some(x => ['fautive', 'coupee', 'reference'].includes(x[2]))) return null;
    const AR = retraits.filter(x => decoupe(t.slice(x[0], x[1]), 0).length).sort((a, b) => a[0] - b[0]); if (!AR.length) return null; const P = [];
    for (const [a0, b0] of AR) { let a = a0, b = b0; const G1 = '«"“„‹「『﴿﴾{(*[', F1 = '»"”“›」』﴾﴿})*]';
      const l = decoupe(t, 0).filter(m => m.f > a && m.i < b); a = l[0].i; b = l.at(-1).f;
      // la suite arabe entière, jusqu'aux guillemets ou à une autre écriture
      const g = groupes(decoupe(t, 0), t).find(g => g.some(m => m.i >= a && m.f <= b)); if (!g) return null; let k0 = g.findIndex(m => m.f > a), k1 = g.length - 1 - [...g].reverse().findIndex(m => m.i < b);
      const net = (x, y) => /[«»"“”„‹›「」『』﴿﴾{}()[\]*:：]/.test(t.slice(x, y)); while (k0 > 0 && !net(g[k0 - 1].f, g[k0].i)) k0--; while (k1 < g.length - 1 && !net(g[k1].f, g[k1 + 1].i)) k1++;
      a = g[k0].i; b = g[k1].f; if (P.some(x => a < x.b && b > x.a)) continue; const x = t.slice(a, b), apres = /^[^\p{L}\n]{0,8}(?:\p{L}+['’\s]*){0,3}\s*(\d{1,3})\s?[:：]\s?(\d{1,3})(?:\s?[-–]\s?(\d{1,3}))?\s*[)\]]?/u.exec(t.slice(b, b + 60));
      const S = situer(x).filter(y => y.voy), ref = certaine(x)?.ref || (apres && S.find(y => y.ref === `${apres[1]}:${apres[2]}${apres[3] ? '-' + apres[3] : ''}`)?.ref); if (!ref) return null;
      while (a > 0 && /[«"“„‹「『﴿﴾{*]/.test(t[a - 1]) || a > 1 && /\s/.test(t[a - 1]) && /[«﴿﴾{]/.test(t[a - 2])) a--; while (b < t.length && /[»"”“›」』﴾﴿}*]/.test(t[b]) || b + 1 < t.length && /\s/.test(t[b]) && /[»﴾﴿}]/.test(t[b + 1])) b++; P.push({ a, b, ref }); }
    let r = '', k = 0; for (const x of P.sort((x, y) => x.a - y.a)) { r += t.slice(k, x.a) + `[[${x.ref}]]`; k = x.b; } r += t.slice(k); r = r.replace(/(\[\[\d[\d:-]*\]\])(\s*\(?[^«"“\n()]{0,24}\)?\s*[:—–-]?\s*)[«"“][^»”"\n]{4,600}[»”"]/g, '$1$2');
    return r;
  }
  /** Une citation entre parenthèses ou guillemets que la protection commune n'a pas vue : annoncée, ou recopiée en entier du mushaf */
  function citees(t, connu) {
    const R = []; for (const m of t.matchAll(/[«"“(\[﴿]([^«»"“”()\[\]﴿﴾\n]+)[»"”)\]﴾]/g)) { const l = decoupe(m[1], 0); if (l.length < 3) continue; const dit = ANNONCE.test(nu(t.slice(Math.max(0, m.index - 90), m.index))), exact = l.length > 3 && situer(m[1]).some(x => x.sur); if ((dit ? part(m[1]) >= .3 : exact) && !connu?.(m[1])) R.push([m.index + 1, m.index + m[0].length - 1]); } return R;
  }
  /** Un verset écrit sur plusieurs lignes qui se suivent, recopié exactement : le repère à la première ligne, rien aux autres. Rend les lignes, ou les mêmes si rien n'est certain. */
  function assembler(T) {
    const R = [...T], tete = t => /^\s*(?:(?:[>*•–-]|\d{1,3}[.)])\s+)*/.exec(t)[0], seul = t => decoupe(t, 0).length && !/[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Han}\p{Script=Bengali}\p{Script=Devanagari}]{2}|\[\[|\|/u.test(t);
    for (let i = 0; i < T.length; i++) {
      if (!decoupe(T[i], 0).length) continue; const c = /^(.*[:：]\s*)(\S.*)$/.exec(T[i]), E = [[tete(T[i]), T[i].slice(tete(T[i]).length)]]; if (c && decoupe(c[2], 0).length) E.unshift([c[1], c[2]]); let fait = 0;
      for (const [debut, x0] of E) { if (fait || !seul(x0)) continue; let x = x0, bon = null; const L = [i]; for (let j = i + 1; j < T.length && L.length < 14; j++) { if (!T[j].trim()) { if (j - L.at(-1) > 1) break; continue; } const y = T[j].slice(tete(T[j]).length); if (!seul(y)) break; x += ' ' + y; L.push(j); if (!situer(x.replace(/[^\u0600-\u06ff\s]/g, ' ')).length) break; const z = certaine(x.replace(/[«»"“”﴿﴾(){}.،]/g, ' '), 5); if (z?.voy) bon = { ref: z.ref, L: [...L] }; } if (bon) { R[i] = `${debut}[[${bon.ref}]]`; for (const j of bon.L.slice(1)) R[j] = ''; fait = bon.L.at(-1); } }
      if (fait) i = fait;
    }
    return R;
  }
  return { citees, assembler, remplacer, situer, officiel, certaine, rang, refDe, zones, numero, proches, part, unefois, aCheval };
}
export { ecrit as formeEcrite, motif as motifMot };
