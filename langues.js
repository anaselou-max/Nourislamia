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
  /*<fichiers>*/const FICHIERS = {"commun":"265aa660","nombres":{"sources":82,"hadiths":35,"tafsirs":6,"coran":10,"sira":7,"anbiya":3,"hadith":21,"fiqh":14,"aqida":10,"akhlaq":5,"tibb":3,"isnad":9},"fr":{"t":"26020bd4","c":"6d2be9ca","f":"12656afe","r":"45922ed4","a":"bf52b629","i":"490b995d","m":"47cfeeb2","l":"ef349385","p":"6cf53319","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"en":{"t":"fc28f7f2","c":"193b2f8d","f":"c31c68a2","r":"b15bd468","a":"b97cd66b","i":"0570683c","m":"af1e4a71","l":"9be09e8d","p":"ce73cbc9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"ar":{"t":"f1d81413","c":"d9a7127c","f":"1d819b1b","r":"fd8b095e","a":"b973bcce","i":"a7d506b0","m":"086c2e8f","l":"eae5f728","p":"b4330c63","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"es":{"t":"ef49c828","c":"a47c9ad4","f":"ebf8c161","r":"774f8533","a":"b3426475","i":"186e9f31","m":"fefc7965","l":"e42a2112","p":"e0f4e761","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"pt":{"t":"0136b7e7","c":"3ee1d310","f":"737d3019","r":"90eb9534","a":"5b98fecd","i":"94d8550e","m":"1425eda7","l":"eee3ca57","p":"0024868d","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"id":{"t":"72b4ff53","c":"84a21bec","f":"f6fb543e","r":"7c22262d","a":"0d5e5868","i":"ac9dbf3a","m":"d6a536fb","l":"4b2eb00f","p":"1451738d","s":"a237f582","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ur":{"t":"194faf6c","c":"0f919d85","f":"2d75a146","r":"584025b1","a":"78d58478","i":"fb07ca2a","m":"519105f0","l":"4510408a","p":"12e85bce","s":"da522074","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"bn":{"t":"6aea0d61","c":"5b9483cb","f":"ed5eea9b","r":"6e1a9529","a":"d2a278eb","i":"f67094a1","m":"703a5d8e","l":"919aec9f","p":"439667e5","s":"d666babe","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ms":{"t":"ab544e89","c":"1bd11281","f":"7f6e49da","r":"8232398c","a":"54e2b90c","i":"9e11ed8a","m":"bffac883","l":"638960b3","p":"3c103e37","s":"d6ec7422","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ha":{"t":"8165ba67","c":"5603b81e","f":"76b83f57","r":"1d66f33d","a":"ed7999a0","i":"aec0d254","m":"8b6fe72c","l":"f3161b04","p":"e6e2095f","s":"9430eae9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"hi":{"t":"a6c4704a","c":"63dca05e","f":"0b83eed3","r":"67515b36","a":"8725277e","i":"dc8b9f15","m":"1a7a0358","l":"65c5d50a","p":"c53711f1","s":"720ad027","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"tr":{"t":"d531f59b","c":"e2f67425","f":"467b3ef1","r":"97bdd701","a":"e88defc7","i":"71537a26","m":"0c73c9ef","l":"2326ff88","p":"ae2e6327","s":"a02e2446","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"fa":{"t":"78289938","c":"26a4b788","f":"1a8523dc","r":"1afe4222","a":"3c838bba","i":"68aef306","m":"ec92be80","l":"2189d6ca","p":"7d35196f","s":"322306da","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"sw":{"t":"66c4985f","c":"9642ef3f","f":"e0290cf8","r":"1de9849d","a":"512d5703","i":"b9eef9ce","m":"cfa0a750","l":"4a015a57","p":"d5dd7930","s":"9846b973","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"zh-Hans":{"t":"cbe049b8","c":"2eab8f60","f":"40b15623","r":"9c1d7cc2","a":"fda213da","i":"f0c8cd4f","m":"4ebe10b3","l":"f44a9145","p":"da32d000","s":"f4473fd9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"zh-Hant":{"t":"6f2b25d9","c":"dda5afa2","f":"55358ee2","r":"8731d6e1","a":"d5a82918","i":"c357809f","m":"08b72a34","l":"e0dd487d","p":"3cdb66db","s":"cc8f3f79","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ru":{"t":"109d72d8","c":"12d07680","f":"31d15032","r":"2cb49c35","a":"d40d63f2","i":"551fd631","m":"e2d31b59","l":"8ce194de","p":"8b51a981","s":"3018ef60","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"de":{"t":"060285eb","c":"34ea447f","f":"50f7599b","r":"2779dd79","a":"bf8fa347","i":"bfdea38a","m":"927a1d35","l":"63be1777","p":"c2ad8a0b","s":"1f8659cb","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"nl":{"t":"e7dc5344","c":"6847d8ea","f":"1c66e21b","r":"036bc883","a":"335c96ca","i":"d3b328c3","m":"6f05bb2c","l":"89c4bbbc","p":"eba14144","s":"bc69e65a","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"it":{"t":"132941d6","c":"910f2f73","f":"cba857bf","r":"c7301245","a":"2858022e","i":"fd664bc3","m":"6e3eae7d","l":"8a464fed","p":"5f9fc168","s":"dd6d5022","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]}};/*</fichiers>*/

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
