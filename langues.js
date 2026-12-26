// langues.js — Registre des langues de Nour Islamia. Un seul endroit pour la page, le lecteur du Coran,
// les guides, l'export, les fonctions du serveur et les tests. Les textes sont dans langues/, contenus/ et assets/rites/.
// Script classique et module à la fois : tout passe par globalThis.NOUR_LANGUES.
(() => {
  if (globalThis.NOUR_LANGUES) return;                        // déjà lu par la page
  // etat : publiee = en ligne (relecture humaine ou décision du propriétaire, voir docs/langues/relectures.json) ; relecture = complète, en attente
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
    id: { nom: 'Bahasa Indonesia', etat: 'publiee', coran: 'id', secours: ['ms', 'en'], loc: 'id-ID' },
    ur: { nom: 'اردو', court: 'اردو', rtl: true, point: '۔', etat: 'publiee', coran: 'ur', secours: ['en'], loc: 'ur-PK-u-nu-latn' },
    bn: { nom: 'বাংলা', court: 'বাংলা', point: '।', etat: 'publiee', coran: 'bn', secours: ['en'], loc: 'bn-BD', chiffres: 0x9e6, duree: '{h} ঘণ্টা {m} মিনিট|{m} মিনিট' },
    ms: { nom: 'Bahasa Melayu', etat: 'publiee', coran: null, secours: ['id', 'en'], loc: 'ms-MY' },
    ha: { nom: 'Hausa', etat: 'publiee', coran: 'ha', secours: ['en'], loc: 'ha-NG', duree: 'awa {h} da minti {m}|minti {m}', jour: '{j} ga {m}, {a}', mois: 'Janairu Faburairu Maris Afirilu Mayu Yuni Yuli Agusta Satumba Oktoba Nuwamba Disamba' },
    hi: { nom: 'हिन्दी', court: 'हिन्दी', point: '।', etat: 'publiee', coran: 'hi', secours: ['en'], loc: 'hi-IN-u-nu-latn', duree: '{h} घंटे {m} मिनट|{m} मिनट' },
    tr: { nom: 'Türkçe', etat: 'publiee', coran: 'tr', secours: ['en'], loc: 'tr-TR', duree: '{h} sa {m} dk|{m} dk' },
    fa: { nom: 'فارسی', court: 'فارسی', rtl: true, etat: 'publiee', coran: 'fa', secours: ['en'], loc: 'fa-IR-u-ca-gregory', chiffres: 0x6f0, duree: '{h} ساعت و {m} دقیقه|{m} دقیقه' },
    sw: { nom: 'Kiswahili', etat: 'publiee', coran: 'sw', secours: ['en'], loc: 'sw-TZ' },
    'zh-Hans': { nom: '简体中文', court: '简体', point: '。', etat: 'publiee', coran: 'zh-Hans', secours: ['en'], loc: 'zh-CN', duree: '{h} 小时 {m} 分钟|{m} 分钟' },
    'zh-Hant': { nom: '繁體中文', court: '繁體', point: '。', etat: 'publiee', coran: null, secours: ['zh-Hans', 'en'], loc: 'zh-TW' },
    ru: { nom: 'Русский', etat: 'publiee', coran: null, consulter: 'russian_rwwad', secours: ['en'], loc: 'ru-RU' },
    de: { nom: 'Deutsch', etat: 'publiee', coran: 'de', secours: ['en'], loc: 'de-DE', duree: '{h} Std. {m} Min.|{m} Min.' },
    nl: { nom: 'Nederlands', etat: 'publiee', coran: 'nl', secours: ['en'], loc: 'nl-NL', duree: '{h} uur {m} min|{m} min' },
    it: { nom: 'Italiano', etat: 'publiee', coran: null, consulter: 'italian_rwwad', secours: ['en'], loc: 'it-IT' }
  };
  const CODES = Object.keys(LANGUES);
  // Écrit par outils/langues/construire.mjs : empreinte de chaque fichier et parties traduites. Ne pas modifier à la main.
  /*<fichiers>*/const FICHIERS = {"commun":"d6e63dc8","nombres":{"sources":82,"hadiths":35,"tafsirs":6,"coran":10,"sira":7,"anbiya":3,"hadith":21,"fiqh":14,"aqida":10,"akhlaq":5,"tibb":3,"isnad":9},"fr":{"t":"9f98edc3","c":"6d2be9ca","f":"80932312","r":"45922ed4","a":"4598da92","i":"490b995d","m":"47cfeeb2","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire"]},"en":{"t":"65f22280","c":"193b2f8d","f":"c7d5a663","r":"b15bd468","a":"ecbf56a9","i":"0570683c","m":"af1e4a71","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire"]},"ar":{"t":"67b4b7e5","c":"d9a7127c","f":"ef40050a","r":"fd8b095e","a":"25b71ca4","i":"a7d506b0","m":"086c2e8f","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire"]},"es":{"t":"603b7302","c":"a47c9ad4","f":"0d6e769d","r":"774f8533","a":"3f3c0575","i":"186e9f31","m":"fefc7965","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire"]},"pt":{"t":"6e0a4722","c":"3ee1d310","f":"bc0c8691","r":"90eb9534","a":"7cb7cc74","i":"94d8550e","m":"1425eda7","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire"]},"id":{"t":"b94d897f","c":"84a21bec","f":"0748e7dd","r":"7c22262d","a":"ce95a005","i":"ac9dbf3a","m":"d6a536fb","s":"a237f582","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","sourates"]},"ur":{"t":"856f30eb","c":"0f919d85","f":"8efb9927","r":"584025b1","a":"f61d44c2","i":"fb07ca2a","m":"519105f0","s":"da522074","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","sourates"]},"bn":{"t":"e1f7de21","c":"5b9483cb","f":"be22aade","r":"6e1a9529","a":"507c1658","i":"f67094a1","m":"703a5d8e","s":"d666babe","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","sourates"]},"ms":{"t":"bf455182","c":"1bd11281","f":"369b970a","r":"8232398c","a":"b2af20e8","i":"9e11ed8a","m":"bffac883","s":"d6ec7422","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","sourates"]},"ha":{"t":"4d58e517","c":"5603b81e","f":"eb7e9a21","r":"1d66f33d","a":"d3571c5d","i":"aec0d254","m":"8b6fe72c","s":"9430eae9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","sourates"]},"hi":{"t":"b1655eed","c":"63dca05e","f":"970fe027","r":"67515b36","a":"3a623980","i":"dc8b9f15","m":"1a7a0358","s":"720ad027","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","sourates"]},"tr":{"t":"e2f8271d","c":"e2f67425","f":"8e669804","r":"97bdd701","a":"79548c5a","i":"71537a26","m":"0c73c9ef","s":"a02e2446","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","sourates"]},"fa":{"t":"48d881b3","c":"26a4b788","f":"2f895d7c","r":"1afe4222","a":"e9ab2aab","i":"68aef306","m":"ec92be80","s":"322306da","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","sourates"]},"sw":{"t":"ea554685","c":"9642ef3f","f":"99b2cc82","r":"1de9849d","a":"d480ca32","i":"b9eef9ce","m":"cfa0a750","s":"9846b973","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","sourates"]},"zh-Hans":{"t":"81abf89d","c":"2eab8f60","f":"5d3cc4fa","r":"9c1d7cc2","a":"41c47b70","i":"f0c8cd4f","m":"4ebe10b3","s":"f4473fd9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","sourates"]},"zh-Hant":{"t":"b26aef61","c":"dda5afa2","f":"6e574f4c","r":"8731d6e1","a":"0aaadfc7","i":"c357809f","m":"08b72a34","s":"cc8f3f79","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","sourates"]},"ru":{"t":"3302a8ba","c":"12d07680","f":"b16ee251","r":"2cb49c35","a":"2b1a335f","i":"551fd631","m":"e2d31b59","s":"3018ef60","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","sourates"]},"de":{"t":"2638e719","c":"34ea447f","f":"3d8b297f","r":"2779dd79","a":"435afbe2","i":"bfdea38a","m":"927a1d35","s":"1f8659cb","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","sourates"]},"nl":{"t":"cf9a5ba1","c":"6847d8ea","f":"5bde338f","r":"036bc883","a":"685d99b1","i":"d3b328c3","m":"6f05bb2c","s":"bc69e65a","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","sourates"]},"it":{"t":"9545dccf","c":"910f2f73","f":"7430b24c","r":"c7301245","a":"891369e4","i":"fd664bc3","m":"6e3eae7d","s":"dd6d5022","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","sourates"]}};/*</fichiers>*/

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
  const virgule = c => (rtl(c) ? '، ' : c.startsWith('zh') ? '，' : ', '), deuxPoints = c => (c === 'fr' ? '\u00a0: ' : c.startsWith('zh') ? '：' : ': ');
  const duree = (c, minutes) => {
    const h = Math.floor(minutes / 60), m = minutes % 60, u = (n, unit) => nombre(c, n, { style: 'unit', unit, unitDisplay: 'narrow' });
    return LANGUES[c].duree ? dire(c, LANGUES[c].duree.split('|')[h ? 0 : 1], { h, m }) : (h ? u(h, 'hour') + ' ' : '') + u(m, 'minute');
  };
  // Date du jour en toutes lettres.
  const date = (c, d, o = { day: 'numeric', month: 'long', year: 'numeric' }) => {
    if (LANGUES[c].mois) return dire(c, LANGUES[c].jour, { j: d.getDate(), m: LANGUES[c].mois.split(' ')[d.getMonth()], a: d.getFullYear() });
    try { return new Intl.DateTimeFormat(LANGUES[c].loc, o).format(d); } catch (e) { return d.toISOString().slice(0, 10); }
  };
  // Première langue où cette partie existe : la langue demandée, puis ses langues de secours, puis le français
  const disponible = (partie, c) => [c, ...LANGUES[c].secours, 'fr'].find(x => FICHIERS[x]?.parties.includes(partie));
  const DOSSIERS = { langues: 't', contenus: 'c', 'contenus/fiches': 'f', 'contenus/sourates': 's', 'assets/rites': 'r', 'assets/arabe/textes': 'a', 'assets/imam/textes': 'i', 'assets/memoire/textes': 'm' };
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
