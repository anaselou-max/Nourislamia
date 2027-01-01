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
  /*<fichiers>*/const FICHIERS = {"commun":"265aa660","nombres":{"sources":82,"hadiths":35,"tafsirs":6,"coran":10,"sira":7,"anbiya":3,"hadith":21,"fiqh":14,"aqida":10,"akhlaq":5,"tibb":3,"isnad":9},"fr":{"t":"9fc6ac24","c":"966498f2","f":"ea07217c","r":"43f1580d","a":"bf52b629","i":"76cc5c46","m":"47cfeeb2","l":"6d5b893f","p":"6cf53319","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"en":{"t":"bf7bd697","c":"90c2ba42","f":"90e45849","r":"27705966","a":"b97cd66b","i":"1e1fd2f0","m":"af1e4a71","l":"d87a2068","p":"ce73cbc9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"ar":{"t":"9511a346","c":"0cb01523","f":"c52fab14","r":"d94e44c7","a":"b973bcce","i":"d288c28e","m":"086c2e8f","l":"d6f92287","p":"b4330c63","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"es":{"t":"8204a23f","c":"853e55ca","f":"fcf3ffc9","r":"f7fe83f0","a":"b3426475","i":"49cb416d","m":"fefc7965","l":"af12282e","p":"e0f4e761","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"pt":{"t":"d761659b","c":"6572b0e3","f":"5c894cd3","r":"23e509ef","a":"5b98fecd","i":"3ab11b67","m":"1425eda7","l":"d589255f","p":"0024868d","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"id":{"t":"919c8217","c":"a5c1e75e","f":"a8faeac6","r":"c262f6f4","a":"0d5e5868","i":"d1724d01","m":"d6a536fb","l":"a587e968","p":"1451738d","s":"a237f582","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ur":{"t":"a7818453","c":"ad66c257","f":"41ecd96b","r":"765afc9f","a":"78d58478","i":"db4ae546","m":"519105f0","l":"e220a839","p":"12e85bce","s":"da522074","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"bn":{"t":"3a4067f0","c":"d5ca92f1","f":"2c20b13e","r":"69f4e56a","a":"d2a278eb","i":"aa3db789","m":"703a5d8e","l":"c2df8029","p":"439667e5","s":"d666babe","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ms":{"t":"95fe40ac","c":"c7bc25df","f":"d6778efd","r":"edb18331","a":"54e2b90c","i":"84799cfc","m":"bffac883","l":"d2ffa972","p":"3c103e37","s":"d6ec7422","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ha":{"t":"7f7edb52","c":"c57bbae5","f":"1c61227a","r":"85298d7c","a":"ed7999a0","i":"7a2b8832","m":"8b6fe72c","l":"6e7dd970","p":"e6e2095f","s":"9430eae9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"hi":{"t":"863bbdc5","c":"4df134c2","f":"74fb51cc","r":"741cb9aa","a":"8725277e","i":"2c816a72","m":"1a7a0358","l":"f1c0174c","p":"c53711f1","s":"720ad027","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"tr":{"t":"6bddb94d","c":"2bcf3503","f":"e9a7d4ed","r":"0a4e677c","a":"e88defc7","i":"d6393461","m":"0c73c9ef","l":"e9221781","p":"ae2e6327","s":"a02e2446","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"fa":{"t":"c8a2e59b","c":"66457746","f":"229ec66e","r":"50470c96","a":"3c838bba","i":"631d1dcb","m":"ec92be80","l":"83f5e6c4","p":"7d35196f","s":"322306da","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"sw":{"t":"d571c0ea","c":"b042dc06","f":"8086437f","r":"cdfe8ede","a":"512d5703","i":"a9be5309","m":"cfa0a750","l":"c80bbaa5","p":"d5dd7930","s":"9846b973","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"zh-Hans":{"t":"5d024fab","c":"49369ea8","f":"96392217","r":"44f576cc","a":"fda213da","i":"3bcb94c9","m":"4ebe10b3","l":"d4755917","p":"da32d000","s":"f4473fd9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"zh-Hant":{"t":"c68e6c45","c":"c6f4fa02","f":"fc5fb273","r":"94550a86","a":"d5a82918","i":"9be3bfc9","m":"08b72a34","l":"803571e6","p":"3cdb66db","s":"cc8f3f79","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ru":{"t":"206d0446","c":"88fb980b","f":"01a00eaf","r":"7ae81204","a":"d40d63f2","i":"a8d44e17","m":"e2d31b59","l":"a21ce189","p":"8b51a981","s":"3018ef60","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"de":{"t":"3d5efdb8","c":"711acac7","f":"5423a719","r":"8dfebc8f","a":"bf8fa347","i":"034c6c32","m":"927a1d35","l":"6075d6f7","p":"c2ad8a0b","s":"1f8659cb","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"nl":{"t":"2e1f0e6d","c":"d6336ac7","f":"4ecad11f","r":"f5e55994","a":"335c96ca","i":"f2db2dfa","m":"6f05bb2c","l":"c03ba86f","p":"eba14144","s":"bc69e65a","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"it":{"t":"5de95748","c":"41cf32da","f":"e28ee464","r":"560e13fd","a":"2858022e","i":"510537ef","m":"6e3eae7d","l":"02b1c4c8","p":"5f9fc168","s":"dd6d5022","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]}};/*</fichiers>*/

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
  const DOSSIERS = { langues: 't', contenus: 'c', 'contenus/fiches': 'f', 'contenus/sourates': 's', 'assets/rites': 'r', 'assets/arabe/textes': 'a', 'assets/imam/textes': 'i', 'assets/memoire/textes': 'm', 'assets/plus': 'p', 'assets/livres/textes': 'l' };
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
