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
  /*<fichiers>*/const FICHIERS = {"commun":"265aa660","nombres":{"sources":82,"hadiths":35,"tafsirs":6,"coran":10,"sira":7,"anbiya":3,"hadith":21,"fiqh":14,"aqida":10,"akhlaq":5,"tibb":3,"isnad":9},"fr":{"t":"21815d16","c":"03bf755d","f":"12656afe","r":"45922ed4","a":"bf52b629","i":"ce3baaa2","m":"47cfeeb2","l":"8c840d57","p":"6cf53319","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"en":{"t":"bec121d3","c":"24c05902","f":"c31c68a2","r":"b15bd468","a":"b97cd66b","i":"da609223","m":"af1e4a71","l":"aaed9e33","p":"ce73cbc9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"ar":{"t":"d36467ee","c":"fb20065e","f":"1d819b1b","r":"fd8b095e","a":"b973bcce","i":"c1f84a7e","m":"086c2e8f","l":"4bd7c4f2","p":"b4330c63","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"es":{"t":"298b0c4f","c":"61e091fe","f":"ebf8c161","r":"774f8533","a":"b3426475","i":"9610fd2f","m":"fefc7965","l":"443b0101","p":"e0f4e761","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"pt":{"t":"9817cc8a","c":"40afd9ab","f":"737d3019","r":"90eb9534","a":"5b98fecd","i":"f910d3b4","m":"1425eda7","l":"47a936d5","p":"0024868d","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres"]},"id":{"t":"9b9bf5d8","c":"d83624f6","f":"f6fb543e","r":"7c22262d","a":"0d5e5868","i":"3466f8a4","m":"d6a536fb","l":"c83db1e1","p":"1451738d","s":"a237f582","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ur":{"t":"c108c8d9","c":"8b7aadf5","f":"2d75a146","r":"584025b1","a":"78d58478","i":"9353f00f","m":"519105f0","l":"f118afdd","p":"12e85bce","s":"da522074","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"bn":{"t":"8f4b2ec1","c":"fc986fef","f":"ed5eea9b","r":"6e1a9529","a":"d2a278eb","i":"ed42bd23","m":"703a5d8e","l":"246407bd","p":"439667e5","s":"d666babe","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ms":{"t":"14f0ea02","c":"ba61c186","f":"7f6e49da","r":"8232398c","a":"54e2b90c","i":"ffc6fdc0","m":"bffac883","l":"347e5540","p":"3c103e37","s":"d6ec7422","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ha":{"t":"ad07ee37","c":"7b469e0e","f":"76b83f57","r":"1d66f33d","a":"ed7999a0","i":"a4e67dd0","m":"8b6fe72c","l":"661ad4af","p":"e6e2095f","s":"9430eae9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"hi":{"t":"52c533a1","c":"cf3f2e52","f":"0b83eed3","r":"67515b36","a":"8725277e","i":"24c6fff9","m":"1a7a0358","l":"5b0276fa","p":"c53711f1","s":"720ad027","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"tr":{"t":"fe48d6d0","c":"0561b93c","f":"467b3ef1","r":"97bdd701","a":"e88defc7","i":"b046115a","m":"0c73c9ef","l":"22004543","p":"ae2e6327","s":"a02e2446","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"fa":{"t":"ba63eefa","c":"8d18b2c2","f":"1a8523dc","r":"1afe4222","a":"3c838bba","i":"9f36d1f7","m":"ec92be80","l":"8489fc75","p":"7d35196f","s":"322306da","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"sw":{"t":"bb488a55","c":"213ad8a2","f":"e0290cf8","r":"1de9849d","a":"512d5703","i":"43ee2fb1","m":"cfa0a750","l":"379cf9d8","p":"d5dd7930","s":"9846b973","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"zh-Hans":{"t":"38aa8ad7","c":"706b7cf7","f":"40b15623","r":"9c1d7cc2","a":"fda213da","i":"e47e0cdb","m":"4ebe10b3","l":"e603f66c","p":"da32d000","s":"f4473fd9","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"zh-Hant":{"t":"ef983451","c":"1771ab04","f":"55358ee2","r":"8731d6e1","a":"d5a82918","i":"1341bff2","m":"08b72a34","l":"a702bfb7","p":"3cdb66db","s":"cc8f3f79","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"ru":{"t":"f952acb7","c":"5cbae73b","f":"31d15032","r":"2cb49c35","a":"d40d63f2","i":"7939c025","m":"e2d31b59","l":"3126e7d2","p":"8b51a981","s":"3018ef60","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"de":{"t":"158dddf0","c":"6d29a635","f":"50f7599b","r":"2779dd79","a":"bf8fa347","i":"3aeb737c","m":"927a1d35","l":"6af544d3","p":"c2ad8a0b","s":"1f8659cb","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"nl":{"t":"998d2909","c":"05e6f6ce","f":"1c66e21b","r":"036bc883","a":"335c96ca","i":"a4a07af6","m":"6f05bb2c","l":"57dc374b","p":"eba14144","s":"bc69e65a","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]},"it":{"t":"0a4b5a55","c":"d137a6fe","f":"cba857bf","r":"c7301245","a":"2858022e","i":"743d0eaf","m":"6e3eae7d","l":"293dee83","p":"5f9fc168","s":"dd6d5022","parties":["textes","mots","hadiths","sources","sujets","fiches","rites","arabe","imam","memoire","plus","livres","sourates"]}};/*</fichiers>*/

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
