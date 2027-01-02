// api/pdf.js — Fabrique le PDF d'une réponse avec le même gabarit que l'écran (export.js, export.css).
// Seul du texte est reçu : le document est composé ici, sans script et sans accès au réseau.
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import '../export.js';
import { regles, prendre } from './_quota.js';
import { origineAdmise, compte } from './_acces.js';
import { N, admise, textes, message, lire as lireJson } from './_langues.js';
import { CERTAINS, propre, resoudre, fixes, formules, controler as controlerPreche } from './_imam.js';
import { documentPreche, citations } from '../imam-document.js';
import { gardien } from './_coran.js';
import { sansCopie } from '../coran-garde.js';
import { dansNosTextes } from './_preuves.js';

const MAX_QUESTION = 9000, MAX_REPONSE = 80000;
const lire = f => readFile(join(process.cwd(), f)), ecrit = f => readFile(join(process.cwd(), f), 'utf8');
const donnee = (type, b) => `data:${type};base64,${b.toString('base64')}`;
// Un fichier n'est lu qu'une fois par serveur
const lus = new Map();
const une = (cle, f) => { if (!lus.has(cle)) lus.set(cle, f().catch(e => { lus.delete(cle); throw e; })); return lus.get(cle); };
async function embarquer(css, dossier) {
  const refs = [...new Set([...css.matchAll(/url\(([^)]+\.(?:woff2|ttf))\)/g)].map(m => m[1]))];
  const d = await Promise.all(refs.map(u => une(join(dossier, u), async () => donnee(u.endsWith('ttf') ? 'font/ttf' : 'font/woff2', await lire(join(dossier, u))))));
  refs.forEach((u, i) => { css = css.split(`url(${u})`).join(`url(${d[i]})`); });
  return css;
}
// Le serveur n'a presque aucune police. Le chinois et les pictogrammes viennent de paquets découpés en petits fichiers :
// seuls ceux qui contiennent les lettres du document sont embarqués.
const PAQUETS = [
  [/\p{Script=Han}|[\u3000-\u303f\uff00-\uffef]/u, 'noto-sans-sc', ['400', '600']],
  [/\p{Script=Han}|[\u3000-\u303f\uff00-\uffef]/u, 'noto-sans-tc', ['400', '600'], 'zh-Hant'],
  [/\p{Extended_Pictographic}/u, 'noto-emoji', ['400']]
];
async function polices(lang, texte, reponse) {
  const parle = nourParle(lang, reponse);
  const l = [une('export.css', () => ecrit('export.css')).then(css => embarquer(nourPolices(css, { lang: parle, texte }), '.'))];
  for (const [lettres, paquet, graisses, seule] of PAQUETS) if ((!seule || seule === lang) && lettres.test(texte)) for (const g of graisses) {
    const dossier = 'node_modules/@fontsource/' + paquet;
    l.push(une(paquet + g, () => ecrit(join(dossier, g + '.css')).then(c => c.replace(/, url\([^)]*\.woff\) format\('woff'\)/g, '')))
      .then(css => embarquer(nourPolices(css, { lang, texte }), dossier)));
  }
  return (await Promise.all(l)).join('\n');
}
const image = f => une(f, async () => donnee('image/svg+xml', await lire(f)));

let navigateur;
async function ouvrir() {
  if (navigateur) { const b = await navigateur.catch(() => null); if (b && b.connected) return b; }
  navigateur = (async () => {
    // NOUR_CHROMIUM : navigateur local, pour les essais
    const local = process.env.NOUR_CHROMIUM;
    const args = await puppeteer.defaultArgs({ args: local ? ['--no-sandbox'] : chromium.args, headless: 'shell' });
    return puppeteer.launch({ args, headless: 'shell', executablePath: local && existsSync(local) ? local : await chromium.executablePath() });
  })();
  navigateur.catch(() => { navigateur = null; });
  return navigateur;
}

export function controler(b) {
  if (!b || !admise(b.lang) || typeof b.question !== 'string' || typeof b.reponse !== 'string' || !b.reponse.trim()) return false;
  if (b.origine && !admise(b.origine)) return false;
  return b.question.length <= MAX_QUESTION && b.reponse.length <= MAX_REPONSE;
}

