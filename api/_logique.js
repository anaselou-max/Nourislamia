// api/_logique.js — Raisonnement : ce qu'une conclusion ajoute à son texte de départ, et ce que le lecteur affirme sans preuve. Programme seul, sans IA.
// `affirmations` sert au dossier donné à l'IA (V3 privée). `defauts` ne sert qu'au banc outils/logique/ : il lit le français simple, pas une vraie réponse.
import { ouvrirElision, plat } from './_lexique.js';
const n = s => ' ' + plat(ouvrirElision(s)).replace(/[’'-]/g, ' ').replace(/[,:;]/g, ' , ').replace(/\s+/g, ' ').trim().replace(/[.!?؟]+$/, '') + ' ';
const phrases = s => s.split(/(?<=[.!?])\s+/).filter(Boolean);
const CAUSE = /(?:provoque|cause|entraine|a cause de| vient de| grace a|produit|parce que)/, SUITE = /(?:en meme temps|apres|avant|pendant|accompagne|suivi)/;
const NECESSAIRE = /(?:necessaire|indispensable|exige| sans la | sans le |il faut)/, SUFFIT = /(?:suffi|des que|du moment que)/;
const PARTIE = / (?:certains?|certaines|quelques|plusieurs|un auteur|dans un cas|parfois|des auteurs|la plupart) /, TOUT = / (?:tous|toutes|toujours|chaque|jamais|aucun|aucune|tout le monde|partout|sans exception) /;
const OBLIGE = /(?:obligatoire|obligation| doit | doivent |il faut|impose|exige)/, CONSEIL = /(?:recommand|conseil|encourag|meritoire|souhaitable|prefera| mieux)/, PERMIS = /(?:permi|permet|autoris|n empeche|rien contre| peut )/, INTERDIT = /(?:interdi|defend| ne peut pas)/;
const NON = /(?: ne | n | pas | sans | ni |dispens|excep| sauf|exempt|hors)/, SILENCE = /(?:aucun texte|n avons pas trouve|pas trouve|ne dit rien|ne parle pas|pas retrouve|ne mentionnent? pas)/, PRUDENT = /(?:ne permet(?:tent)? pas de|on ne sait pas|inconnu|pas de repondre|sans reponse)/;
const BORNE = /(?:uniquement|seulement|reservee?s?|ne vaut que|exclusivement|limitee?)(?: a | pour | au | aux | qu a )*(?:le |la |les |l )?([a-z]+)/, SAUF = /(?:sauf|excepte|a l exception d[eu]s?|hormis)(?: pour)?(?: le | la | les | l | un | une )+([a-z]+)/;
const DOUTE = /(?:possible que|peut etre|probable|version (?:fragile|faible)|incertain|semble|pourrait|on dit que|sans certitude)/, OPPOSE = /(?:contredi|s oppos|incompatib|contraire)/, PAREIL = /(?:la meme chose|identiques?|d accord|disent pareil)/;
const RAPPORT = /(?:rapporte|dit|ecrit|explique|mentionne|cite) que |^ (?:d apres|selon) /, qui = s => [...n(s).matchAll(/(recit|texte|ecole|auteur|savant|livre) ([a-z]+\d*)(?= )/g)].map(m => m[1] + ' ' + m[2]);
const VIDES = new Set('dans avec pour cette celui celle leur leurs elle elles sont etre avoir fait faire recit texte ecole auteur savant livre selon mentionne demande'.split(' ')), contenu = s => { let t = n(s); for (const q of qui(s)) t = t.replace(q, ' '); return new Set(t.split(' ').filter(w => w.length > 3 && !VIDES.has(w))); };
// Les défauts de raisonnement de la conclusion c par rapport au texte s
export function defauts(s, c) {
  const S = n(s), K = n(c), l = [], P = phrases(s), dit = x => l.push(x);
  if (CAUSE.test(K) && !CAUSE.test(S) && SUITE.test(S)) dit('une suite n’est pas une cause');
  if (SUFFIT.test(K) && NECESSAIRE.test(S) && !SUFFIT.test(S)) dit('nécessaire n’est pas suffisant');
  if (PARTIE.test(S) && TOUT.test(K) && !TOUT.test(S)) dit('quelques cas ne font pas une règle');
  const forts = P.map(p => INTERDIT.test(n(p)) ? -1 : PERMIS.test(n(p)) ? 1 : 0), cibles = P.map(p => n(p).match(/ pour (?:le |la |les |l )?([a-z]+)/)?.[1] || ''), heurt = forts.includes(1) && forts.includes(-1), portees = new Set(cibles.filter(Boolean)).size > 1;
  if (OPPOSE.test(K) && !NON.test(K) && heurt && portees) dit('deux situations différentes ne se contredisent pas'); if (PAREIL.test(K) && heurt && !portees) dit('ces textes s’opposent vraiment');
  if (P.length < 2) {
    if (OBLIGE.test(K) && !NON.test(K) && !OBLIGE.test(S) && (CONSEIL.test(S) || PERMIS.test(S))) dit('conseillé ou permis ne veut pas dire obligatoire'); if (CONSEIL.test(K) && !OBLIGE.test(K) && OBLIGE.test(S) && !CONSEIL.test(S)) dit('une obligation n’est pas un simple conseil');
    if (CONSEIL.test(K) && !NON.test(K) && PERMIS.test(S) && !CONSEIL.test(S)) dit('permis ne veut pas dire recommandé');
  }
  if (SILENCE.test(S) && !PRUDENT.test(K) && (INTERDIT.test(K) || PERMIS.test(K) || /(?:invente|faux|n existe pas|forge)/.test(K))) dit('ne pas avoir trouvé ne prouve rien');
  const b = BORNE.exec(S)?.[1], e = SAUF.exec(S)?.[1]; if (b && !K.includes(b) && !NON.test(K)) dit('règle étendue hors de son domaine'); if (e && !NON.test(K) && (K.includes(' ' + e) || TOUT.test(K))) dit('exception oubliée');
  // « Le récit R1 … ; le récit R2 … » : un détail reste avec le sien
  const Q = qui(c); if (P.length > 1 && Q.length === 1) { const w = contenu(c), le = P.find(p => qui(p).includes(Q[0])), autre = P.find(p => !qui(p).includes(Q[0])); if (le && autre) { const a = [...contenu(autre)].filter(x => w.has(x) && !contenu(le).has(x)); if (a.length) dit('détail pris à un autre récit, un autre auteur ou une autre école'); } }
  // « X rapporte que Y permet » ne dit pas ce que pense X
  if (P.length === 1 && RAPPORT.test(S) && qui(s).length > 1 && Q.length === 1 && Q[0] === qui(s)[0] && !RAPPORT.test(K)) dit('l’avis rapporté est donné à celui qui le rapporte');
  if (DOUTE.test(S) && !DOUTE.test(K)) dit('une hypothèse est devenue un fait'); return l;
}
// ── CE QUE LE LECTEUR AFFIRME ── une règle religieuse donnée pour acquise dans la question, dans ses mots
const DEBUT = [/(?:puisque|puisqu['’]|étant donné que|vu que|sachant que|du moment que)\s*/i, /(?:tout le monde sait(?: bien)? que|il est (?:connu|établi|prouvé|certain|clair) que|on sait(?: bien)? que|je sais que)\s*/i, /(?:confirme(?:z)?[- ]moi que|dis[- ]moi (?:bien )?que)\s*/i, /(?:\bsince\b|given that|as everyone knows,?|everyone knows(?: that)?|it is (?:well[- ])?(?:known|established) that|confirm that)\s*/i, /(?:بما [أا]ن|من المعروف [أا]ن|معلوم [أا]ن|كلنا نعرف [أا]ن|كلشي عارف (?:بلي|أن|ان)|حيت|لأن الجميع يعلم [أا]ن)\s*/, /(?:oleh kerana|sejak semua tahu|karena sudah jelas|semua orang tahu(?: bahwa| bahawa)?|sudah pasti(?: bahwa| bahawa)?)\s*/i, /(?:چونکہ|سب جانتے ہیں کہ)\s*/,
  /(?:affirme|assure|jure|soutient|prétend|insists|claims|swears) (?:que|that)\s*/i, /(?:pourquoi|why (?:is|are)|لماذا|علاش|mengapa|kenapa|کیوں)\s+/i];      // « pourquoi X est interdit ? » suppose que X est interdit
const REGLE = /(?:interdi|obligatoire|permis|autoris|haram|halal|hadith|prophete|coran|quran|savants|sunna|islam|ecole|peche|recommand|forbid|allowed|permitted|obligat|scholars|sinful|wajib|sunnah|dosa|dilarang|بدعه|حرام|محرم|حلال|واجب|فرض|سنه|حديث|النبي|القران|العلماء|مكروه|يجوز|جايز|جائز|گناه|ناجائز)/;
export function affirmations(q) { const l = []; for (const r of DEBUT) { const m = r.exec(q); if (!m) continue; const x = q.slice(m.index + m[0].length).split(/[,،?؟;\n]|\. /)[0].trim(); if (x.length > 5 && REGLE.test(plat(x))) l.push(x.slice(0, 200)); } return [...new Set(l)]; }
