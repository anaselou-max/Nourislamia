// api/_arabe.js — Chercher dans des textes arabes : formes de recherche, index, note et pertinence. Le même code sert à tous les ouvrages (_corpus.js).
// Les formes simplifiées servent seulement à chercher. Le texte exact n'est jamais modifié, ni remplacé par sa forme simplifiée.
const SIGNES = /[\u0610-\u061a\u0640\u064b-\u065f\u06d6-\u06ed\u200b-\u200f\u2066-\u2069]/g;

// Deux degrés de simplification. « fine » retire voyelles et tatwil, et garde chaque hamza ; « pliee » réunit en plus les écritures courantes d'un même mot.
export const fine = s => s.replace(/\u0670/g, 'ا').replace(SIGNES, '').replace(/ٱ/g, 'ا').replace(/[^\u0621-\u064a]+/g, ' ').trim();
export const pliee = s => fine(s).replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '');
// La même chose, avec la place de chaque lettre dans le texte exact
export function situee(s) { let r = ''; const p = []; for (let i = 0; i < s.length; i++) { const x = s[i] === ' ' || !/[\u0610-\u061a\u0621-\u065f\u0670\u06d6-\u06ed\u200b-\u200f\u2066-\u2069ٱ]/.test(s[i]) ? ' ' : pliee(s[i]); if (x === '' || (x === ' ' && (!r || r.endsWith(' ')))) continue; r += x; for (let k = 0; k < x.length; k++) p.push(i); } return { r, p }; }

// Mots où la première lettre appartient au mot : l'enlever ferait de « parents » (والدين) la « religion » (دين), ou des « ablutions » (وضوءه) la « lumière » (ضوء)
const GARDES = 'والد|ولد|ولي|ولا|وضو|وضا|وضع|وصي|وصا|وقت|وقف|وقو|وقع|وجه|وجو|وجب|وحد|وحي|وتر|ورث|وار|وديع|ودي|وسط|وسق|وزن|وطي|وطن|وكيل|وكا|وعد|وعظ|وفا|وليم|ولاي|واجب|واحد|وسيل|واقع|واسط|وصل|وصف|وهم|وهب|ورع|فرض|فراي|فريض|فطر|فقه|فقي|فسخ|فسق|فساد|فاسد|فاسق|فاتح|فصل|فضل|فضاي|فدي|فقد|فقر|فتو|فتن|فجر|فارس|فاطم|فاعل|بيع|بيو|بيت|بين|بلد|بلغ|بلو|بالغ|بكر|بدل|بدع|بدن|بسم|بول|باب|باطل|بطل|بطن|بخار|بصر|برا|برك|بقر|بقي|بعض|بعد|بعث|كتاب|كتب|كفر|كفار|كافر|كلب|كلام|كلم|كثر|كثير|كرا|كره|كراه|كبير|كبر|كباي|كامل|كذب|كسب|كسو|كلا|لحم|لبن|لباس|لبس|لمس|لعن|لعب|لقط|لقي|لقا|لزم|لازم|ليل|لسان|لغو|لغه|لذات|لغير|لقب|لفظ'.split('|');
const garde = m => GARDES.some(g => m.startsWith(g));
const ARTICLE = /^(?:وال|فال|بال|كال|ولل|فلل|لل|ال)(?=[\u0621-\u064a]{2})/;
// Mots qui commencent par « ال » sans que ce soit l'article
const PAS_ARTICLE = /^(?:الله|الهي|الف$|الم$|التي$|الذي|الي$|الا$|التقا|التم|التز|التف|التح)/;
// Le radical : article, une particule collée et une terminaison retirés, seulement s'il reste un vrai mot
export function radical(m) {
  let x = m; if (x.length < 4) return x.replace(/ة$/, 'ه');
  if (!PAS_ARTICLE.test(x) && !garde(x)) {
    let y = x.replace(ARTICLE, '');
    if (y === x && x.length >= 5 && /^[وفبلك]/.test(x)) { y = x.slice(1); if (/^[وف]/.test(x) && !garde(y) && y.length >= 5) { const z = y.replace(ARTICLE, ''); y = z !== y ? z : /^[بلك]/.test(y) ? y.slice(1) : y; } }
    x = y;
  }
  if (x.length >= 5) x = x.replace(/(?<=[^ا])ا$/, '');      // « حديثا » et « حديث »
  const fin = x.replace(/(?:هما|كما|تما|يهم|يها|تهم|تها|هم|هن|كم|نا|ها|وا|ون|ين|ان|ات|تم|ته|يه|وه)$/, ''); if (fin.length >= 3) x = fin; else x = x.replace(/ة$/, 'ه');
  return x.length > 4 ? x.replace(/[هةيكت]$/, '') : x.length > 3 ? x.replace(/[هةكت]$/, '') : x;
}
const VIDES = new Set('من في علي عن الي ان انه انها انما ما لا هو هي هم قال قالت يقول قالوا قول قوله فقال كان كانت يكون الله اللهم رسول النبي صلي عليه عليها وسلم السلام ثم او اي الذي التي الذين هذا هذه ذلك تلك اذا اذ لم لن له به بها كل احد جاء تعالي يا ايها قد فان وان لو كما بعد قبل عند مع بين غير حتي هل كيف متي ليس فيه فيها منه منها عنه عنها وهو وهي فهو ولا وما فلا ولم وقد وقال وكان مما مثل ايضا الا حدثنا اخبرنا حدثني اخبرني وحدثني انبانا رضي يعني ابن بن ابي ابو'.split(' '));
export const mots = s => pliee(s).split(' ').filter(m => m.length > 1 && !VIDES.has(m));

