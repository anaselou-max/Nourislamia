// api/_presentation.js — Phase 4D.4 : présenter un livre ou son auteur n'est pas rapporter un avis. Programme seul, sans IA ; éteint en production (_version.js).
// « Ibn Rushd, auteur malikite, rapporte les avis suivants » et « «مقدمة ابن الصلاح» (ت 643هـ) » se contrôlent au registre : le titre, l'auteur, son école, sa mort. Une seule erreur, ou un mot de trop, et rien n'est levé.
import * as A from './_arabe.js';
import * as X from './_lexique.js';
import { lire } from './_langues.js';
const nus = s => A.pliee(s || '').replace(/ة/g, 'ه').replace(/[^\u0621-\u064a ]/g, ' ').replace(/ +/g, ' ').trim(), plats = s => X.plat(X.ouvrirElision(s || '')).replace(/[’'ʼ‘`]/g, '').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/ +/g, ' ').trim();
// Annoncer, sans dire ce qui est annoncé
const ANNONCE = /^(?:qui )?(?:y )?(?:rapporte|cite|expose|presente|mentionne|recense)(?: ici| ensuite| aussi)?(?: (?:les|des|plusieurs|ces|deux|trois|quatre))?(?: (?:avis|positions|opinions|divergences))(?: (?:suivante?s|des ecoles|des savants|des juristes|differente?s))*$/u;
const METIER = '(?:auteur|juriste|savant|imam|erudit)', MORT = /(?:\(|،|,)?\s*(?:ت|المتوفى سنة|m\.|mort en|décédé en)\s*[.:]?\s*([\d٠-٩]{2,4})\s*(?:هـ|ه|h\.?|de l[’']hégire)?\s*\)?/iu;
let fonds; const lesLivres = () => (fonds ||= Promise.all([lire('assets/livres/registre.json'), lire('assets/corpus/registre.json')]).then(([l, c]) => Object.entries(l.editions).map(([id, e]) => { const o = (Array.isArray(c.ouvrages) ? c.ouvrages.find(o => o.id === id) : c.ouvrages?.[id]) || {}; return { id, mort: e.m, ecole: e.ec || (o.ecole !== 'inconnu' && o.ecole) || '', ar: [e.ar, e.w, ...(o.titres_autres || [])].filter(t => /[\u0621-\u064a]/.test(t || '')).map(nus), titres: [e.nom, e.t].map(t => plats((t || '').replace(/\([^)]*\)/g, ''))).filter(Boolean), noms: [e.a.split('/')[0]].map(plats).filter(x => x.length > 4), nomsAr: [nus(e.aar)].filter(x => x.length > 4) }; })));
// Rend le livre présenté, ou null
export async function presentation(t) {
  let s = t.replace(/\[\[[^\]\n]*\]\]/g, ' ').replace(/[*_«»"“”]/g, ' '); const m = MORT.exec(s); let mort = null; if (m) { mort = +m[1].replace(/[٠-٩]/g, c => c.charCodeAt(0) & 15); s = s.replace(m[0], ' '); }
  const p = ` ${plats(s)} `, n = ` ${nus(s)} `; for (const L of await lesLivres()) {
    let r = p, vu = false; const oter = (l, ou) => { for (const x of l) if (x && ou.includes(` ${x} `)) { vu = true; return x; } return ''; };
    const ar = oter([...L.ar, ...L.nomsAr].sort((a, b) => b.length - a.length), n); if (ar) { if (nus(n.replace(ar, ' ')).split(' ').some(w => w && !['كتاب', 'الامام'].includes(w))) continue; r = r.replace(/[\u0600-\u06ff]+/g, ' '); }
    const fr = oter([...L.titres, ...L.noms].sort((a, b) => b.length - a.length), p); if (fr) r = r.replace(` ${fr} `, ' '); if (!vu || mort !== null && mort !== L.mort) continue;
    r = r.replace(/ +/g, ' ').trim(); if (L.ecole) r = r.replace(new RegExp(`^(?:un )?${METIER} (?:de lecole )?(${X.ECOLES[L.ecole]?.source || 'x{9}'})[a-z]*`, 'u'), '').trim();
    if (!r && (ar || mort !== null) || ANNONCE.test(r)) return L.id;
  } return null;
}
// « Cela ne veut pas dire que chaque mot n'admet qu'un sens » : la phrase refuse une généralité, elle ne pose pas de règle à borner (phase 4A, Q13). Un mot de règle (permis, interdit…), et elle reste jugée comme une règle.
const NE_DIT_PAS = /^(?:mais |or |et |but )?(?:(?:cela|ceci|ce qui precede|this|that) (?:ne (?:veut pas dire|signifie pas|prouve pas)|does not (?:mean|imply))|(?:و)?(?:هذا )?لا يعني (?:هذا |ذلك )?ان)(?= )/u;
export const refuseDeGeneraliser = (t, modes) => NE_DIT_PAS.test(X.plat(t.replace(/\[\[[^\]\n]*\]\]|[*_>]/g, ' ')).trim()) && !modes(t);
