// coran-garde.js — La protection commune des citations du Coran. Lue par le serveur (api/_coran.js) et par la page.
// Règle : une IA ne fournit qu'une RÉFÉRENCE ([[2:255]] ou [QURAN:2:255]). Le texte arabe d'un verset vient toujours du corpus protégé.
// Tout ce qui est écrit ou présenté comme du Coran sans passer par une référence est retiré, même exact : ici, « exact » ne se devine pas.
// L'écriture simplifiée ci-dessous sert à RECONNAÎTRE un passage. Elle n'est jamais affichée, et ne prouve jamais qu'une voyelle est juste.

// ── LES HUIT SORTES DE CONTENU ── (attribut data-contenu à l'écran ; champ « sorte » ici)
export const SORTES = { coran: 'texte coranique arabe, tiré du corpus protégé', sens: 'traduction du sens, éditeur nommé', tafsir: 'commentaire d’un savant', citation: 'citation du Coran telle que l’écrit un ouvrage', savant: 'parole d’un savant', hadith: 'hadith du recueil contrôlé', question: 'texte écrit par la personne', ia: 'explication écrite par l’IA' };

// ── ÉCRITURE SIMPLIFIÉE, POUR RECONNAÎTRE ──
const INVISIBLES = '\\u00ad\\u034f\\u061c\\u200b-\\u200f\\u2060-\\u2064\\ufeff', LETTRE = '\\u0620-\\u065f\\u066e-\\u06d3\\u06d5-\\u06dc\\u06df-\\u06ed\\u06fa-\\u06ff\\u0750-\\u077f\\u0870-\\u08ff\\ufb50-\\ufd3d\\ufd50-\\ufdf9\\ufdfc\\ufe70-\\ufefc';
const MOT = new RegExp(`[${LETTRE}](?:[${LETTRE}${INVISIBLES}*_]*[${LETTRE}])?`, 'g'), SANS = new RegExp(`[${INVISIBLES}*_]`, 'g'), ARABE = new RegExp(`[${LETTRE}]`);
const MEMES = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ٲ': 'ا', 'ٳ': 'ا', 'ى': 'ي', 'ی': 'ي', 'ې': 'ي', 'ے': 'ي', 'ک': 'ك', 'ڪ': 'ك', 'ہ': 'ه', 'ھ': 'ه', 'ۃ': 'ه', 'ۀ': 'ه', 'ة': 'ه', 'ە': 'ه' };
const lie = s => (/[\ufb50-\ufdfc\ufe70-\ufefc]/.test(s) ? s.normalize('NFKC') : s).replace(SANS, '');
// Sans voyelles, sans hamza, sans lettres d'allongement : le mushaf et l'orthographe courante se rejoignent
export const squelette = m => lie(m).replace(/[^\u0621-\u064a\u0671-\u06d5]/g, '').replace(/[أإآٱٲٳىیېےکڪہھۃۀةە]/g, c => MEMES[c]).replace(/[اويءؤئ]/g, '').replace(/ل+/g, 'ل');

// ── VOYELLES ── (repris de la phase 4F.2) pour refuser une formule courante écrite avec une voyelle contraire au mushaf
const VOYELLES = { '\u064e': 'a', '\u064f': 'u', '\u0650': 'i', '\u064b': 'A', '\u064c': 'U', '\u064d': 'I', '\u0652': '0', '\u06e1': '0', '\u0651': 'w', '\u0657': 'A', '\u065e': 'U', '\u0656': 'I', '\u08f0': 'A', '\u08f1': 'U', '\u08f2': 'I' };
const lettres = mot => { const r = []; for (const c of lie(mot).normalize('NFC')) { if (/[\u0621-\u063a\u0641-\u064a\u0671\u06cc\u06a9]/.test(c)) r.push({ l: MEMES[c] || { 'ؤ': 'و', 'ئ': 'ي' }[c] || c, v: '' }); else if (VOYELLES[c] && r.length) { const x = r.at(-1); if (!x.v.includes(VOYELLES[c])) x.v = [...x.v + VOYELLES[c]].sort().join(''); } } return r; };
const muette = x => /[اويء]/.test(x.l) && !x.v.replace('0', '');
// Vrai si un signe écrit contredit celui du mushaf. La voyelle finale n'est pas jugée : elle suit la place du mot dans la phrase, ou tombe à l'arrêt.
export function contredit(lu, vrai) {
  const a = lettres(lu), b = lettres(vrai); let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i].l !== b[j].l) { if (muette(a[i])) { i++; continue; } if (muette(b[j])) { j++; continue; } return true; }
    const x = a[i].v.replace(/[0w]/g, ''), y = b[j].v.replace(/[0w]/g, ''), fin = i === a.length - 1 || j === b.length - 1;
    if (!fin && ((x && y && x !== y) || (x && !y && b[j].v.includes('0')) || (a[i].v.includes('0') && y && !/[اوي]/.test(b[j].l)))) return true;
    if (fin && x && y && x !== y && !lu.includes('\u0640')) return true;
    i++; j++;
  }
  return a.slice(i).some(x => !muette(x)) || b.slice(j).some(x => !muette(x));
}

