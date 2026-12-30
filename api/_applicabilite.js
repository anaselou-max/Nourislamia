// api/_applicabilite.js — Phase 4D.3 : un texte proche n'est pas un texte applicable. Sans IA.
// Le tri par mots garde un passage dès qu'il contient une recherche, même quand il parle d'un autre acte ou d'une autre situation (19 passages trompeurs sur 20 lui échappaient).
// Ici, le programme compare ce qu'il sait lire : l'acte, la discipline, la notion principale de la question. Il ne retire rien, ne juge aucun sens et ne dit jamais « trompeur » : il écrit le doute dans l'étiquette du passage.
// Un raisonnement par analogie, un avis contraire, une exception restent donc transmis. Éteint partout ; NOUR_APPLICABLE=1 l'allume en version d'essai.
import * as A from './_arabe.js';

const simple = s => A.pliee(s || '').replace(/ة/g, 'ه');
// Les actes que les livres de fiqh séparent en chapitres. Deux actes voisins partagent des mots (doute, intention, durée) sans partager leur règle.
export const ACTES = {
  purification: ['la purification', /وضو|يتوضا|توضا|طهار|حدث|غسل|جناب|تيمم|استنج|الخفين|نجاس|حيض|استحاض/g],
  priere: ['la prière', /صلا|يصلي|صلي|ركع|سجد|سجود|تشهد|جمعه|اقصر|يقصر|قصر الصلاه/g],
  pelerinage: ['le pèlerinage', /طواف|طاف|يطوف|محرم|احرام|الحج|حج |عمره|سعي|عرفه|السبعين|سبع ركعتين/g],
  jeune: ['le jeûne', /صوم|صيام|صائم|صايم|يصوم|رمضان|افطر|يفطر|فطر/g],
  aumone: ['la zakat', /زكاه|زكاته|صدقه الفطر|نصاب|العشر/g],
  vente: ['la vente', /بيع|باع|يبيع|ابتاع|المبيع|البايع|البائع|المشتري|اشتري|سلم فيه|السلم|السلف/g],
  commandite: ['la commandite', /مضارب|القراض|قراض|رب المال/g],
  location: ['la location', /اجاره|اجير|استاجر|كراء|المستاجر/g],
  mandat: ['le mandat', /وكيل|وكاله|توكيل|الموكل/g],
  gage: ['le gage', /رهن|مرتهن|مرهون/g],
  preemption: ['la préemption', /شفعه|شفيع/g],
  mariage: ['le mariage', /نكاح|تزوج|زوج|صداق|مهر/g],
  divorce: ['le divorce', /طلاق|طلق|خلع|ظهار|عده |ايلاء/g],
  serment: ['le serment', /يمين|حلف|ايمان|نذر|كفاره يمين/g],
  peines: ['les peines et le prix du sang', /ديه|قصاص|الحد |حدود|سرقه|قتل|جنايه/g],
  heritage: ['l’héritage', /ميراث|وارث|ورثه|الفرائض|وصيه|يرث/g],
  sacrifice: ['l’abattage et le sacrifice', /ذبح|ذبيحه|اضحيه|الهدي/g]
};
const DOMINE = 3;       // en dessous, un mot de passage ne fait pas un sujet
const compte = (t, re) => (t.match(re) || []).length;
export function actes(t) { const s = simple(t); return Object.entries(ACTES).map(([id, [, re]]) => [id, compte(s, re)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]); }
const racines = q => [...new Set(A.mots(q).map(A.radical))];
export const ROLES = ['preuve principale', 'explication complémentaire', 'condition', 'exception', 'contre-argument', 'divergence', 'contexte', 'rapprochement incertain', 'passage non applicable', 'passage trompeur'];

