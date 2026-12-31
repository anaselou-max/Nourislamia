// api/_doutes.js — Une faute vue par le programme est-elle certaine, ou seulement probable ? Programme seul.
// Phase 4A : 27 refus à tort sur 35 venaient d'un mot vu sans son sens (« un savant malikite pourra t'aider » pris pour un avis de l'école). Une faute certaine reste une faute.
// Une faute probable n'est levée que si deux conditions tiennent ensemble : le second lecteur l'a jugée (preuve montrée, ou phrase qui n'affirme rien), et le programme retrouve lui-même ce qui manquait.
// Sans second lecteur (Espace Imam, panne), rien n'est levé. Dans une langue dont les verbes ne sont pas connus ici, une phrase « sans affirmation » n'est pas levée non plus.
import * as X from './_lexique.js';
import { nomsDe, ecolesDe, motsForts, modes } from './_integrite.js';
import { controle4c, quatreNiveaux } from './_version.js';
const { voit, plat } = X, REPERES = /\[\[[^\]\n]*\]\]/g, propre = s => s.replace(REPERES, ' ').replace(/[\u2066-\u2069*_#]/g, ' ').replace(/\s+/g, ' ').trim();
const CITATION = /«\s*([^»\n]+?)\s*»|“([^”\n]+)”|"([^"\n]+)"|„([^“”\n]+)[“”]/g, citees = s => [...s.matchAll(CITATION)].map(m => m.slice(1).find(Boolean));
const arabe = s => plat(s).replace(/ة/g, 'ه');

// Jamais levées : une référence, un lien, un numéro écrits par l'IA, un verset tapé, une chaîne, un jugement personnel, une force changée, une inexistence
export const CERTAINES = ['repere', 'lien', 'numero', 'versetTape', 'versetInvente', 'isnad', 'verdict', 'suite', 'force', 'inexistant', 'savants', 'compagnon'];

// « … ne suffit pas à prouver un accord », « ne permet pas de conclure qu'il est authentique » : la phrase refuse la conclusion, elle ne la donne pas
const NIER = { fr: 'ne (?:suffi|permet|prouv|signifi|montr|demontr|garanti|veu|sauraient|saurait)\\p{L}*(?: \\p{L}+){0,3} (?:pas|jamais)|n(?:etabli|impliqu|entrain)\\p{L}*(?: \\p{L}+){0,2} pas', en: '(?:does|do|is|are|did|can|could)(?: ?not|nt)(?: \\p{L}+){0,2} (?:prove|mean|imply|establish|suffice|enough|sufficient|show|allow|entail)', ar: '(?:لا|ليس|لم) (?:ي|ت)?(?:كفي|دل|لزم|ستلزم|عني|قتضي|ثبت|سمح)\\p{L}*', es: 'no (?:basta|prueba|significa|implica|demuestra|permite)', pt: 'nao (?:basta|prova|significa|implica|demonstra|permite)', it: 'non (?:basta|prova|significa|implica|dimostra|permette)', de: '(?:beweis|bedeut|genug|reich|heiss)\\p{L}*(?: \\p{L}+){0,4} nicht', nl: '(?:bewijs|beteken|volsta)\\p{L}*(?: \\p{L}+){0,4} niet', id: 'tidak (?:membuktikan|berarti|cukup|menunjukkan|bermakna|bererti)' };
const NIE_PREUVE = new RegExp(`(?<!\\p{L})(?:${Object.values(NIER).join('|')})(?!\\p{L})`, 'u'), ROMPRE = /romp|bris|remettr|contredi|break|undermin|challeng|نقض|خرق|يخرق|quiebr|quebr|brech|breek/u;
export function conclusionRefusee(t, motif) {      // motif : ce qui serait affirmé (accord, degré), et qui doit venir après la négation, dans la même proposition
  const p = plat(propre(t)) + ' '; return p.split(/[.;:؛](?=\s)/).some(x => { const n = NIE_PREUVE.exec(x), m = n && motif.exec(x.slice(n.index + n[0].length)); return m && !ROMPRE.test(x.slice(n.index, n.index + n[0].length + m.index)); }) && !p.split(/[.;:؛](?=\s)/).some(x => motif.test(x) && !NIE_PREUVE.test(x));
}

