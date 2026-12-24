// langues.js — Registre des langues de Nour Islamia. Un seul endroit pour la page, le lecteur du Coran,
// les guides, l'export, les fonctions du serveur et les tests. Les textes sont dans langues/, contenus/ et assets/rites/.
// Script classique et module à la fois : tout passe par globalThis.NOUR_LANGUES.
(() => {
  if (globalThis.NOUR_LANGUES) return;                        // déjà lu par la page
  // etat : publiee = en ligne ; relecture = complète, attend un relecteur humain ; ebauche = partielle
  // coran : édition proposée d'office dans le lecteur (dossier de assets/coran/), null = aucune édition publiée et autorisée
  // consulter : édition à lire sur QuranEnc.com, dont la reprise n'est pas encore autorisée
  // secours : langues affichées, dans l'ordre, quand un texte n'existe pas encore dans celle-ci
  // loc : réglage de date et de nombre ; chiffres : premier chiffre (le zéro) de la langue ; point : son point final
  // duree : « 8 heures 59 minutes », puis les minutes seules, quand l'écriture du navigateur est trop abrégée ; mois et jour : pour le haoussa, que les navigateurs ne connaissent pas
  const LANGUES = {
    fr: { nom: 'Français', etat: 'publiee', coran: 'fr', secours: [], loc: 'fr-FR' },
    en: { nom: 'English', etat: 'publiee', coran: 'en', secours: ['fr'], loc: 'en-GB' },
    ar: { nom: 'العربية', court: 'العربية', rtl: true, etat: 'publiee', coran: 'ar', secours: ['en'], loc: 'ar-u-nu-latn' },
    es: { nom: 'Español', etat: 'publiee', coran: 'es', secours: ['en'], loc: 'es-419' },
    pt: { nom: 'Português', etat: 'publiee', coran: 'pt', secours: ['es'], loc: 'pt-BR' },
    id: { nom: 'Bahasa Indonesia', etat: 'relecture', coran: 'id', secours: ['ms', 'en'], loc: 'id-ID' },
    ur: { nom: 'اردو', court: 'اردو', rtl: true, point: '۔', etat: 'relecture', coran: 'ur', secours: ['en'], loc: 'ur-PK-u-nu-latn' },
    bn: { nom: 'বাংলা', court: 'বাংলা', point: '।', etat: 'relecture', coran: 'bn', secours: ['en'], loc: 'bn-BD', chiffres: 0x9e6, duree: '{h} ঘণ্টা {m} মিনিট|{m} মিনিট' },
    ms: { nom: 'Bahasa Melayu', etat: 'relecture', coran: null, secours: ['id', 'en'], loc: 'ms-MY' },
    ha: { nom: 'Hausa', etat: 'relecture', coran: 'ha', secours: ['en'], loc: 'ha-NG', duree: 'awa {h} da minti {m}|minti {m}', jour: '{j} ga {m}, {a}', mois: 'Janairu Faburairu Maris Afirilu Mayu Yuni Yuli Agusta Satumba Oktoba Nuwamba Disamba' },
    hi: { nom: 'हिन्दी', court: 'हिन्दी', point: '।', etat: 'relecture', coran: 'hi', secours: ['en'], loc: 'hi-IN-u-nu-latn', duree: '{h} घंटे {m} मिनट|{m} मिनट' },
    tr: { nom: 'Türkçe', etat: 'relecture', coran: 'tr', secours: ['en'], loc: 'tr-TR', duree: '{h} sa {m} dk|{m} dk' },
    fa: { nom: 'فارسی', court: 'فارسی', rtl: true, etat: 'relecture', coran: 'fa', secours: ['en'], loc: 'fa-IR-u-ca-gregory', chiffres: 0x6f0, duree: '{h} ساعت و {m} دقیقه|{m} دقیقه' },
    sw: { nom: 'Kiswahili', etat: 'relecture', coran: 'sw', secours: ['en'], loc: 'sw-TZ' },
    bm: { nom: 'Bamanankan', etat: 'ebauche', coran: null, secours: ['fr'], loc: 'fr-FR' },
    snk: { nom: 'Sooninkanxanne', etat: 'ebauche', coran: null, secours: ['fr'], loc: 'fr-FR' },
    'zh-Hans': { nom: '简体中文', court: '简体', point: '。', etat: 'relecture', coran: 'zh-Hans', secours: ['en'], loc: 'zh-CN', duree: '{h} 小时 {m} 分钟|{m} 分钟' },
    'zh-Hant': { nom: '繁體中文', court: '繁體', point: '。', etat: 'relecture', coran: null, secours: ['zh-Hans', 'en'], loc: 'zh-TW' },
    ru: { nom: 'Русский', etat: 'relecture', coran: null, consulter: 'russian_rwwad', secours: ['en'], loc: 'ru-RU' },
    de: { nom: 'Deutsch', etat: 'relecture', coran: 'de', secours: ['en'], loc: 'de-DE', duree: '{h} Std. {m} Min.|{m} Min.' },
    nl: { nom: 'Nederlands', etat: 'relecture', coran: 'nl', secours: ['en'], loc: 'nl-NL', duree: '{h} uur {m} min|{m} min' },
    it: { nom: 'Italiano', etat: 'relecture', coran: null, consulter: 'italian_rwwad', secours: ['en'], loc: 'it-IT' }
  };
  const CODES = Object.keys(LANGUES);
  // Écrit par outils/langues/construire.mjs : empreinte de chaque fichier et parties traduites. Ne pas modifier à la main.
  /*<fichiers>*/const FICHIERS = {"commun":"d6e63dc8","nombres":{"sources":82,"hadiths":35,"tafsirs":6,"coran":10,"sira":7,"anbiya":3,"hadith":21,"fiqh":14,"aqida":10,"akhlaq":5,"tibb":3,"isnad":9},"fr":{"t":"dba0e20a","c":"6d2be9ca","f":"80932312","r":"584ca464","parties":["textes","mots","hadiths","sources","sujets","fiches","rites"]},"en":{"t":"9b132adc","c":"193b2f8d","f":"c7d5a663","r":"8888c17c","parties":["textes","mots","hadiths","sources","sujets","fiches","rites"]},"ar":{"t":"a3694607","c":"d9a7127c","f":"ef40050a","r":"acf35ba2","parties":["textes","mots","hadiths","sources","sujets","fiches","rites"]},"es":{"t":"c2e39cec","c":"a47c9ad4","f":"0d6e769d","r":"eb7658a9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites"]},"pt":{"t":"e30c08dd","c":"3ee1d310","f":"bc0c8691","r":"e7f4bee2","parties":["textes","mots","hadiths","sources","sujets","fiches","rites"]},"id":{"t":"e33014d7","c":"04fe9168","f":"f2545345","r":"2b5f81fc","s":"a237f582","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","sourates"]},"ur":{"t":"50db4785","c":"0f919d85","f":"8efb9927","r":"c2f9a3a2","s":"da522074","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","sourates"]},"bn":{"t":"bf52f006","c":"2d23f3fb","f":"cffd6091","r":"d57a2c13","s":"7e30ed5c","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","sourates"]},"ms":{"t":"45f4665f","c":"ff2595f1","f":"975014ff","r":"bec1d888","s":"d6ec7422","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","sourates"]},"ha":{"t":"f92da805","c":"5603b81e","f":"eb7e9a21","r":"4ba25234","s":"9430eae9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","sourates"]},"hi":{"t":"3163ec4e","c":"63dca05e","f":"970fe027","r":"25287547","s":"720ad027","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","sourates"]},"tr":{"t":"62f1f516","c":"fc304a21","f":"b957c0ac","r":"514097a8","s":"a02e2446","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","sourates"]},"fa":{"t":"1f8a7428","c":"26a4b788","f":"2f895d7c","r":"1b545d5c","s":"322306da","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","sourates"]},"sw":{"t":"5aba452f","c":"9642ef3f","f":"99b2cc82","r":"bc10790e","s":"9846b973","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","sourates"]},"bm":{"t":"8d3c4d91","parties":["textes"]},"snk":{"t":"0a412b0d","parties":["textes"]},"zh-Hans":{"t":"327af541","c":"2f0dbb0f","f":"8a1e800f","r":"c4831c4c","s":"f4473fd9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","sourates"]},"zh-Hant":{"t":"d66a00ef","c":"8d0903a9","f":"e6ebf17d","r":"88a1f301","s":"cc8f3f79","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","sourates"]},"ru":{"t":"6f55b041","c":"ce414570","f":"ac8c9db5","r":"73bf5b63","s":"3018ef60","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","sourates"]},"de":{"t":"76ab2d00","c":"34ea447f","f":"3d8b297f","r":"1ea36bb1","s":"1f8659cb","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","sourates"]},"nl":{"t":"d08d1566","c":"6847d8ea","f":"5bde338f","r":"df6c89fc","s":"bc69e65a","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","sourates"]},"it":{"t":"6919bd30","c":"d775c581","f":"b30779a5","r":"a71638fe","s":"dd6d5022","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","sourates"]}};/*</fichiers>*/

  const connue = c => Object.hasOwn(LANGUES, c);
  const rtl = c => !!LANGUES[c]?.rtl;
  const court = c => LANGUES[c].court || c.toUpperCase();
  const publiee = c => LANGUES[c]?.etat === 'publiee';
  // Les langues en attente n'existent que dans la version d'essai
  const offertes = essai => CODES.filter(c => essai || publiee(c));

  // Chiffres de la langue : persans et bengalis ; ailleurs, les chiffres courants
  const chiffres = (c, s) => { const z = LANGUES[c]?.chiffres; return z ? String(s).replace(/\d/g, n => String.fromCharCode(z + +n)) : String(s); };
  // Remplace {n}, {l}… ; un nombre prend les chiffres de la langue
  const dire = (c, t, v = {}) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] === undefined ? m : typeof v[k] === 'number' ? chiffres(c, v[k]) : v[k]));
  const regles = {};
  // affiche : ce qui s'écrit à la place du nombre, s'il faut autre chose que lui (« 900+400 »)
  const pluriel = (c, formes, n, affiche = nombre(c, n)) => { let q = 'other'; try { q = (regles[c] ||= new Intl.PluralRules(LANGUES[c].loc)).select(n); } catch (e) {} return dire(c, formes[q] ?? formes.other, { n: affiche }); };
  const nombre = (c, n, o) => { try { return new Intl.NumberFormat([LANGUES[c].loc, 'en-GB'], o).format(n); } catch (e) { return String(n); } };
  // Ponctuation de la langue, pour les phrases composées par l'app
  const virgule = c => (rtl(c) ? '، ' : c.startsWith('zh') ? '，' : ', '), deuxPoints = c => (c === 'fr' || LANGUES[c]?.etat === 'ebauche' ? '\u00a0: ' : c.startsWith('zh') ? '：' : ': ');
  const duree = (c, minutes) => {
    const h = Math.floor(minutes / 60), m = minutes % 60, u = (n, unit) => nombre(c, n, { style: 'unit', unit, unitDisplay: 'narrow' });
    return LANGUES[c].duree ? dire(c, LANGUES[c].duree.split('|')[h ? 0 : 1], { h, m }) : (h ? u(h, 'hour') + ' ' : '') + u(m, 'minute');
  };
  // Date du jour en toutes lettres. Bambara et soninké : aucune table de dates sûre, la date s'écrit en chiffres.
  const date = (c, d, o = { day: 'numeric', month: 'long', year: 'numeric' }) => {
    if (LANGUES[c].etat === 'ebauche') return [d.getDate(), d.getMonth() + 1, d.getFullYear()].map(x => String(x).padStart(2, '0')).join('/');
    if (LANGUES[c].mois) return dire(c, LANGUES[c].jour, { j: d.getDate(), m: LANGUES[c].mois.split(' ')[d.getMonth()], a: d.getFullYear() });
    try { return new Intl.DateTimeFormat(LANGUES[c].loc, o).format(d); } catch (e) { return d.toISOString().slice(0, 10); }
  };
  // Première langue où cette partie existe : la langue demandée, puis ses langues de secours, puis le français
  const disponible = (partie, c) => [c, ...LANGUES[c].secours, 'fr'].find(x => FICHIERS[x]?.parties.includes(partie));
  const DOSSIERS = { langues: 't', contenus: 'c', 'contenus/fiches': 'f', 'contenus/sourates': 's', 'assets/rites': 'r' };
  const chemin = f => { const [, d, c] = f.match(/^(.+)\/([\w-]+)\.json$/) || [], e = c === 'commun' ? FICHIERS.commun : FICHIERS[c]?.[DOSSIERS[d]]; return f + (e ? '?v=' + e : ''); };
  // Un texte absent d'une langue garde celui du français ; les formes du pluriel, elles, ne se mélangent jamais
  const fondre = (a, b) => (b === undefined ? a : Array.isArray(a) || typeof a !== 'object' || 'other' in b ? b : Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, k in b ? (k in a ? fondre(a[k], b[k]) : b[k]) : a[k]])));
  // Lit un fichier JSON ; un réseau hésitant a droit à trois essais
  const lire = async url => {
    for (let essai = 0; ; essai++) {
      try { const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + url); return await r.json(); }
      catch (e) { if (essai === 2) throw e; await new Promise(ok => setTimeout(ok, 300 * 3 ** essai)); }
    }
  };

  globalThis.NOUR_LANGUES = { LANGUES, CODES, FICHIERS, connue, rtl, court, publiee, offertes, chiffres, dire, pluriel, nombre, duree, virgule, deuxPoints, date, disponible, chemin, fondre, lire };
})();