// Expressions de tous les jours qui se lisent aussi dans le Coran : permises hors d'une citation, si aucune voyelle ne contredit le mushaf
const COURANTES = ['بسم الله الرحمن الرحيم', 'بسم الله', 'الحمد لله رب العالمين', 'الحمد لله', 'لا إله إلا الله', 'لا إله إلا هو', 'محمد رسول الله', 'رسول الله', 'إن شاء الله', 'ما شاء الله', 'سبحان الله', 'رضي الله عنهم', 'رضي الله عنه', 'صلى الله عليه', 'والله أعلم', 'إنا لله وإنا إليه راجعون', 'حسبنا الله ونعم الوكيل', 'وهو على كل شيء قدير',
  'على كل شيء قدير', 'في سبيل الله', 'يوم القيامة', 'بإذن الله', 'يا أيها الناس', 'يا أيها الذين آمنوا', 'الذين آمنوا', 'السلام عليكم', 'ذي الجلال والإكرام', 'ذا الجلال والإكرام', 'رحمة الله', 'رحمة الله وبركاته', 'من الشيطان الرجيم', 'في الدنيا والآخرة', 'الدنيا والآخرة', 'السماوات والأرض', 'بالله واليوم الآخر', 'الأمر بالمعروف والنهي عن المنكر', 'أهل الكتاب', 'شهر رمضان', 'صلاة الفجر', 'المسجد الحرام', 'من دون الله', 'إلا بالله', 'من عند الله', 'هو الله'].map(x => x.split(' ').map(squelette).join('')).sort((a, b) => b.length - a.length);