// ── INDEX ── chaque mot est rangé sous sa forme écrite et sous son radical (précédé de « ~ »)
// docs : [[texte, poids], …] par passage
export function construire(docs) {
  const T = new Map(), longs = new Array(docs.length).fill(0);
  docs.forEach((champs, i) => { const f = new Map(); for (const [t, poids] of champs) for (const m of mots(t)) { longs[i] += poids; for (const k of new Set([m, '~' + radical(m)])) f.set(k, (f.get(k) || 0) + poids); } for (const [k, n] of f) { let l = T.get(k); if (!l) T.set(k, l = []); l.push(i, Math.round(n * 2)); } });
  return { n: docs.length, longs: longs.map(x => Math.round(x * 2)), termes: Object.fromEntries(T) };
}
// Sur le disque : la place de chaque passage est écrite en écart avec la précédente, pour des fichiers plus petits
export const serrer = ix => ({ ...ix, termes: Object.fromEntries(Object.entries(ix.termes).map(([k, l]) => { let a = 0; return [k, l.map((x, j) => { if (j % 2) return x; const d = x - a; a = x; return d; })]; })) });
export const ouvrir = ix => { for (const l of Object.values(ix.termes)) for (let j = 0, a = 0; j < l.length; j += 2) l[j] = a += l[j]; ix.moyenne = ix.longs.reduce((a, b) => a + b, 0) / Math.max(1, ix.n); ix.termes = Object.assign(Object.create(null), ix.termes); return ix; };

