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

const MAX_QUESTION = 9000, MAX_REPONSE = 80000;
const TEXTES = {
  fr: { dir: 'ltr', expQuestion: 'Question', expAnswer: 'Réponse authentifiée', expFooter: 'Sources authentiques avec chaînes de transmission vérifiables', expVerify: 'Chaque réponse provient de sources authentiques (Coran, Sunna, savants reconnus) avec Isnad vérifiable.', compte: 'Connecte-toi pour télécharger le PDF.', limite: 'Trop de PDF à la suite. Réessaie plus tard.', panne: 'PDF indisponible pour le moment.' },
  en: { dir: 'ltr', expQuestion: 'Question', expAnswer: 'Authenticated answer', expFooter: 'Authentic sources with verifiable chains of transmission', expVerify: 'Every answer comes from authentic sources (Quran, Sunna, recognized scholars) with verifiable Isnad.', compte: 'Sign in to download the PDF.', limite: 'Too many PDFs in a row. Try again later.', panne: 'PDF unavailable right now.' },
  ar: { dir: 'rtl', expQuestion: 'السؤال', expAnswer: 'الجواب الموثّق', expFooter: 'مصادر صحيحة بسلاسل إسناد قابلة للتحقق', expVerify: 'كل جواب مأخوذ من مصادر صحيحة (القرآن، السنة، العلماء المعتبرون) بإسناد قابل للتحقق.', compte: 'سجّل الدخول لتنزيل ملف PDF.', limite: 'ملفات كثيرة متتالية. حاول لاحقاً.', panne: 'ملف PDF غير متاح حالياً.' },
  es: { dir: 'ltr', expQuestion: 'Pregunta', expAnswer: 'Respuesta autenticada', expFooter: 'Fuentes auténticas con cadenas de transmisión verificables', expVerify: 'Cada respuesta proviene de fuentes auténticas (Corán, Sunna, sabios reconocidos) con Isnad verificable.', compte: 'Inicia sesión para descargar el PDF.', limite: 'Demasiados PDF seguidos. Inténtalo más tarde.', panne: 'PDF no disponible en este momento.' },
  pt: { dir: 'ltr', expQuestion: 'Pergunta', expAnswer: 'Resposta autenticada', expFooter: 'Fontes autênticas com cadeias de transmissão verificáveis', expVerify: 'Cada resposta vem de fontes autênticas (Alcorão, Suna, sábios reconhecidos) com Isnad verificável.', compte: 'Entre para baixar o PDF.', limite: 'Muitos PDFs seguidos. Tente mais tarde.', panne: 'PDF indisponível no momento.' }
};

const lire = f => readFile(join(process.cwd(), f));
const donnee = (type, b) => `data:${type};base64,${b.toString('base64')}`;
async function embarque(css, dossier) {
  const refs = [...new Set([...css.matchAll(/url\(([^)]+\.woff2)\)/g)].map(m => m[1]))];
  const d = await Promise.all(refs.map(u => lire(join(dossier, u))));
  refs.forEach((u, i) => { css = css.split(`url(${u})`).join(`url(${donnee('font/woff2', d[i])})`); });
  return css;
}
// Le serveur n'a presque aucune police : les pictogrammes et flèches viennent du projet
let base, picto;
const ressources = () => base ||= Promise.all([
  readFile(join(process.cwd(), 'export.css'), 'utf8').then(c => embarque(c, '.')),
  lire('assets/marque/nour-islamia-entete.svg'), lire('assets/marque/nour-islamia-rosace.svg')
]).then(([css, e, r]) => ({ css, entete: donnee('image/svg+xml', e), rosace: donnee('image/svg+xml', r) })).catch(e => { base = null; throw e; });
const NOTO = 'node_modules/@fontsource/noto-emoji';
const pictogrammes = () => picto ||= readFile(join(process.cwd(), NOTO, '400.css'), 'utf8')
  .then(c => embarque(c.replace(/, url\([^)]*\.woff\) format\('woff'\)/g, ''), NOTO)).catch(e => { picto = null; throw e; });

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
  if (!b || !Object.hasOwn(TEXTES, b.lang) || typeof b.question !== 'string' || typeof b.reponse !== 'string' || !b.reponse.trim()) return false;
  return b.question.length <= MAX_QUESTION && b.reponse.length <= MAX_REPONSE;
}

export async function fabriquer({ lang, question, reponse, jour }) {
  const L = TEXTES[lang], { css, entete, rosace } = await ressources();
  const d = /^20\d\d-\d\d-\d\d$/.test(jour) && !isNaN(new Date(jour)) ? new Date(jour + 'T12:00:00Z') : new Date();
  const emoji = /\p{Extended_Pictographic}/u.test(question + reponse) ? await pictogrammes() : '';
  const style = `<style>${css}${emoji}
:root{--serif:'Source Serif 4','Naskh','Nour Fleches','Noto Emoji',serif;--ui:'Readex Pro','Naskh','Nour Fleches','Noto Emoji',sans-serif;--naskh:'Naskh','Nour Fleches','Source Serif 4','Noto Emoji',serif}</style>`;
  const html = nourDocument({ hist: [{ role: 'user', content: question }, { role: 'assistant', content: reponse }], L, lang, date: nourDate(lang, d), iso: d.toISOString().slice(0, 10), css: style, entete, rosace, imprime: false });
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
  const refuser = (statut, code) => res.status(statut).json({ error: { type: code, message: TEXTES[lang][code] } });
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return refuser(405, 'panne'); }
  if (!origineAdmise(req)) return refuser(403, 'panne');
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return refuser(415, 'panne');
  let body;
  try { body = req.body; } catch (e) { return refuser(400, 'panne'); }
  if (!controler(body)) return refuser(400, 'panne');
  lang = body.lang;

  const ip = req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress);
  const { actif, email, panne } = await compte(req);
  if (panne) return refuser(503, 'panne');
  if (actif && !email) return refuser(401, 'compte');
  const limite = await prendre(regles({ mode: 'pdf', ip, email }));
  if (limite) return refuser(429, 'limite');

  try {
    const pdf = await fabriquer(body);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Nour Islamia.pdf"');
    res.status(200).send(pdf);
  } catch (e) {
    console.error('[pdf]', e.message);
    refuser(503, 'panne');
  }
}