// origine : langue d'écriture, quand la réponse affichée est une traduction
export async function fabriquer({ lang, question, reponse, jour, origine = '' }) {
  // La question s'imprime comme la personne l'a écrite ; seule une copie fautive connue (coran-citations.js) y laisse « … » et son verset
  question = sansCopie(question);
  // Un verset n'entre dans le PDF que s'il est, signe pour signe, celui du mushaf contrôlé, avec ses numéros
  reponse = (await gardien({ lang, ou: 'pdf', cadres: true, connu: await dansNosTextes().catch(() => null) })).proteger(reponse).texte;
  const T = await textes(lang), d = /^20\d\d-\d\d-\d\d$/.test(jour) && !isNaN(new Date(jour)) ? new Date(jour + 'T12:00:00Z') : new Date();
  const gabarit = { hist: [{ role: 'user', content: question }, { role: 'assistant', content: reponse }], L: { ...T, dir: N.rtl(lang) ? 'rtl' : 'ltr' }, lang, note: nourNote(T, lang, origine), date: N.date(lang, d), iso: d.toISOString().slice(0, 10), imprime: false, css: '', entete: '', rosace: '' };
  const lettres = nourDocument(gabarit).replace(/<[^>]*>/g, '');                                       // le texte du document, libellés compris
  const [css, entete, rosace] = await Promise.all([polices(lang, lettres, reponse), image('assets/marque/nour-islamia-entete.svg'), image('assets/marque/nour-islamia-rosace.svg')]);
  return imprimer(nourDocument({ ...gabarit, css: `<style>${css}</style>`, entete, rosace }));
}

// Le prêche de l'Espace Imam : les versets et les hadiths sont relus ici dans les fichiers contrôlés, jamais repris de la demande.
// Rend null si une citation n'existe pas ou si un passage du Coran est écrit à la main.
export async function fabriquerPreche(recu) {
  const p = propre(recu); if (!p || !admise(p.lang)) return null;
  const { refs, manquent } = await resoudre(citations(p), p.lang), tous = { ...await fixes(p.lang), ...refs }, F = await formules(), u = await lireJson(`assets/imam/textes/${N.disponible('imam', p.lang)}.json`);
  if (manquent.length || (await controlerPreche(p, tous, u)).some(x => x.gravite === 'bloquer' && CERTAINS.includes(x.code))) return null;
  const brut = documentPreche({ p, refs: tous, F, u }), lettres = brut.slice(brut.indexOf('</style>')).replace(/<[^>]*>/g, '');
  const [css, entete, rosace] = await Promise.all([polices(p.lang, lettres, lettres), image('assets/marque/nour-islamia-entete.svg'), image('assets/marque/nour-islamia-rosace.svg')]);
  return imprimer(documentPreche({ p, refs: tous, F, u, css: `<style>${css}</style>`, entete, rosace }));
}

async function imprimer(html) {
  const b = await ouvrir(), contexte = await b.createBrowserContext();
  try {
    const page = await contexte.newPage();
    page.on('error', e => { navigateur = null; console.error('[pdf] page interrompue', e.message); b.close().catch(() => {}); });
    await page.setJavaScriptEnabled(false);
    await page.setOfflineMode(true);
    await page.emulateMediaType('print');
    await page.setContent(html, { waitUntil: 'load', timeout: 20000 });
    await page.evaluate(async () => { await document.fonts.ready; });
    return Buffer.from(await page.pdf({ preferCSSPageSize: true, printBackground: true, timeout: 30000 }));
  } finally { await contexte.close().catch(() => {}); }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  let lang = 'fr';
  const refuser = async (statut, code) => res.status(statut).json({ error: { type: code, message: await message(lang, { compte: 'pdfCompte', limite: 'pdfLimite' }[code] || 'pdfPanne') } });
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return refuser(405, 'panne'); }
  if (!origineAdmise(req)) return refuser(403, 'panne');
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return refuser(415, 'panne');
  let body;
  try { body = req.body; } catch (e) { return refuser(400, 'panne'); }
  const preche = body && admise(body.lang) && body.preche;
  if (!preche && !controler(body)) return refuser(400, 'panne');
  lang = body.lang;

  const ip = req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress);
  const { actif, email, panne } = await compte(req);
  if (panne) return refuser(503, 'panne');
  if (actif && !email) return refuser(401, 'compte');
  const limite = await prendre(regles({ mode: 'pdf', ip, email }));
  if (limite) return refuser(429, 'limite');

  try {
    const pdf = preche ? await fabriquerPreche(preche) : await fabriquer(body);
    if (!pdf) return refuser(422, 'panne');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Nour Islamia.pdf"');
    res.status(200).send(pdf);
  } catch (e) {
    console.error('[pdf]', e.message);
    refuser(503, 'panne');
  }
}