// ── CE QUI ANNONCE UNE PAROLE DU CORAN ──
const DIEU = "Allah?|Alá|Alah|Dieu|God|Dios|Deus|Gott|Dio|Tanrı|Rabbimiz|Mungu|Mwenyezi|Ubangiji|Аллах\\p{L}*|Всевышн\\p{L}*|Господ\\p{L}*|اللہ|خداوند|خدا|پروردگار|আল্লাহ\\p{M}*|আল্লাহর?|अल्लाह|Lord|Seigneur|Herr|Heer", LIVRE = "Qur['’ʼ]?[aā]n\\p{L}*|Coran|Cor[aá]n|Corano|Alcor[aã]o|Kur['’]?[aâ]n\\p{L}*|Koran\\p{L}*|Alƙur['’]?ani|Коран\\p{L}*|القرآن|قرآن|القران|محكم\\s+التنزيل|الذكر\\s+الحكيم|كتاب\\s+(?:الله|ربنا)(?=\\s*(?:تعالى|عز|العزيز|الكريم)?\\s*[:：«“\"﴿])|الكتاب\\s+العزيز|কুরআন\\p{M}*\\p{L}*|क़?ुरआन|कुरआन|क़ुरआन|古兰经|古蘭經|可兰经|versets?|verses?|vers[ií]culos?|versett[oi]|ayat|ayet\\p{L}*|аят\\p{L}*|Verse?s?|আয়াত\\p{L}*|आयत\\p{L}*|经文|經文|节|節|الآية|الاية|آیت|آیه";
const PROPHETE = /ﷺ|proph|messag|mensaj|mensag|bote\b|boodschapper|gesandt|rasul|nabi\b|nabii|mtume|manzo|annab|peygamb|пророк|посланник|رسول|النبي|النبی|نبی|পয়গম্বর|নবী|রাসূল|রাসুল|नबी|रसूल|पैग़?म्बर|使者|先知|hadith|hadis|хадис|حديث|حدیث|হাদিস|हदीस|圣训|聖訓/iu;
const ANNONCE = new RegExp(`(?:安拉|真主|(?<!\\p{L})(?:${DIEU}|${LIVRE}))[^.!?。؟۔\\n:：«»“”„"「」『』‹›﴿{]{0,90}(?:[:：،,-]?\\s*(?=[«“„"「『‹﴿{])|[:：][\\s*_]*)`, 'giu');
// « قال تعالى », « قوله تعالى », « ارشادِ باری »… : la parole suit, avec ou sans deux points
const PAROLE = /(?:(?:قال|يقول|قول|قوله|بقوله|لقوله|كقوله|وقوله|فقال|وقال|ويقول)\s+(?:الله|ربنا|ربكم|المولى|الحق|العزيز|سبحانه|تعالى|تبارك|عز|جل|جلّ|عزّ)|(?:قوله|بقوله|لقوله|كقوله|قال)\s*(?:تعالى|سبحانه|جل|عز)|ارشاد[ِ]?\s*(?:باری|ربانی|خداوندی)|فرمان\s+الہی|الله\s+(?:[^\s:.]+\s+){0,3}(?:يقول|قال|أنزل)(?=[^\n.]{0,40}[:：«“"﴿{])|(?:فرمایا|فرماتا ہے|فرماتے ہیں|می[\u200c ]?فرماید|فرموده|فرمود))(?:\s*(?:و?تعالى|سبحانه|و?تبارك|عز|و?جل|في\s+(?:كتابه|محكم\s+(?:كتابه|تنزيله)|القرآن|سورة\s+\S+)(?:\s+(?:الكريم|العزيز))?|تعالیٰ|ہے|ہیں))*/gu;

// Des formules qui nomment Allah sans rapporter sa parole : cachées (même longueur) avant de chercher une annonce
const FORMULES = /(?:رضي|رضى|رضِي|رَضِيَ)\s+\S+\s+عن\S*|(?:صلى|صلّى|صَلَّى)\s+\S+\s+عل\S+(?:\s+\S*آله)?\s+و\S+|رسول[\u064b-\u0652]*\s+الله|رَسُولُ?\S?\s+اللَّ?هِ|عبد\s+الله|(?:رحمه|رحمك|رحمهم|حفظه|رحمها)\s+الله|(?:رسول|عبد)\s+اللہ|(?:نبي|أنبياء|توحيد)\s+الله(?:\s+تعالى)?|إلا\s+الله|إن شاء الله|الحمد لله|والله أعلم|بإذن الله/gu;
// Le Coran nommé sans être cité (« يقرأ القرآن، فقال: »), ou une parole d'Allah rapportée par le Prophète : l'annonce est ambiguë. Le passage ne part que s'il ressemble au mushaf.
const AMBIGUE = /(?:[قي]ر[أا]|[يتنأ]قر[أا]|قراءة|[يت]?حفظ|تعل[مي]م?|[يت]تلو?|تلاوة|[اأ]لحان\s+في)\S*\s+(?:\S+\s+){0,2}$/u;
const sansVoyelles = t => t.replace(/[\u064b-\u065f\u0670]/g, '');
const cacher = t => t.replace(FORMULES, x => '\u0001'.repeat(x.length));
const OUVRE = { '«': '»', '“': '”', '„': '“”', '"': '"', '「': '」', '『': '』', '‹': '›', '﴿': '﴾', '﴾': '﴿', '{': '}', '(': ')' };
export const chiffres = s => s.replace(/[\p{Nd}]/gu, c => { const n = c.codePointAt(0), z = [0x660, 0x6f0, 0x966, 0x9e6, 0x7c0, 0xff10].find(z => n >= z && n < z + 10); return z ? n - z : c; });
const FORT = ['ar', 'ur', 'fa'];
export const ATTEND = new RegExp(`[${LETTRE}«“„"「『‹﴿﴾{(\\[]`, 'u');       // à partir de là, une ligne attend d'être finie et contrôlée

// La phrase parle-t-elle d'une autre lecture du Coran ? Le passage part quand même, mais l'avis ne laisse pas croire à une erreur : l'app n'a que le mushaf de Hafs et ne juge pas les autres lectures.
const LECTURE = /قراء(?:ة|ات|ت|تِ)|قرائت|قر[أا]\s+(?:نافع|ابن\s+(?:كثير|عامر|محيصن)|[أا]بو\s+(?:عمرو|جعفر)|عاصم|حمزة|الكسائي|يعقوب|خلف|الجمهور|الباقون|ورش|قالون|شعبة)|رواية\s+(?:ورش|قالون|شعبة|الدوري|السوسي)|\bq[iı]r[aāâ]['’ʿʾ]?[aāâ]|k[ıi]raat|\b(?:Warsh|Qal[uoūô]n)\b|(?:autre|variante?|différente?)s?\s+(?:de\s+)?lecture|(?:other|variant|different|another)\s+readings?|otra\s+lectura|outra\s+leitura|altra\s+lettura|andere\s+(?:Lesart|lezing)|kisomo\s+kingine|ƙira['’]a|(?:ин|друг)\p{L}*\s+чтени|কিরাআত|क़?िराअत|读法|讀法/iu;
export const SEUILS = { seul: 40, forme: 28, voyelles: 22 };

// textes : les 6 236 versets, dans l'ordre ; comptes : le nombre de versets de chaque sourate. Le corpus doit avoir été contrôlé avant (empreintes).
export function creerGarde({ textes, comptes }) {
  if (textes.length !== 6236 || comptes.length !== 114 || comptes.reduce((a, b) => a + b, 0) !== 6236) throw new Error('corpus incomplet : protection impossible');
  // plat : tous les squelettes à la suite, une barre entre les sourates ; debut : où commence chaque mot
  let plat = ''; const mots = [], debut = [], place = new Map(); let r = 0;
  comptes.forEach((n, s) => { for (let a = 1; a <= n; a++, r++) for (const o of textes[r].split(' ')) { const q = squelette(o); if (!/[\u0621-\u064a\u0671]/.test(o)) continue; if (q) { if (!place.has(q)) place.set(q, []); place.get(q).push(mots.length); } debut.push(plat.length); mots.push({ o, q, s: s + 1, a }); plat += q; } plat += '|'; });
  const motA = p => { let a = 0, b = debut.length - 1; while (a < b) { const m = (a + b + 1) >> 1; debut[m] <= p ? a = m : b = m - 1; } return a; };

  const bords = new Uint8Array(plat.length + 2); debut.forEach(p => { bords[p] = 1; }); for (let i = 0; i < plat.length; i++) if (plat[i] === '|') bords[i] = 1;
  // Ces mots se lisent-ils dans le mushaf aux mêmes coupures ? (une coupure de différence admise : « يا أيها » s'écrit en un mot)
  function aligne(l, a, b) { const c = []; let s = ''; for (let i = a; i < b; i++) { if (l[i].q) c.push(s.length); s += l[i].q; } c.push(s.length); for (let p = plat.indexOf(s), n = 0; p >= 0 && n < 400; p = plat.indexOf(s, p + 1), n++) if (bords[p] && bords[p + s.length] && c.filter(x => !bords[p + x]).length <= 1) return true; return false; }

  // Une référence : { s, a, b } si elle existe et ne se lit que d'une façon, sinon null
  function reference(x) {
    const m = /^(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?$/.exec(chiffres(String(x)).replace(/[\s\u200e\u200f\u2066-\u2069]/g, '').replace(/^qur['’]?an:/i, '').replace(/[–—−‑]/g, '-')); if (!m) return null;
    const s = +m[1], a = +m[2], b = m[3] === undefined ? a : +m[3]; return s >= 1 && s <= 114 && a >= 1 && b >= a && b <= comptes[s - 1] ? { s, a, b, ref: `${s}:${a}${b > a ? '-' + b : ''}` } : null;
  }
  const rang = (s, a) => { let n = a - 1; for (let i = 0; i < s - 1; i++) n += comptes[i]; return n; };
  // Le texte protégé d'une référence, dans la forme où l'app l'affiche
  const passage = ref => { const x = reference(ref); return x && Array.from({ length: x.b - x.a + 1 }, (_, i) => `${textes[rang(x.s, x.a) + i]} ${String(x.a + i).replace(/\d/g, c => '٠١٢٣٤٥٦٧٨٩'[c])}`).join(' '); };
  const entiers = new Map(); textes.forEach((t, i) => { const l = entiers.get(t); l ? l.push(i) : entiers.set(t, [i]); });
  // Un cadre ﴿…﴾ déjà posé par l'app (copie, PDF) : accepté seulement s'il est, signe pour signe, une suite de versets du corpus avec leurs numéros
  function cadreExact(x) {
    const l = [...x.trim().matchAll(/([^٠-٩]+?) ([٠-٩]+)(?: |$)/g)]; if (!l.length || l.map(m => m[0]).join('') !== x.trim()) return null;
    for (const i of entiers.get(l[0][1]) || []) { let k = i, s = 0, n = 0; while (n + comptes[s] <= k) n += comptes[s++]; const a = i - n + 1; if (l.every((m, j) => a + j <= comptes[s] && textes[i + j] === m[1] && +chiffres(m[2]) === a + j)) return `${s + 1}:${a}${l.length > 1 ? '-' + (a + l.length - 1) : ''}`; }
    return null;
  }

  // Les suites de mots qui se lisent dans le mushaf : exactes (mêmes consonnes), puis proches (un mot changé, ajouté, oublié ou déplacé)
  // Un texte très long est lu par tranches de 120 mots qui se recouvrent : la durée reste proportionnelle à sa longueur
  const ressemblances = (l, fort, large) => retenir(`p ${fort} ${large ? 1 : 0} ${l.map(m => m.x).join(' ')}`, () => comparer(l, fort, large));
  function comparer(l, fort, large) {
    if (l.length <= 140) return tranche(l, fort, large);
    const r = [], vus = new Map(); for (let i = 0; i < l.length; i += 100) { const x = l.slice(i, i + 120), k = x.map(m => m.x).join(' '); if (!vus.has(k)) vus.set(k, tranche(x, fort, large)); for (const [a, b, m] of vus.get(k)) r.push([a + i, b + i, m]); } return r;
  }
  function tranche(l, fort, large) {
    const n = l.length, pris = new Uint8Array(n), trouves = [];
    const voyelles = (a, b) => { let v = 0, c = 0; for (let k = a; k < b; k++) { v += (l[k].x.match(/[\u064b-\u0652\u06e1\u08f0-\u08f2]/g) || []).length; c += l[k].x.length; } return v / c > .22; };
    for (let i = 0; i < n; i++) {
      if (!l[i].q) continue; let s = '', k = i, fin = 0, long = 0; while (k < n) { s += l[k].q; if (s && !plat.includes(s)) break; k++; fin = k; long = s.length; }
      while (fin > i && !l[fin - 1].q) fin--;
      const m = fin - i; if (m < 2) continue;
      const seuil = fort === 'ar' ? m >= 6 && long >= 12 || m >= 5 && long >= 14 : fort ? m >= 5 || (m >= 3 && long >= 5 && voyelles(i, fin)) : m >= 4 && long >= 7 || m >= 3 && long >= 8;
      if (seuil && aligne(l, i, fin) && !courante(l, i, fin)) { trouves.push([i, fin, 'exacte']); for (let j = i; j < fin; j++) pris[j] = 1; i = fin - 1; }
    }
    // Proche : les mots posés sur une même diagonale du mushaf, à deux près
    const min = fort === 'ar' ? 6 : fort ? 5 : large ? 3 : 5, vote = new Map();
    l.forEach((m, i) => { if (m.q.length < 2) return; const P = place.get(m.q); if (!P || P.length > 900) return; for (const p of P) { const d = p - i + n; const c = d >> 2; for (const b of [c, c - 1]) { let v = vote.get(b); if (!v) vote.set(b, v = []); v.push([i, p]); } } });
    for (const v of [...vote.values()].filter(v => v.length >= 3).sort((a, b) => b.length - a.length).slice(0, 60)) {
      const i0 = v[0][0], i1 = v.at(-1)[0], p0 = Math.min(...v.map(x => x[1])), p1 = Math.max(...v.map(x => x[1])); if (mots[p0].s !== mots[p1].s) continue;
      // Alignement ordonné (plus longue suite commune) entre le passage lu et le mushaf autour
      const A = l.slice(Math.max(0, i0 - 3), i1 + 4), da = Math.max(0, i0 - 3), db = Math.max(0, p0 - 4), B = mots.slice(db, p1 + 5).filter(x => x.s === mots[p0].s), D = db + mots.slice(db, p1 + 5).findIndex(x => x.s === mots[p0].s);
      const T = Array.from({ length: A.length + 1 }, () => new Uint16Array(B.length + 1)); for (let a = A.length - 1; a >= 0; a--) for (let b = B.length - 1; b >= 0; b--) T[a][b] = A[a].q === B[b].q && (A[a].q || squeletteVide(A[a].x, B[b].o)) ? T[a + 1][b + 1] + 1 : Math.max(T[a + 1][b], T[a][b + 1]);
      const L = []; for (let a = 0, b = 0; a < A.length && b < B.length;) { if (A[a].q === B[b].q && (A[a].q || squeletteVide(A[a].x, B[b].o))) { L.push([da + a, D + b]); a++; b++; } else if (T[a + 1][b] >= T[a][b + 1]) a++; else b++; }
      // La plus dense partie de cet alignement
      for (let deb = 0; deb < L.length; deb++) for (let f = L.length - 1; f - deb + 1 >= min - 1 && f > deb; f--) { const c = f - deb + 1, ea = L[f][0] - L[deb][0] + 1, eb = L[f][1] - L[deb][1] + 1, e = Math.max(ea, eb); if (c < min - (e >= min ? 1 : 0) || e < min || c / e < (fort === 'ar' ? .7 : .66)) continue; if (L.slice(deb, f + 1).reduce((s, x) => s + l[x[0]].q.length, 0) < (fort === 'ar' ? 11 : 6)) break; let a = L[deb][0], b = L[f][0] + 1; if (!courante(l, a, b)) { trouves.push([a, b, 'proche']); for (let j = a; j < b; j++) pris[j] = 1; } deb = L.length; break; }
    }
    return trouves;
  }
  // ── CITATION NON ANNONCÉE ── (CORAN 03B) Compter les mots ou les lettres trompe : « ثم لا يموت فيها » est court mais rare, « رب السماوات والأرض » est long mais courant.
  // Chaque mot du mushaf apporte donc le poids de sa rareté ; un mot changé, ajouté ou oublié en retire. Un passage est retenu si le total de sa suite de mots dépasse un seuil.
  const combien = new Map(); for (const m of mots) if (m.q) combien.set(m.q, (combien.get(m.q) || 0) + 1);
  const poids = q => Math.log2(mots.length / (combien.get(q) || .25)), PERTE = 5;
  // Un texte piégé (la même annonce des milliers de fois) ne doit pas occuper le serveur : un passage déjà lu n'est pas relu, et seules les 400 places les plus lourdes sont comparées
  const lus = new Map(), retenir = (k, f) => { let x = lus.get(k); if (!x) { if (lus.size > 400) lus.clear(); lus.set(k, x = f()); } return x; };
  const rares = (l, seuil) => retenir(`r ${seuil} ${l.map(m => m.x).join(' ')}`, () => peser(l, seuil));
  function peser(l, seuil) {
    if (l.length > 140) { const r = []; for (let i = 0; i < l.length; i += 100) for (const [a, b, s] of rares(l.slice(i, i + 120), seuil)) r.push([a + i, b + i, s]); return r; }
    const k = l.map((m, i) => i).filter(i => l[i].q), n = k.length, vote = new Map(), r = [];
    k.forEach((i, j) => { const P = place.get(l[i].q); if (!P || P.length > 1500) return; const w = poids(l[i].q); for (const p of P) { const c = (p - j + 256) >> 1; for (const b of [c, c - 1]) { const v = vote.get(b); if (!v) vote.set(b, [w, j]); else if (v[1] !== j) { v[0] += w; v[1] = j; } } } });
    let places = [...vote].filter(x => x[1][0] >= seuil * .55); if (places.length > 400) places = places.sort((x, y) => y[1][0] - x[1][0]).slice(0, 400);
    for (const [b] of places) {
      const d = b * 2 - 256, comptes = new Set(); let s = 0, deb = 0, haut = 0, A = 0, Z = 0;      // comptes : « الله أكبر » dit quatre fois ne pèse pas quatre fois
      for (let j = 0; j < n; j++) { let ok = false; for (let e = 0; e < 4 && !ok; e++) ok = mots[d + j + e]?.q === l[k[j]].q && !/^ب[\u064b-\u0652]?ن[\u064b-\u0652]?$/.test(l[k[j]].x); if (ok) { if (!s) { deb = j; comptes.clear(); } if (!comptes.has(l[k[j]].q)) s += poids(l[k[j]].q); comptes.add(l[k[j]].q); if (s > haut) { haut = s; A = deb; Z = j; } } else { s = Math.max(0, s - PERTE); if (haut >= seuil && s === 0) { r.push([k[A], k[Z] + 1, haut]); haut = 0; } } }
      if (haut >= seuil) r.push([k[A], k[Z] + 1, haut]);
    }
    return r.sort((x, y) => y[2] - x[2]);
  }
  const voyelle = x => /[\u064b-\u0652\u06e1\u08f0-\u08f2]/.test(x);
  // Une citation se trahit aussi par sa forme : seule écrite avec ses voyelles, ou seule en arabe dans une autre langue. Le seuil baisse alors.
  function cachees(g, fort) {
    const R = [], part = (a, b) => (b - a) / g.length;
    for (const [a, b, s] of rares(g, SEUILS.voyelles)) {
      if (R.some(x => a >= x[0] && b <= x[1])) continue; const n = b - a, dehors = [...g.slice(0, a), ...g.slice(b)], v = l => l.filter(m => voyelle(m.x)).length / (l.length || 1);
      const seuil = n >= 3 && dehors.length >= 2 && v(g.slice(a, b)) >= .7 && v(dehors) < .35 ? SEUILS.voyelles : n >= (fort ? 5 : 3) && part(a, b) >= (fort ? .8 : .6) ? SEUILS.forme : SEUILS.seul;
      if (s >= seuil && !courante(g, a, b)) R.push([a, b, 'proche']);
    }
    // Les règles d'avant restent : en écriture arabe partout ; ailleurs, pour un passage arabe isolé (un long texte arabe y est un livre, pas une citation)
    for (const [a, b, m] of fort || g.length <= 14 ? ressemblances(g, fort) : []) if (!R.some(x => a >= x[0] && b <= x[1]) && (fort || part(a, b) >= .5)) R.push([a, b, m]);
    return R;
  }
  const squeletteVide = (a, b) => a.replace(/[^\u0621-\u064a\u0671]/g, '').replace(/[أإآٱ]/g, 'ا') === b.replace(/[^\u0621-\u064a\u0671]/g, '').replace(/[أإآٱ]/g, 'ا');
  // Une suite faite seulement d'expressions courantes, écrites sans contredire le mushaf
  function courante(l, a, b) {
    let s = l.slice(a, b).map(x => x.q).join(''); for (const c of COURANTES) s = s.split(c).join('·'); if (s.replace(/·/g, '').length > 1) return false;
    return !contredite(l, a, b);
  }
  // Ses voyelles contredisent-elles tous les endroits du mushaf où ces consonnes se lisent ?
  function contredite(l, a, b) {
    const s = l.slice(a, b).map(x => x.q).join(''); if (!s || !l.slice(a, b).some(x => /[\u064b-\u0652\u06e1]/.test(x.x))) return false; let vu = false;
    for (let p = plat.indexOf(s), n = 0; p >= 0 && n < 300; p = plat.indexOf(s, p + 1), n++) { const m = motA(p); let q = 0, juste = true, c = 0; for (let i = a; i < b; i++, q++) { while (mots[m + q] && !mots[m + q].q && l[i].q) q++; if (!mots[m + q] || mots[m + q].q !== l[i].q) { c = 1; break; } if (contredit(l[i].x, mots[m + q].o)) { juste = false; break; } } if (c) continue; vu = true; if (juste) return false; }
    return vu;
  }

  // ── UNE LIGNE ── rend les morceaux à retirer : [début, fin, motif]
  // c : ce qui précède { annonce : la ligne d'avant annonçait un verset ; queue : ses derniers mots }
  function analyser(t, { lang = 'fr', cadres = false, connu = null, avis = '', avisLecture = '' } = {}, c = {}) {
    const R = [], retirer = (a, b, motif) => { if (b > a) R.push([a, b, motif]); }, fort = FORT.includes(lang) ? lang : '', libre = [];      // libre : ce que l'app a posé elle-même
    for (const a of [avis, avisLecture]) if (a) for (let i = t.indexOf(a); i >= 0; i = t.indexOf(a, i + 1)) libre.push([i, i + a.length]);
    for (const m of t.matchAll(/\u2067[^\u2067\u2069\n]*\u2069|\u2068[^\u2068\u2069\n]*\u2069(?= \(nour:)/g)) if (m[0][0] === '\u2068' || !connu || connu(m[0].replace(/[\u2067\u2069«»]/g, '').trim(), true)) libre.push([m.index, m.index + m[0].length]);      // un hadith posé par l'app : relu dans le recueil quand il est là
    const permis = (a, b) => libre.some(x => a < x[1] && b > x[0]), arabe = s => ARABE.test(s.replace(/[\u064b-\u065f]/g, ''));
    for (const m of t.matchAll(/\[\[([^[\]\n]{1,80})\]\]|\[\s*(qur['’]?an\s*:[^[\]\n]{1,40})\]/gi)) { if (/^\s*[hpda]\s*:/i.test(m[1] || '')) { libre.push([m.index, m.index + m[0].length]); continue; } if (reference(m[1] || m[2])) libre.push([m.index, m.index + m[0].length]); else retirer(m.index, m.index + m[0].length, 'reference'); }
    // Une référence écrite dans la phrase, qui n'existe pas
    for (const m of chiffres(t).matchAll(/\((\d{1,3})\s?:\s?(\d{1,3})(?:\s?[-–—]\s?(\d{1,3}))?\)/g)) if (!reference(m[0].slice(1, -1)) && t.length === chiffres(t).length && !permis(m.index, m.index + 1) && ((+m[1] > 23 || +m[2] > 59) || new RegExp(LIVRE, 'iu').test(t))) retirer(m.index, m.index + m[0].length, 'reference');
    // Les signes du Coran : ﴿ ﴾, dans un sens ou dans l'autre, et les accolades
    for (let i = 0; i < t.length; i++) { const o = t[i]; if (!'﴿﴾{'.includes(o) || permis(i, i + 1)) continue; let f = t.slice(i + 1).search(o === '{' ? /\}/ : /[﴿﴾]/); const b = f < 0 ? t.length : i + 1 + f + 1, x = t.slice(i + 1, f < 0 ? b : b - 1); if (o === '{' && !arabe(x)) continue; const exact = cadres && o === '﴿' && f >= 0 && cadreExact(x); if (exact) { const e = /^\{[\w-]+\}/.exec(t.slice(b)); libre.push([i, b + (e ? e[0].length : 0)]); } else retirer(i, b, 'cadre'); i = b - 1; }
    // Les signes propres au mushaf (soukoun ۡ, pauses, ۞, ࣰ, « واْ ») : une phrase ordinaire ne les porte pas. Un mot qui en porte un part, avec les mots voyellés qui le touchent.
    for (const g of groupes(decoupe(t, 0).filter(m => !permis(m.i, m.f)), t)) { const wasla = g.filter(m => m.x.includes('ٱ')).length > 1, sceau = m => (wasla && m.x.includes('ٱ')) || /[\u06d6-\u06dc\u06de-\u06ed\u08f0-\u08f2]|\u0627\u0652/.test(m.x) || /[۞۩]\s*$/.test(t.slice(Math.max(0, m.i - 3), m.i)); for (let i = 0; i < g.length; i++) { if (!sceau(g[i])) continue; let a = i, b = i; const va = k => g[k] && (voyelle(g[k].x) || (g[k - 1] && voyelle(g[k - 1].x) && g[k + 1] && voyelle(g[k + 1].x))); while (va(a - 1)) a--; while (va(b + 1)) b++; if (b > a) retirer(g[a].i, g[b].f, 'signes'); i = b; } }
    // Une parole annoncée comme venant d'Allah ou du Coran
    // « Demande à Allah : « … » », « Ô Allah : » : une invocation, pas une parole d'Allah. Le passage reste relu comme un texte sans annonce.
    const annonces = []; let suite = false; const adresse = (i, m) => /^\p{L}+[\s*_]*[:：]?[\s*_]*$/u.test(m) && /(?:^|[^\p{L}])(?:à|ô|to|unto|o|oh|ó|ao|a|ad|zu|an|aan|tot|kepada|ya|wahai|kwa|ewe|ga|к|о)\s+[*_]*$/iu.test(t.slice(Math.max(0, i - 12), i));
    const tc = cacher(t); for (const m of tc.matchAll(ANNONCE)) { const avant = t.slice(Math.max(0, m.index - 30), m.index + m[0].length); if (lang === 'fr' && /^vers(?!\p{L})/iu.test(m[0])) continue; const ambigue = PROPHETE.test(avant) || adresse(m.index, m[0]) || /^(?:القرآن|القران)/.test(m[0]) && AMBIGUE.test(sansVoyelles(t.slice(0, m.index)).slice(-60)); annonces.push([m.index + m[0].length, !ambigue, ambigue]); }
    for (const m of tc.matchAll(PAROLE)) { const ambigue = /رسول|النبي|النبی|ﷺ/.test(sansVoyelles(t.slice(Math.max(0, m.index - 60), m.index + m[0].length))) || /لملائكت|للملائك/.test(sansVoyelles(t.slice(m.index, m.index + 80))), q = /^[^.!?。؟۔\n:：«“"﴿{]{0,60}[:：«“"﴿{]/.exec(t.slice(m.index + m[0].length, m.index + m[0].length + 80)), b = m.index + m[0].length; annonces.push(q && !/[.!?؟۔]/.test(q[0]) ? [b + q[0].length - (/[:：]$/.test(q[0]) ? 0 : 1), !ambigue, ambigue] : [b, false, ambigue]); }
    if (c.annonce && t.trim()) annonces.push([0, true]);
    const fait = [0, 0], LOIN = 3000;      // un même endroit n'est relu qu'une fois ; une citation annoncée s'arrête au plus à 3 000 signes, ce qui suit est relu comme le reste
    if (R.length > 300) return { retraits: [[0, t.length, 'cadre']], etat: { annonce: false, queue: [] } };
    for (const [p, sur, ambigue] of annonces) {
      if (p < fait[+sur] || R.length > 300) continue;
      const saut = /^[\s*_>•-]*/.exec(t.slice(p, p + LOIN))[0].length, i = p + saut; if (i >= t.length) { suite = suite || sur; continue; } if (permis(i, i + 1) || R.some(x => i >= x[0] && i < x[1])) continue;
      const ferme = OUVRE[t[i]], cite = ferme && t[i] !== '('; let b; if (cite) { const f = t.slice(i + 1, i + LOIN).search(new RegExp(`[${ferme.replace(/[\]\\]/g, '\\$&')}]`)); b = f < 0 ? Math.min(t.length, i + LOIN) : i + f + 2; } else { const f = t.slice(i, i + LOIN).search(/[.!?。؟۔](?:\s|$)|\n/); b = f < 0 ? Math.min(t.length, i + LOIN) : i + f; for (const x of libre) if (x[0] > i && x[0] < b) b = x[0]; }
      if (!cite || !sur) fait[+sur] = b;
      const x = t.slice(i, b), n = [...x.matchAll(MOT)].length;
      if (!sur && !fort && !ambigue) { const [s] = suites(t, i, b); if (s && s[0] <= i + 1 && s[1] - s[0] < 160 && [...t.slice(s[0], s[1]).matchAll(MOT)].length >= 2 && /^[\s»”"،,]*\p{L}/u.test(t.slice(s[1]))) { retirer(s[0], s[1], 'annoncee'); continue; } }      // « قال الله … » en arabe, au milieu d'une phrase d'une autre langue
      if (!sur) { if (n >= 3) { const l = decoupe(x, i); for (const [a, z] of [...ressemblances(l, '', true), ...(connu?.(x, false) ? [] : rares(l, SEUILS.voyelles))]) retirer(l[a].i, l[z - 1].f, 'annoncee'); } continue; }
      if (cite) { if (n || x.split(/\s+/).length >= 4 || (x.match(/[\p{Script=Han}]/gu) || []).length >= 5) retirer(i, b, n ? 'annoncee' : 'sens'); }      // une « traduction » du verset écrite par l'IA n'est pas une édition publiée
      else if (fort) { if (n && !(fort !== 'ar' && !(x.match(/[\u064b-\u0652]/g) || []).length && !enArabe(x) && !ressemblances(decoupe(x, i), '', true).length)) retirer(i, b, 'annoncee'); }
      else for (const s of suites(t, i, b)) retirer(s[0], s[1], 'annoncee');
    }
    // Du texte coranique sans aucune annonce, guillemets ou non
    const l = decoupe(t, 0).filter(m => !permis(m.i, m.f) && !R.some(x => m.i < x[1] && m.f > x[0]));
    if (R.length > 300) return { retraits: [[0, t.length, 'cadre']], etat: { annonce: false, queue: [] } };
    for (const g of groupes(l, t)) for (const [a, b, motif] of cachees(g, fort)) { const i = g[a].i, f = g[b - 1].f; if (!connu?.(t.slice(g[0].i, g.at(-1).f), contredite(g, a, b))) retirer(i, f, motif); }
    // Un verset coupé en petites lignes : les derniers mots de la ligne d'avant sont relus avec les premiers de celle-ci
    const queue = c.queue || []; if (queue.length && l.length) { const j = [...queue, ...l.slice(0, 14)], q = queue.length; for (const [a, b] of ressemblances(j, c.coupe ? '' : fort, c.coupe)) if (a < q && b > q) retirer(l[0].i, l[b - q - 1].f, 'coupee'); }
    const etat = { annonce: suite || (!!c.annonce && !t.trim()), coupe: t.trim() ? R.some(x => !/[.!؟?۔]/.test(t.slice(x[0])) && !/[\p{L}]/u.test(t.slice(x[1]))) : c.coupe, queue: t.trim() ? decoupe(t, 0).filter(m => !permis(m.i, m.f)).slice(-12).filter(m => t.length - m.f < 200).map(m => ({ ...m, i: -1, f: -1 })) : queue };
    return { retraits: R, etat };
  }
  const decoupe = (x, d) => [...x.matchAll(MOT)].filter(m => /[\u0621-\u064a\u0671-\u06d3\ufb50-\ufefc]/.test(m[0])).map(m => ({ x: m[0].replace(SANS, ''), q: squelette(m[0]), i: d + m.index, f: d + m.index + m[0].length }));
  // En ourdou et en persan : la plupart de ces mots sont-ils des mots du mushaf ?
  const enArabe = x => { const l = decoupe(x, 0).filter(m => m.q.length > 1); return l.length > 1 && l.filter(m => place.has(m.q)).length / l.length >= .7; };
  // Les suites arabes d'une phrase écrite dans une autre écriture, avec leurs guillemets
  function suites(t, a, b) { const l = decoupe(t.slice(a, b), a), r = []; for (const m of l) { const d = r.at(-1); if (d && !/\p{Script=Latin}|\p{Script=Cyrillic}|\p{Script=Han}|\p{Script=Bengali}|\p{Script=Devanagari}/u.test(t.slice(d[1], m.i))) d[1] = m.f; else r.push([m.i, m.f]); } return r; }
  function groupes(l, t) { const r = [], tc = cacher(t); for (const m of l) { if (tc[m.i] === '\u0001') { r.push([]); continue; } const d = r.at(-1); if (d?.length && !/[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Han}\p{Script=Bengali}\p{Script=Devanagari}.!؟?۔|]/u.test(t.slice(d.at(-1).f, m.i))) d.push(m); else r.push([m]); } return r.filter(x => x.length); }

  // Retire, et met l'avis à la place : un seul par endroit, jamais un verset ressemblant
  function poserAvis(t, R, avis) {
    const l = R.map(x => [x[0], x[1]]).sort((a, b) => a[0] - b[0]), u = []; for (let [a, b] of l) { while (/[«“„"「『‹(﴿﴾{]/.test(t[a - 1] || '') && (OUVRE[t[a - 1]] || t[a - 1]).includes(t[b] || '\0')) { a--; b++; } const d = u.at(-1); if (d && a <= d[1] + 3) d[1] = Math.max(d[1], b); else u.push([a, b]); }
    let r = '', k = 0; for (const [a, b] of u) { r += t.slice(k, a) + avis; k = b; } return r + t.slice(k);
  }
  const normaliser = t => t.replace(/\[\[([^[\]\n]{1,80})\]\]|\[\s*(qur['’]?an\s*:[^[\]\n]{1,40})\]/gi, (m, a, b) => { const x = !/^\s*[hpda]\s*:/i.test(a || '') && reference(a || b); return x ? `[[${x.ref}]]` : m; });
  function ligne(t, o, c) { const { retraits, etat } = analyser(t, o, c), lecture = !!o.avisLecture && retraits.some(x => x[2] !== 'reference') && LECTURE.test(sansVoyelles(t)); return { t: normaliser(retraits.length ? poserAvis(t, retraits, lecture ? o.avisLecture : o.avis) : t), n: retraits.length, motifs: [...retraits.map(x => x[2]), ...(lecture ? ['lecture'] : [])], etat }; }
  // Ligne après ligne, en se souvenant de ce qui précède : une annonce, un verset coupé en morceaux
  // Dans un PDF ou une copie, les lignes « > » qui suivent un verset exact sont l'édition publiée de son sens, posée par l'app : elles restent telles quelles
  function suivre(o) { let c = {}, retires = 0, edition = false; return { ligne(t) { if (o.cadres) { if (edition && /^>/.test(t) && !/[﴿﴾{}]/.test(t)) return { t, n: 0, motifs: [], etat: c }; const m = /^\s*>?\s*﴿([^﴿﴾]*)﴾(?:\{[\w-]+\})?\s*$/.exec(t); edition = !!m && !!cadreExact(m[1]); if (edition) { c = {}; return { t, n: 0, motifs: [], etat: c }; } } const y = ligne(t, o, c); c = y.etat; retires += y.n; return y; }, oublier() { c = {}; }, get retires() { return retires; } }; }
  // Un texte entier. Rend { texte, retires, motifs } ; l'original n'est jamais modifié
  function proteger(texte, o) { const s = suivre(o), l = String(texte).split('\n').map(x => s.ligne(x)); return { texte: l.map(y => y.t).join('\n'), retires: s.retires, motifs: l.flatMap(y => y.motifs) }; }
  // Au fil de l'écriture : rien d'arabe, de cité ou de référencé ne sort avant que sa ligne soit finie et contrôlée
  function flux(o) {
    let reste = '', sorti = ''; const s = suivre(o), finirLigne = t => { const y = s.ligne(sorti + t).t, r = y.slice(commun(y, sorti)); sorti = ''; return r; };
    return {
      get retires() { return s.retires; },
      ajouter(t) { let r = ''; const l = (reste + t).split('\n'); reste = l.pop(); for (const x of l) r += finirLigne(x) + '\n'; const p = reste.search(ATTEND), n = p < 0 ? reste.length : p; r += reste.slice(0, n); sorti += reste.slice(0, n); reste = reste.slice(n); return r; },
      finir() { const r = reste ? finirLigne(reste) : ''; reste = ''; return r; }
    };
  }
  const commun = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };
  // Un livre donné à l'IA pour lecture : ses citations du Coran qui s'écartent du mushaf sont cachées à l'IA. Le livre montré au lecteur, lui, n'est pas touché.
  function elider(t) {
    let n = 0; const texte = t.replace(/[{﴿]([^{}﴿﴾]+)[}﴾]/g, (m, x) => { const l = decoupe(x, 0); if (!l.length) return m; const s = l.map(y => y.q).join(''); if (s && plat.includes(s) && !contredite(l, 0, l.length)) return m; if (l.length < 3 && !contredite(l, 0, l.length)) return m; n++; return '[…]'; });
    return { texte, n };
  }
  return { reference, passage, analyser, proteger, flux, suivre, elider, cadreExact };
}
// Sans corpus contrôlé, rien n'est tenu pour vérifié : tout arabe présenté comme du Coran, ou long de quatre mots, est retiré
export function secours(texte, { avis, lang = 'fr' }) {
  return String(texte).split('\n').map(t => t.replace(/\u2067[^\u2067\u2069\n]*\u2069|[﴿﴾][^\n]*?(?:[﴿﴾]|$)|\{[^{}\n]*[\u0621-\u064a][^{}\n]*\}|\[\[\s*\d[^\]\n]*\]\]/g, x => (x[0] === '\u2067' ? x : avis)).replace(FORT.includes(lang) ? /[«“"][^»”"\n]*[\u064b-\u0652][^»”"\n]*[»”"]/g : new RegExp(`(?<!\u2067[^\u2069\\n]*)[${LETTRE}]+(?:[\\s،,]+[${LETTRE}]+){3,}`, 'g'), avis)).join('\n');
}