// La phrase prête-t-elle un contenu au Prophète ﷺ ? « une déclaration du Prophète ﷺ » ou la formule vide « le Prophète ﷺ a dit » n'en prêtent aucun ; « le Prophète ﷺ a dit que… », oui.
const VIDE = /(?<![\p{L}])(?:le|la|les|the|il|a|an|dallah|ete|de|d|du|que|quil|allah|dieu|son|sur|of|has|been|it|was|that|قد|انه|ان|عليه|وسلم|الله)(?![\p{L}])/gu;
const formuleVide = q => plat(q).replace(/ﷺ|صلي الله عليه وسلم/g, ' ').replace(/(?:prophete?|messager|messenger|rasul\p{L}*|nabi|النبي|رسول)/gu, ' ').replace(/(?:dit|rapporte|said|reported|narrated|قال|روي|يروي|ورد|جاء|بلغنا)(?![\p{L}])/gu, ' ').replace(VIDE, ' ').replace(/[^\p{L}]+/gu, ' ').trim().split(' ').filter(Boolean).length === 0;
const VERBES_DITS = '(?:a|ont|avait) (?:\\p{L}+ )?(?:dit|declare|affirme|enseigne|explique|ordonne|recommande|interdit|rapporte|autorise|permis|juge)|dit|disait|disent|affirme|enseigne|ordonne|recommande|interdit|said|says|taught|commanded|ordered|forbade|stated|reported|told|dijo|dice|disse|diz|ha detto|sagte|zei|bersabda|قال|يقول|امر|نهي|حرم|اوجب|اباح|رخص';
export function preteUneParole(t) {
  const s = propre(t), cites = citees(s); if (cites.some(q => !formuleVide(q) && q.split(/\s+/).length >= 4)) return true;
  const nu = plat(s.replace(CITATION, ' … ')) + ' '; if (new RegExp(`(?<!\\p{L})(?:ce qu|ce que|ce qua|what|ما)(?: \\p{L}+){0,3} (?:fait|dit|did|said|فعل|قال)`, 'u').test(nu) && !/(?:dit|said|قال) (?:que|qu|that|ان|انه)(?!\p{L})/u.test(nu)) return false;
  for (const m of nu.matchAll(new RegExp(`(?<!\\p{L})(?:${VERBES_DITS})(?!\\p{L})`, 'gu'))) { const avant = nu.slice(Math.max(0, m.index - 60), m.index), apres = nu.slice(m.index + m[0].length).trim(); if (/^…/.test(apres) || /on (?:ne )?$|(?:formule|expression) $/.test(avant)) continue; if (/\p{L}|\d/u.test(apres.split(/[.;؛]/)[0]) || /[:：]\s*$/.test(nu.trim())) return true; }
  return /(?:selon|dapres|according to|segun|segundo|secondo|laut|volgens|menurut) (?:\p{L}+ ){0,2}(?:prophet|profet|messag|nabi|rasul)/u.test(nu);
}