// Ce que la question demande, lu une fois dans le plan
// Les actes ne viennent que des notions nommées par le plan : une question de méthode n'en a pas, et tout exemple lui convient
export function sujetDe(etude) {
  return { discipline: etude.discipline, actes: new Set((etude.concepts || []).flatMap(c => actes(c.arabe).map(x => x[0]))), notions: (etude.concepts || []).filter(c => c.role === 'principal').map(c => ({ dit: c.arabe, r: racines(c.arabe) })).filter(x => x.r.length) };
}
// p : { fonction } du tri ; titre, texte, marques et discipline du livre viennent du corpus
export function qualifier(S, { titre = '', texte = '', marques = [], livre = '', fonction = '' }) {
  const M = new Set(racines(texte + ' ' + titre)), presents = actes(texte), tete = presents[0], doutes = [];
  // Un mot de la science du hadith (siyaq, idraj) n'a pas le même sens dans un tafsir
  if (['nukhba', 'ibnsalah'].includes(livre) && S.discipline === 'tafsir') doutes.push({ quoi: 'discipline', dit: 'ce livre définit les termes du hadith : un même mot peut y avoir un autre sens' });
  const autre = S.actes.size && tete && tete[1] >= DOMINE && !presents.some(([id]) => S.actes.has(id)) ? tete[0] : null;
  if (autre) doutes.push({ quoi: 'acte', dit: `ce passage parle surtout d’un autre acte que la question : ${ACTES[autre][0]}` });
  const absentes = S.notions.filter(n => !n.r.some(r => M.has(r))); const sans = S.notions.length && absentes.length === S.notions.length;
  if (sans) doutes.push({ quoi: 'notion', dit: `la notion principale de la question (${absentes.map(n => n.dit).join('، ')}) n’y est pas` });
  // Ce qu'un mot comme « sauf » ou « ils ont divergé » annonce dans le texte. Ce n'est pas la fonction du passage pour cette question : sur un passage trompeur aussi, ces mots sont fréquents.
  const etat = doutes.some(d => d.quoi === 'acte') && sans ? 'passage non applicable' : doutes.length ? 'rapprochement incertain' : fonction === 'suite d’un passage' ? 'contexte' : 'proche, applicabilité non vérifiée';
  return { etat, doutes, signes: marques.filter(m => ['condition', 'exception', 'divergence', 'refute'].includes(m)), actes: presents.slice(0, 3) };
}
export const avertir = j => (j.doutes.length ? ` {proche, mais à vérifier : ${j.doutes.map(d => d.dit).join(' ; ')}. Ne l'applique au cas demandé que si son texte le permet, et dis que c'est un rapprochement}` : '');

// ── LECTURE D'APPLICABILITÉ ── préparée, reliée à rien, jamais essayée. Les mots ne distinguent pas deux situations du même acte : il faut lire. Une IA lit, le programme contrôle.
export const ELEMENTS = ['sujet', 'situation', 'acteur', 'acte', 'conditions', 'exceptions', 'temps', 'intention', 'ecole', 'auteur', 'jugement', 'portee'];
export const CONSIGNE = `Tu reçois une question et des passages de livres. Tu ne réponds pas à la question et tu ne donnes aucun avis religieux.
Pour chaque passage, dis s'il traite le cas demandé. Une ressemblance de mots ne suffit pas ; une différence de mots n'exclut pas.
Rends un tableau JSON. Pour chaque passage : {"passage": repère, "role": un de ${ROLES.map(r => `« ${r} »`).join(', ')}, "differences": les éléments qui diffèrent parmi ${ELEMENTS.join(', ')}, "mots": les mots arabes du passage, recopiés lettre pour lettre, qui montrent de quel cas il parle, "pourquoi": une phrase courte}.
Une preuve contraire garde sa place : « contre-argument » ou « divergence », jamais « trompeur ». « passage trompeur » : mêmes mots, autre cas, et l'appliquer donnerait une réponse fausse. Dans le doute : « rapprochement incertain ».`;
// La lecture de l'IA n'est qu'un signal. Sans mots recopiés du passage, elle ne compte pas ; une différence doit être dite pour écarter ; rien n'est supprimé, et les textes opposés sont protégés.
export function controlerLecture(rendu, passages) {
  let l; try { l = JSON.parse(String(rendu).replace(/^[^[]*/, '').replace(/[^\]]*$/, '')); } catch { return { lus: new Map(), rejetes: [{ cause: 'réponse illisible' }] }; }
  const lus = new Map(), rejetes = [], net = t => simple(t).replace(/[^\u0621-\u064a ]/g, ' ').replace(/ +/g, ' ').trim();
  for (const x of Array.isArray(l) ? l : []) {
    const p = passages.get(x?.passage), mots = net(x?.mots || ''), refuser = cause => rejetes.push({ passage: x?.passage, cause });
    if (!p) { refuser('passage inconnu'); continue; } if (!ROLES.includes(x.role)) { refuser('rôle inconnu'); continue; } if (mots.split(' ').length < 2 || !net(p.t).includes(mots)) { refuser('mots absents du passage'); continue; }
    const differences = (Array.isArray(x.differences) ? x.differences : []).filter(d => ELEMENTS.includes(d)); let role = x.role;
    if (['passage trompeur', 'passage non applicable'].includes(role) && !differences.length) role = 'rapprochement incertain';
    lus.set(x.passage, { role, differences, pourquoi: String(x.pourquoi || '').slice(0, 240) });
  }
  return { lus, rejetes };
}
