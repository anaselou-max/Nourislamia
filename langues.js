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
  /*<fichiers>*/const FICHIERS = {"commun":"265aa660","nombres":{"sources":82,"hadiths":35,"tafsirs":6,"coran":10,"sira":7,"anbiya":3,"hadith":21,"fiqh":14,"aqida":10,"akhlaq":5,"tibb":3,"isnad":9},"fr":{"t":"e2fb3bc6","c":"12701385","f":"f9d0af89","r":"45922ed4","a":"bf52b629","i":"76cc5c46","m":"47cfeeb2","l":"57b7c436","p":"6cf53319","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"en":{"t":"82d9733d","c":"639e26de","f":"03fd19fe","r":"b15bd468","a":"b97cd66b","i":"1e1fd2f0","m":"af1e4a71","l":"de037e5a","p":"ce73cbc9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"ar":{"t":"b1cb7b7b","c":"46de0176","f":"58c07659","r":"fd8b095e","a":"b973bcce","i":"bd645258","m":"086c2e8f","l":"9eb6ac27","p":"b4330c63","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"es":{"t":"9b5bcf26","c":"78616fdf","f":"6a526fde","r":"774f8533","a":"b3426475","i":"49cb416d","m":"fefc7965","l":"e1d73335","p":"e0f4e761","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"pt":{"t":"8ff6e2de","c":"48ce09b8","f":"d0cb2de0","r":"90eb9534","a":"5b98fecd","i":"3ab11b67","m":"1425eda7","l":"31197be3","p":"0024868d","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"id":{"t":"d9c496ca","c":"ca05362f","f":"f20f65af","r":"7c22262d","a":"0d5e5868","i":"d1724d01","m":"d6a536fb","l":"a7592560","p":"1451738d","s":"a237f582","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ur":{"t":"39e8bb11","c":"f53dd812","f":"487b361b","r":"584025b1","a":"78d58478","i":"138bbe72","m":"519105f0","l":"a3b68c89","p":"12e85bce","s":"da522074","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"bn":{"t":"9369785b","c":"4c1faefe","f":"adc4628d","r":"6e1a9529","a":"d2a278eb","i":"d4c60867","m":"703a5d8e","l":"77a30af3","p":"439667e5","s":"d666babe","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ms":{"t":"29550546","c":"60770e87","f":"a91513d4","r":"8232398c","a":"54e2b90c","i":"84799cfc","m":"bffac883","l":"46197120","p":"3c103e37","s":"d6ec7422","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ha":{"t":"a1589d65","c":"279ab5c6","f":"debd9f44","r":"1d66f33d","a":"ed7999a0","i":"6e44e0b6","m":"8b6fe72c","l":"79af0b82","p":"e6e2095f","s":"9430eae9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"hi":{"t":"783d66dc","c":"e237a6c5","f":"a00e7c28","r":"67515b36","a":"8725277e","i":"b22603e8","m":"1a7a0358","l":"f4e0741d","p":"c53711f1","s":"720ad027","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"tr":{"t":"317c6a1a","c":"2e0d5379","f":"835194e2","r":"97bdd701","a":"e88defc7","i":"d6393461","m":"0c73c9ef","l":"3585b2dc","p":"ae2e6327","s":"a02e2446","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"fa":{"t":"d69edd4a","c":"c7ac8f67","f":"5a254349","r":"1afe4222","a":"3c838bba","i":"a4d839ce","m":"ec92be80","l":"fddb0acc","p":"7d35196f","s":"322306da","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"sw":{"t":"4f475aef","c":"34af0d77","f":"de6ed952","r":"1de9849d","a":"512d5703","i":"ad1808af","m":"cfa0a750","l":"b7b1723d","p":"d5dd7930","s":"9846b973","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"zh-Hans":{"t":"3cf2a6b9","c":"33a5ec8f","f":"453e5d1b","r":"9c1d7cc2","a":"fda213da","i":"3bcb94c9","m":"4ebe10b3","l":"e064f986","p":"da32d000","s":"f4473fd9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"zh-Hant":{"t":"28baaf95","c":"635efbdd","f":"cc9f9ea0","r":"8731d6e1","a":"d5a82918","i":"9be3bfc9","m":"08b72a34","l":"43cd5bb2","p":"3cdb66db","s":"cc8f3f79","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ru":{"t":"bd81ce80","c":"6f9b0079","f":"2a1daf2d","r":"2cb49c35","a":"d40d63f2","i":"a8d44e17","m":"e2d31b59","l":"70a018a4","p":"8b51a981","s":"3018ef60","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"de":{"t":"e2da97fc","c":"1a9ed8bb","f":"07c4868a","r":"2779dd79","a":"bf8fa347","i":"89e652df","m":"927a1d35","l":"6bc777c6","p":"c2ad8a0b","s":"1f8659cb","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"nl":{"t":"1798686a","c":"1a79cf77","f":"40bb7d7b","r":"036bc883","a":"335c96ca","i":"f2db2dfa","m":"6f05bb2c","l":"79eb90bd","p":"eba14144","s":"bc69e65a","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"it":{"t":"4d64c75e","c":"74b40df7","f":"e1cecff1","r":"c7301245","a":"2858022e","i":"510537ef","m":"6e3eae7d","l":"39866f88","p":"5f9fc168","s":"dd6d5022","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]}};/*</fichiers>*/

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