// Un nom, une école est-il le sujet d'une affirmation ? Cherché hors des guillemets
const AFFIRMER = { fr: 'dit|disent|affirme\\p{L}*|soutien\\p{L}*|estime\\p{L}*|juge\\p{L}*|considere\\p{L}*|pense\\p{L}*|rapporte\\p{L}*|interdi\\p{L}*|autorise\\p{L}*|permet\\p{L}*|impose\\p{L}*|exige\\p{L}*|oblige\\p{L}*|annule\\p{L}*|accepte\\p{L}*|refuse\\p{L}*|recommande\\p{L}*|a|ont|est|sont|enseigne\\p{L}*|prefere\\p{L}*|retien\\p{L}*|admet\\p{L}*|rejette\\p{L}*|definit|distingue\\p{L}*', en: 'says?|said|holds?|held|considers?|thinks?|reports?|forbids?|allows?|permits?|requires?|accepts?|rejects?|recommends?|is|are|has|have|teach|teaches|taught|prefers?|defines?', es: 'dice|dicen|sostiene\\p{L}*|considera\\p{L}*|prohibe\\p{L}*|permite\\p{L}*|exige\\p{L}*|acepta\\p{L}*|es|son|ha|han', pt: 'diz|dizem|sustenta\\p{L}*|considera\\p{L}*|proibe\\p{L}*|permite\\p{L}*|exige\\p{L}*|aceita\\p{L}*|e|sao|tem', it: 'dice|dicono|sostiene|ritiene|considera\\p{L}*|vieta\\p{L}*|permett\\p{L}*|richied\\p{L}*|e|sono|ha|hanno', de: 'sagt|sagen|halt|halten|verbiete\\p{L}*|erlaub\\p{L}*|verlang\\p{L}*|ist|sind|hat|haben', nl: 'zegt|zeggen|vind\\p{L}*|verbied\\p{L}*|sta\\p{L}*|vereis\\p{L}*|is|zijn|heeft|hebben', id: 'berkata|mengatakan|berpendapat|mewajibkan|melarang|membolehkan|mengharuskan|adalah|menilai', ar: 'قال|يقول|يري|ذهب|اوجب|يوجب|حرم|يحرم|اجاز|يجيز|منع|يمنع|اختار|رجح|صحح|ضعف' };
AFFIRMER.ms = AFFIRMER.id; const SELON = { fr: 'selon|dapres|pour|chez', en: 'according to|for', es: 'segun|para', pt: 'segundo|para', it: 'secondo|per', de: 'laut|nach', nl: 'volgens', id: 'menurut', ms: 'menurut', ar: 'عند|قال|يري|ذهب|اوجب|اجاز|منع|حرم|وقال|ويري' };
const NOMS = () => [...Object.values(X.NOMS), ...Object.values(X.ECOLES)].map(r => r.source).join('|');
let noms; export function attribue(t, lang) {
  if (!AFFIRMER[lang]) return true; noms ||= NOMS(); const p = plat(X.ouvrirElision(propre(t).replace(CITATION, ' … ')).replace(/(?<!\p{L})[àÀ](?!\p{L})/gu, 'vers')) + ' ', av = `(?<!\\p{L})(?:${SELON[lang]}) (?:\\p{L}+[ -]){0,2}?(?:ال|لل|و|ب)?(?:${noms})`, ap = `(?:${noms})\\p{L}*[\\s,-]+(?:(?!que |qui |dont )[\\p{L}ﷺ-]+[\\s,]+){0,2}?(?:${AFFIRMER[lang]})(?!\\p{L})`;
  return new RegExp(av, 'u').test(p) || new RegExp(ap, 'u').test(p);
}
const court = s => s.split(/\s+/).filter(x => /\p{L}/u.test(x)).length, DUR = /(?<!\p{L})(?:haram|halal|interdit\p{L}*|licite|illicite|forbidden|prohibited|obligat\p{L}*|invalid\p{L}*|annule\p{L}*|prohibid\p{L}*|proibid\p{L}*|verboten|verboden|wajib|حرام|حلال|واجب|يجب|فرض|يحرم|يجوز|باطل)(?!\p{L})/u;

const D_AR = /صحيح|حسن|ضعيف|موضوع|معلل|شاذ|مرسل|منقطع/, DIVERGE = /اختلف|اختلاف|خلاف|مذهبين|قولان|قولين|روايتان|فريق|طائفه|طايفه|مذاهب/, PRECIS = /(?<!\p{L})(?:ce|cet|ces|this|that|these|este|ese|questo|dieser?|dit|ini|tersebut) (?:hadi[ts]\p{L}*|recits?|narrations?|report|riwayat|racconto)|(?:هذا|ذلك) (?:الحديث|الخبر|حديث)/u;
const nomsDans = (table, s) => { const o = X.ouvrirElision(s); return Object.keys(table).filter(k => voit(table[k], s) || voit(table[k], o)); }, FONDATEUR = { hanafi: 'hanifa', maliki: 'malik', hanbali: 'ahmad' };
export const nomme = (s, p) => p?.k === 'p' && nomsDans(X.NOMS, s).every(n => n === X.auteurDe[p.livre] || (p.ecoles || []).some(e => FONDATEUR[e] === n) || voit(X.NOMS[n], p.t)) && nomsDans(X.ECOLES, s).every(e => p.ecole === e || (p.ecoles || []).includes(e) || voit(X.ECOLES[e], p.t)) && nomsDans(X.RECUEILS, s).every(k => voit(X.RECUEILS[k], p.t));