// ── DEMANDE ── chaque mot de la demande devient un groupe : lui-même, son radical, ses équivalents contrôlés. Seul le meilleur du groupe compte : un synonyme ne compte jamais deux fois.
// Les mots qui posent la question (« définition de », « combien ») comptent peu : ils disent ce qu'on veut savoir, pas de quoi l'on parle.
const QUESTION = new Set('تعريف معني حكم شروط شرط انواع نوع اقسام فرق كيفيه كيفية عدد مده مدة مقدار ماهيه حد هل ضابط مسال مسالة قولهم قولنا تجب يجب يجوز ينقطع تقتضي مراد بيان ذكر عمل'.split(' ').map(m => radical(m)));
// synonymes : radical → [radicaux] ; racines : radical → [radicaux de la même racine]
export function demande(q, { synonymes = null, racines = null } = {}) {
  const vus = new Set(), G = [];
  for (const m of mots(q)) { const r = radical(m); if (vus.has(r)) continue; vus.add(r); const a = new Map([[m, 1], ['~' + r, .85]]); 
    if (m.length >= 4 && /^[بلكفو]/.test(m) && !garde(m)) { const x = '~' + radical(m.slice(1)); if (x.length > 3 && !a.has(x)) a.set(x, .7); }      // « بلمس » cherche aussi « لمس » : seulement dans la demande, l'index ne change pas
    for (const s of synonymes?.get(r) || []) if (!a.has('~' + s)) a.set('~' + s, .7); for (const s of racines?.get(r) || []) if (!a.has('~' + s)) a.set('~' + s, .4); G.push({ mot: m, radical: r, poids: QUESTION.has(r) ? .2 : 1, a: [...a] }); }
  if (G.length && G.every(g => g.poids < 1)) for (const g of G) g.poids = 1;
  return G;
}
const idf = (n, df) => Math.log(1 + (n - df + .5) / (df + .5));
// Rend, pour chaque passage touché : note (BM25) et couverture, la part des mots de la demande, pesés par leur rareté, que le passage contient.
// Un mot absent de l'ouvrage pèse lourd dans la couverture : une demande sur un sujet que le livre ignore reste sous le seuil.
// tous : les index de tous les ouvrages interrogés ensemble. La rareté d'un mot se juge sur l'ensemble, sinon « حديث » serait rare dans un livre de droit.
export function interroger(ix, G, { k = 1.2, b = .4, tous = [ix] } = {}) {
  const S = new Map(), N = tous.reduce((a, x) => a + x.n, 0); let total = 0;
  for (const g of G) {
    const l = g.a.map(([c, p]) => [ix.termes[c], p]).filter(x => x[0]), df = tous.reduce((a, x) => a + Math.max(0, ...g.a.map(([c]) => (x.termes[c]?.length || 0) / 2)), 0), w = g.poids * idf(N, Math.max(df, 2)), meilleur = new Map(); total += w;
    for (const [liste, p] of l) for (let j = 0; j < liste.length; j += 2) { const f = liste[j + 1] / 2, i = liste[j], v = p * f * (k + 1) / (f + k * (1 - b + b * ix.longs[i] / ix.moyenne)); const x = meilleur.get(i); if (!x || v > x[0]) meilleur.set(i, [v, Math.max(p, x?.[1] || 0)]); else if (p > x[1]) x[1] = p; }
    for (const [i, [v, p]] of meilleur) { const s = S.get(i) || { note: 0, couverture: 0, n: 0 }; s.note += w * v; s.couverture += w * p; s.n++; S.set(i, s); }
  }
  for (const s of S.values()) s.couverture = total ? s.couverture / total : 0; return S;
}
// Les mots de la demande sont-ils proches dans le texte ? 1 : tous à la suite ; 0 : épars ou seuls
export function proximite(texte, G) {
  if (G.length < 2) return 1; const ou = new Map(G.map((g, i) => [g, i])), P = []; let n = 0;
  const cles = G.map(g => new Set(g.a.map(x => x[0]))); for (const m of pliee(texte).split(' ')) { n++; const r = '~' + radical(m); cles.forEach((c, i) => { if (c.has(m) || c.has(r)) P.push([n, i]); }); }
  const presents = new Set(P.map(x => x[1])).size; if (presents < 2) return 0; let mieux = Infinity;
  const c = new Map(); let a = 0; for (let z = 0; z < P.length; z++) { c.set(P[z][1], (c.get(P[z][1]) || 0) + 1); while (c.size === presents) { mieux = Math.min(mieux, P[z][0] - P[a][0] + 1); const k = P[a][1], v = c.get(k) - 1; if (v) c.set(k, v); else c.delete(k); a++; } }
  return Math.min(1, presents / mieux) * presents / ou.size;
}
// Le texte contient-il ces mots à la suite, à la lettre (sans voyelles) ?
export const contient = (texte, q) => { const x = pliee(q); return x.length > 3 && (' ' + pliee(texte) + ' ').includes(' ' + x + ' '); };