// « Ce passage ne suffit pas à établir la position retenue dans l'école… » : une prudence, pas un avis (phase 4C). Rien d'affirmatif avant, entre les deux, ni après.
const AVIS = /(?<!\p{L})(?:avis|position|opinion|view|posicion|posicao|posizione|meinung|standpunkt|standpunt|mening|pendapat|قول|راي|مذهب)/u;
// « … ne permet pas d'ignorer l'avis majoritaire » suppose cet avis connu ; seul un verbe de savoir (« connaître », « établir ») avoue une limite. Trou trouvé en 4D.2.
const AGIR = /^ (?:de |d |a |à |pour |para |di |to )?(?!(?:connai|savoir|etabl|determin|dire |affirm|conclu|prouv|fixer|trouv|identifi|deduir|demontr|verifi|confirm|conoc|saber|establec|estabelec|conhec|decir|dizer|prob|conosc|sapere|stabil|provar|know|establish|say |conclude|prove|find|identify|confirm|verify))\p{L}+(?:er|ir|re|ar)(?= )/u;
export const avisSuppose = t => { const p = plat(X.ouvrirElision(propre(t))), n = NIE_PREUVE.exec(p); return quatreNiveaux() && !!n && AGIR.test(p.slice(n.index + n[0].length)) && AVIS.test(p.slice(n.index + n[0].length)); };
function limiteAvouee(t, lang) {
  const p = plat(t).replace(/[.\s]+$/, ''), n = NIE_PREUVE.exec(p), m = n && AVIS.exec(p.slice(n.index + n[0].length)); if (!m || attribue(t, lang)) return false;
  if (avisSuppose(t)) return false;
  const entre = p.slice(n.index + n[0].length).slice(0, m.index), apres = p.slice(n.index + n[0].length + m.index + m[0].length); return !/[,;:.]|(?<!\p{L})(?:mais|but|car|et|and|pero|y|mas|ma|aber|maar|tetapi|لكن)(?!\p{L})/u.test(entre) && !/[;:.]/.test(apres) && !attribueRetenu(apres);
}
// « L'avis retenu chez les hanafites ne permet pas cette pratique » : ici, c'est l'école qui interdit ; « ce passage ne permet pas de connaître… » avoue une limite. Trou trouvé en piégeant les corrections de la 4C.
let ecoleInterdit; export function interditParUneEcole(t) { ecoleInterdit ||= new RegExp(`(?<!\\p{L})(?:[ld]|qu)?(?:ecole|avis|position|opinion)(?: \\p{L}+){0,4}? (?:chez les |des |d)?(?:${Object.values(X.ECOLES).map(r => r.source).join('|')})\\p{L}*(?: [\\p{L}]+){0,2}? ne (?:le |la |les )?permet`, 'u'); const p = plat(propre(t)).replace(/[’'ʼ]/g, ''); return ecoleInterdit.test(p) && !/(?<!\p{L})(?:textes?|passages?|livres?|extraits?|sources?)(?!\p{L})[^.]*ne (?:le |la |les )?permet/u.test(p); }
// Un résumé de plusieurs écoles, qui renvoie aux passages cités : chaque école nommée doit avoir, dans la réponse, sa propre phrase prouvée sur le même sujet, sans force contraire (phase 4C).
// Le programme ne vérifie pas que toutes disent exactement la même chose : c'est le second lecteur qui l'a jugé, et la phrase va dans la liste « à relire ».
const RENVOI = /(?<!\p{L})(?:ci-dessous|ci-dessus|cites?|citees?|consultes?|suivants?|below|above|cited|consulted|following|citados?|consultados?|siguientes|seguintes|citati|seguenti|genannten|folgenden|genoemde|berikut|dikutip|المذكوره|التاليه|ادناه|المنقوله)(?!\p{L})/u;
export function resumeDesEcoles(u, A, solide) {
  if (!u.reference || !solide(u) || !u.fautes.length || !u.fautes.every(f => f.code === 'ecole') || !RENVOI.test(plat(propre(u.t))) || voit(X.CONSENSUS, u.t)) return ''; const S = A.sources.get(u.source), m = motsForts(u.t), f = modes(u.t).split('+').filter(Boolean);
  const dite = e => A.U.some(v => { const s = A.sources.get(v.source); if (v === u || v.titre || v.seul || v.fautes.length || !solide(v) || !v.reference || s?.k !== 'p' || !(s.ecole === e || (s.ecoles || []).includes(e))) return false; const g = modes(v.t).split('+').filter(Boolean); return [...motsForts(v.t)].filter(x => m.has(x)).length >= 2 && (!f.length || !g.length || f.some(x => g.includes(x))); });
  return nomsDans(X.NOMS, u.t).every(n => voit(X.NOMS[n], S?.t || '')) && nomsDans(X.ECOLES, u.t).every(e => S?.ecole === e || dite(e)) ? 'chaque école nommée a sa phrase prouvée dans la réponse' : '';
}

// La raison de lever une faute, ou '' si elle reste. u.preuve : le second lecteur a montré des mots retrouvés dans la source ; u.neutre : il a dit que la phrase n'affirme rien.
export function motifDeLevee(code, u, A, { preuve, neutre, regles = [] }) {
  if (CERTAINES.includes(code)) return ''; const t = propre(u.t), S = preuve ? A.sources.get(u.source) : null, a = S ? arabe(S.ar || '') : '', regle = regles.some(m => plat(t).includes(m)) || DUR.test(plat(t));
  if (S) {
    if (['savant', 'ecole', 'recueil'].includes(code)) return nomme(u.t, S) ? 'la source montrée nomme cette personne ou cette école' : '';
    if (S.k !== 'p') return '';
    if (code === 'prophete') return /رسول الله|النبي|ﷺ/.test(S.ar) && !preteUneParole(t) ? 'aucune parole n’est prêtée au Prophète ﷺ' : '';
    if (code === 'consensus') return DIVERGE.test(a) && conclusionRefusee(t, X.CONSENSUS) ? 'la phrase refuse l’accord, et la source montre des avis différents' : '';
    if (code === 'degre') return D_AR.test(a) && !PRECIS.test(plat(t)) ? 'règle générale sur les degrés, écrite dans la source' : '';
    if (code === 'retenu') return X.RETENU_AR.test(a) ? 'la source montrée emploie elle-même ce mot' : '';
    return '';
  }
  if (neutre && !regle && ['ecole', 'retenu'].includes(code) && controle4c() && limiteAvouee(t, A.lang)) return 'la phrase dit que le passage ne suffit pas à établir cet avis';
  // Une ligne de tableau, ou « École : … », donne un avis à celui qu'elle nomme
  if (/^\s*\|/.test(u.ligne || '') || /^[^:：|]{2,40}[:：|]\s*\S/.test(t) && (nomsDe(t.split(/[:：|]/)[0]).length || ecolesDe(t.split(/[:：|]/)[0]).length)) return '';
  if (!neutre || regle || voit(X.ALLAH, t) && code !== 'savant' && code !== 'ecole') return '';
  const connus = new Set([...A.sources.values()].filter(s => s.k === 'p').flatMap(s => [X.auteurDe[s.livre], s.ecole, ...(s.ecoles || []), ...nomsDans(X.NOMS, s.t), ...nomsDans(X.ECOLES, s.t)]));
  if (code === 'savant') return !attribue(t, A.lang) && nomsDans(X.NOMS, t).every(n => connus.has(n)) ? 'nom cité sans rien lui attribuer' : '';
  if (code === 'ecole') return !attribue(t, A.lang) && (court(t) <= 2 || nomsDe(t).every(n => connus.has(n) || ecolesDe(t).some(e => FONDATEUR[e] === n || e.startsWith(n)))) && !voit(X.CONSENSUS, t) ? 'école citée sans rien lui attribuer' : '';
  if (code === 'prophete') return !preteUneParole(t) ? 'aucune parole n’est prêtée au Prophète ﷺ' : '';
  if (code === 'parole' && voit(X.PROPHETE, t)) return citees(t).every(formuleVide) && !preteUneParole(t) ? 'formule citée seule, sans parole rapportée' : '';
  if (code === 'parole') return !voit(X.PROPHETE, t) && !voit(X.ALLAH, t) && !voit(X.CONSENSUS, t) && !voit(X.DEGRE, t) && !attribue(t, A.lang) && (u.nomme || []).every(n => connus.has(n)) ? 'modèle de phrase, sans parole rapportée' : '';
  if (code === 'consensus') return conclusionRefusee(t, X.CONSENSUS) ? 'la phrase refuse de conclure à un accord' : '';
  if (code === 'degre') return conclusionRefusee(t, X.DEGRE) && !PRECIS.test(plat(t)) ? 'la phrase refuse de conclure à un degré' : '';
  if (code === 'retenu') return (u.titre > 0 || court(t) <= 10) && !/[.:：؛;!]\s*\S/.test(t.replace(/^\s*\d+[.)]\s*/, '')) && !nomsDe(t).length && !ecolesDe(t).length && !attribueRetenu(t) ? 'intitulé, sans avis désigné' : '';
  return '';
}
const attribueRetenu = t => /(?<!\p{L})(?:est|sont|is|are|es|son|sao|ist|sind|zijn|sono|adalah|هو|هي|ان|dit|permet|interdit)(?!\p{L})/u.test(plat(t));
// « Cette pratique est interdite », classée « conseil » par le second lecteur : une règle sans source reste une règle
const REGLE_NUE = new RegExp(`(?<!\\p{L})(?:est|sont|reste|demeure|is|are|remains?|es|son|e|sao|sono|ist|sind|zijn|adalah|hukumnya|هو|هي|هذا|ذلك) (?:\\p{L}+ ){0,2}?${DUR.source.replace('(?<!\\p{L})', '')}`, 'u');
// « Ce récit est faible », sans aucune source, est un degré donné de mémoire, quel que soit le nom qu'on lui donne
export const regleNue = t => (REGLE_NUE.test(plat(propre(t).replace(CITATION, ' … '))) || PRECIS.test(plat(t)) && voit(X.DEGRE, t) && !conclusionRefusee(t, X.DEGRE)) && !voit(X.LIMITE, t) && !X.QUESTION.test(t);
// Un changement entre deux brouillons ne condamne pas une phrase que le second lecteur a prouvée à neuf, si seuls l'étendue des mots ou les noms diffèrent. Négation, condition, force, école, accord : toujours refusés.
export const ecartLeve = (e, u, solide) => solide && !!u.reference && !u.fautes.length && e.codes.every(c => c === 'etendue' || c === 'personne');

// Un intitulé : il annonce ce qui suit et n'affirme rien
const INTERROGE = /^(?:\d+[.)]\s*)?(?:ce qu|quest-ce|comment |pourquoi |quand |que dit|que disent|what |how |why |when |que es|como |por que|cosa |come |was |wie |wat |hoe |apa |bagaimana |ما هو|ما هي|ما |كيف |لماذا |متي )/u, VERBE = /(?<!\p{L})(?:dit|disent|said|says|est|sont|interdit|autorise|permet|impose|oblige|annule|exige|suffit|vaut|is|are|has|have|forbids?|allows?|permits?|requires?|invalidates?|es|son|ist|sind|adalah|يجب|يحرم|يجوز|يري|يوجب|يبطل|تجب|يقول|قال|هو|هي)(?!\p{L})/u;
export function intituleSeul(u, regles = []) { const t = propre(u.t); if (!(u.titre > 0 || /^\s*\*\*[^*]+\*\*\s*$/.test(u.ligne || '')) || court(t) > 12) return false; const p = plat(t), corps = p.replace(/^\d+[.)]\s*/, ''); return !/[.:：؛;!]\s*\S/.test(corps) && (INTERROGE.test(corps) || !VERBE.test(corps) && !regles.some(m => p.includes(m))) && ![X.CONSENSUS, X.PROPHETE].some(r => voit(r, t)) && !nomsDe(t).length && !ecolesDe(t).length; }

// « Les textes ne permettent pas de conclure que c'est forcément interdit : tout dépend du contrat » refuse de généraliser. Ce n'est ni une permission, ni une interdiction, et aucun livre ne l'écrira mot pour mot (4D.3, Q15).
// Trois signes ensemble : la phrase parle de ce que les textes permettent de conclure ; elle nie seulement le « toujours » ; elle dit de quoi cela dépend, ou qu'elle n'autorise pas non plus. Aucun savant, aucune école, aucune permission. Français, anglais, arabe ; dans les autres langues, rien ne change.
const CONCLURE = /(?:(?:textes|livres|passages|sources) (?:consultes|recus|cites|fournis)|texts? consulted|(?:النصوص|الكتب) (?:المتاحه|المراجعه))/u, NE_PAS = /(?:ne (?:permet|permettent|suffit|suffisent) pas|on ne peut (?:pas )?(?:en )?(?:conclure|dire|affirmer)|cannot conclude|do not allow|لا يمكن (?:ال)?جزم|لا تكفي)/u;
const TOUJOURS = /(?:forcement|toujours|necessairement|dans tous les cas|automatiquement|always|necessarily|in every case|دايما|مطلقا|في كل حال)/u, SELON_CAS = /(?:depend|ne permettent pas non plus|ni que la votre|ni de dire|depends on|يتوقف|بحسب)/u, PERMIS = /(?:donc|so|therefore|اذن|فهو) [^.]*(?:permis|licite|autorise|allowed|halal|جايز|حلال)/u;
export const sansGeneraliser = t => { const p = plat(propre(t)).replace(/ʼ|’/g, "'"); return [CONCLURE, NE_PAS, TOUJOURS, SELON_CAS].every(r => r.test(p)) && !PERMIS.test(p) && !nomsDe(t).length && !ecolesDe(t).length && !voit(X.CONSENSUS, t) && !voit(X.PROPHETE, t); };
