// api/chat.js — Relais sécurisé vers l'IA de Nour Islamia.
// La clé API et les consignes restent sur le serveur. Chaque demande est contrôlée puis comptée avant d'être payée.
import { consignes, RUBRIQUES, VERSION } from './_consignes.js';
import { admise, message, textes } from './_langues.js';
import { regles, prendre, rendre } from './_quota.js';
import { origineAdmise, compte } from './_acces.js';
import { ia, entier, enJson, structure } from './_ia.js';
import { laisserPasser, passages, fichesLivres, connusLivres, versetExiste } from './_livres.js';
import { chercher, rassembler, connus, fiches, poser, replier, mettreDeCote, remettre } from './_preuves.js';
import { mesurer } from './_mesures.js';
import { plafondAtteint } from './_couts.js';
import { analyser, decouper, retirer, publier, reporter, verifier } from './_verifier.js';
import { controleTraduction, nonAffichees, registre } from './_integrite.js';
import { sujetSensible, blocSensible, orienter } from './_sensible.js';
import { phase2, planifie, planComplet, fondue, planSimple, niveauDe, NIVEAUX } from './_niveaux.js';
import { controle4c, contexteCible, selection4d, audit4d4, coran4f1, urgence4f2, comprendre4f2 } from './_version.js';
import { commentaires, trieur } from './_selection.js';

const MAX_MESSAGES = 8, MAX_QUESTION = 8000, MAX_TRADUCTION = 40000, MAX_TOTAL = 160000, DELAI = 240000;

// Renvoie { messages } ou { erreur }. Ne garde que le rôle et le texte.
export function controler(body) {
  const { mode, lang, messages, rubrique } = body || {};
  if ((mode !== 'chat' && mode !== 'translate') || !admise(lang)) return { erreur: 'forme' };
  if (rubrique && !RUBRIQUES.includes(rubrique)) return { erreur: 'forme' };
  if (!Array.isArray(messages) || !messages.length || messages.length > MAX_MESSAGES) return { erreur: 'forme' };
  if (mode === 'translate' && messages.length !== 1) return { erreur: 'forme' };
  let propres = [];
  for (const m of messages) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') return { erreur: 'forme' };
    if (m.role === 'user' && m.content.length > (mode === 'translate' ? MAX_TRADUCTION : MAX_QUESTION)) return { erreur: 'long' };
    if (m.content.trim()) propres.push({ role: m.role, content: m.content });
  }
  if (!propres.length || propres[propres.length - 1].role !== 'user') return { erreur: 'forme' };
  // Les échanges les plus anciens sont oubliés si l'ensemble est trop long ; l'historique commence par une question
  let total = propres.reduce((s, m) => s + m.content.length, 0);
  while (propres.length > 1 && (total > MAX_TOTAL || propres[0].role !== 'user')) total -= propres.shift().content.length;
  return { messages: propres };
}

// Une vraie réponse qui ne cite aucun verset, aucun hadith ni aucun passage contrôlé le dit elle-même
const LONGUE = 400;
async function sansPreuve(t, pose, lang) {
  if (t.length < LONGUE || pose.size) return ''; for (const [, s, v] of t.matchAll(/\[\[\s*(\d+)\s*:\s*(\d+)/g)) if (await versetExiste(`${s}:${v}`)) return '';
  const p = (await textes(lang)).livre.sansPreuve; return t.includes(p) ? '' : p;
}

// Les versets dont le commentaire est donné à l'IA. Ceux qu'une recherche de mots ajoutait pour compléter n'ont servi à aucune des 28 réponses réelles de la 4A et de la 4C (62 versets, tous inutiles) : ils ne sont plus ouverts.
export async function versetsAOuvrir(proposes = [], recherches = []) {
  const l = [...proposes]; if (contexteCible()) return l; const { chercherVersets } = await import('./_imam.js');
  for (const r of await Promise.all((recherches || []).slice(0, 3).map(q => chercherVersets(q, 2)))) for (const v of r) if (!l.includes(v)) l.push(v); return l;
}

// ── UNE RÉPONSE ── analyse, sources, écriture, contrôle : le lecteur ne reçoit que le texte contrôlé. dire(étape) annonce une étape au moment où elle commence.
export async function repondre({ messages, lang, rubrique, req, signal, s, dire, planFixe = null }) {
  s.version = VERSION; s.absents = []; const question = messages.at(-1).content, avant = messages.slice(0, -1), large = phase2(); let sujet = sujetSensible(question);
  const simple = large && !avant.length ? await planSimple(question, sujet) : null; const complet = large && !simple && planComplet(); if (large) s.limites.appels = NIVEAUX[s.niveau = simple ? 1 : 3].appels + (complet ? 1 : 0);
  if (!simple) dire('analyse');
  // Les livres s'ouvrent pendant que l'IA lit la question : au premier appel d'un serveur, cette lecture ne s'ajoute plus à l'attente
  if (large && !simple) import('./_corpus.js').then(C => Promise.all([C.chauffer(), C.lesRecits()])).catch(e => console.error('[corpus] ouverture', e.message));
  // Le plan complet se fait en même temps que l'analyse : il n'ajoute pas d'attente. S'il manque, la recherche d'avant sert seule, et la trace le dit.
  const etude = complet && !planFixe ? import('./_planificateur.js').then(P => P.planifierSeul(question, signal)).catch(e => { if (!signal.aborted) console.error('[chat] plan', e.message); s.absents.push('plan'); return null; }) : null;
  // Sans la liste contrôlée, l'IA répond quand même, mais ne rapporte aucun hadith
  const trouves = await s.etape('analyse', () => (planFixe ? rassembler(planFixe) : simple ? rassembler(simple) : chercher(messages, signal, large, planifie()))).catch(e => { if (signal.aborted || e.budget) throw e; console.error('[chat] recherche', e.message); return { hadiths: new Map(), versets: [], plan: {} }; });
  if (etude) { const e = await s.etape('plan', () => etude); if (e) (trouves.plan ||= {}).etude = e; }
  sujet = sujetSensible(question, trouves.plan?.sensible); if (large && !simple) s.limites.appels = NIVEAUX[s.niveau = niveauDe({ question, sensible: sujet, plan: trouves.plan })].appels + (complet ? 1 : 0);
  if (planFixe) s.limites.appels -= 2;      // comparaison de deux réglages sur le même plan : ses deux appels ont déjà été faits, ils ne donnent pas droit à deux appels de plus
  dire('sources');
  let D = null, coran = null, hadiths = trouves.hadiths; const plan = trouves.plan || {};
  const P = await s.etape('sources', async () => {
    laisserPasser(req); const versets = large ? await versetsAOuvrir(trouves.versets, plan.recherches) : [...trouves.versets], M = large && await import('./_moteur.js'), requetes = [...(plan.recherches || []), ...(plan.sous_questions || []).flatMap(q => q.recherches || [])];
    const lus = await passages(versets, lang, large ? { requetes, strict: true } : {}).catch(e => { console.error('[chat] livres', e.message); s.absents.push('tafsirs'); return new Map(); });
    const P = large && selection4d() ? commentaires(lus, plan.etude, plan.etude && await trieur(plan.etude)) : lus;
    // Le moteur V3 cherche dans les ouvrages, écarte les hadiths hors sujet et prépare le dossier. En panne, la réponse se fait sans lui et le dit dans la trace.
    if (large) { D = await M.documenter({ question, plan, hadiths, planifie: planifie() || complet, fondue: fondue() }).catch(e => { console.error('[chat] ouvrages', e.message); s.absents.push('ouvrages'); return null; }); if (D) { hadiths = D.hadiths; for (const [k, p] of D.passages) P.set(k, p);
      // L'auditeur des preuves (4D.4), éteint sans NOUR_AUDIT. Il lit les passages, jamais une réponse. En panne, l'écriture se fait sans lui.
      if (audit4d4() && D.etude) { const mode = audit4d4(), A = await import('./_auditeur.js').then(A => A.audit({ question, etude: D.etude, sous: D.sous, passages: D.passages }, { mode, sensible: sujet, appeler: (corps, schema) => { s.limites.appels++; return structure(corps, schema, signal, 'audit'); } })).catch(e => { if (signal.aborted || e.budget) throw e; console.error('[chat] audit', e.message); s.absents.push('audit'); return null; }); if (A) { if (A.panne) s.absents.push('audit'); D.audit = A; D.fiches = A.fiches; } }
      D.texte = M.dossier(D) + (D.passages.size ? '\n\n' + M.REGLES : ''); D.bilan = M.bilan; } }
    // Le dossier coranique (4F.1), éteint sans NOUR_CORAN. Il s'ajoute à part : aucun hadith, aucun passage n'est retiré pour lui. En panne, l'écriture se fait sans lui.
    if (coran4f1()) await import('./_coran.js').then(async C => { coran = await C.preuvesCoran({ question, plan, versets: trouves.versets, lang }); coran.texte = await C.dossierCoran(coran, lang); }).catch(e => { coran = null; console.error('[chat] coran', e.message); s.absents.push('coran'); });
    return P;
  });
  const transmis = [...hadiths.keys(), ...P.keys()]; s.sources_trouvees = transmis.length;
  const system = await consignes('chat', lang, { rubrique, hadiths: fiches(hadiths), livres: fichesLivres(P), sensible: blocSensible(sujet, D ? D.demandes : plan.precisions), dossier: [D?.texte, coran?.texte].filter(Boolean).join('\n\n') });
  dire('preparation');
  const ecrire = async (messages, role) => {
    const { texte, motif } = await entier(await ia({ system, messages }, signal, role)); if (motif === 'refusal') return '';
    if (motif === 'max_tokens') { const A = decouper(texte); return retirer(A, A.U.length ? [A.U.at(-1).id] : []).texte; }       // coupée : la phrase inachevée part
    return texte;
  };
  const brut = await s.etape('ecriture', () => ecrire(messages, 'reponse'));
  dire('verification');
  const C = { lang, question: messages.filter(m => m.role === 'user').map(m => m.content).join('\n'), hadiths, passages: P, sensible: sujet, liens: large, signales: [...new Set((D?.sous || []).flatMap(x => x.signales || []).map(r => r.ref.split(':')[0]))] };
  const V = await s.etape('verification', () => verifier(brut, C, { ...(large && s.niveau === 2 && process.env.NOUR_CORRECTION === '1' && { ouvrir: () => { s.limites.appels = Math.min(NIVEAUX[3].appels + (complet ? 1 : 0), s.appels.length + 2); } }), signal, reste: s.reste, ...(controle4c() && { relisible: s.relisible }), note: m => console.error('[chat]', m), corriger: demande => ecrire([...messages, { role: 'assistant', content: brut || '…' }, { role: 'user', content: demande }], 'correction') }));
  let filtre, fin; const montrer = async t => { filtre = poser(hadiths, lang, false, P); fin = await filtre.ajouter(sujet ? await orienter(t, lang) : t) + await filtre.finir(); }; await montrer(V.texte);
  // Dernière vérification, sur le texte tel qu'il s'affiche : une phrase que la mise en forme a coupée part, avec ce qui en dépend
  if (!V.abstention) { const B = reporter(V.analyse, await analyser(V.texte, C)), coupees = nonAffichees(B, fin); if (coupees.length) { const x = await publier(B, coupees, C); V.texte = x.texte; V.retirees += x.retirees; V.defauts.push(...coupees.map(id => ({ code: 'affichage', t: B.U.find(u => u.id === id).t }))); await montrer(x.texte); } }
  const manque = await sansPreuve(fin, filtre.pose, lang); if (manque) fin += '\n\n' + manque;
  Object.assign(s, { sources_citees: filtre.pose.size, statuts: V.statuts, corrections: V.corrections, retirees: V.retirees, abstention: V.abstention });
  const suivi = D ? D.bilan(D, filtre.pose, V.statuts, { ...V, sensible: sujet }) : null;
  if (s.plafond) s.trace = { moteur: suivi, ...(D?.audit && { audit: { ...D.audit, fiches: Object.fromEntries(D.audit.fiches) } }), dossier: D?.texte || '', ...(coran && { coran: { citation: coran.citation, versets: coran.versets.map(({ ref, nature, portes }) => ({ ref, nature, portes })), contexte: coran.contexte.map(x => x.ref), complement: coran.complement.map(x => x.ref), dossier: coran.texte } }), absents: s.absents, plan: trouves.plan, transmis, hadiths_trouves: [...trouves.hadiths.keys()], passages: Object.fromEntries([...P].map(([k, p]) => [k, { role: p.role || 'tafsir', entier: p.entier ?? !p.coupe, t: p.t }])), sensible: sujet, brut, brouillons: V.brouillons, retenu: V.texte, fiches: V.fiches, degres: V.degres, manques: V.manques, defauts: V.defauts, graves: V.graves, ciblee: V.ciblee, ecarts: V.ecarts, essentiel: V.essentiel, regles: V.regles, coherence: V.coherence, registre: V.analyse ? registre(V.analyse, { question_id: 'q', corpus: process.env.NOUR_ESSAI || '', modele: s.appels.at(-1)?.modele || '', sous: (D?.sous || []).map(x => ({ id: String(x.id), refs: x.preuves.map(k => (k.startsWith('h:') ? k : 'p:' + k.replace('/', ':'))) })) }) : [], consignes: system.length };
  return { texte: fin, preuves: { transmis, cites: [...filtre.pose], statuts: V.statuts, corrections: V.corrections, retirees: V.retirees, ...(suivi && { points: suivi.sous.map(({ id, final }) => ({ id, final })) }) }, controle: V };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  let lang = 'fr';
  let refuser = async (statut, code) => res.status(statut).json({ error: { type: code, message: await message(lang, code) } });
  const seule = t => { res.status(200); res.setHeader('Content-Type', 'text/event-stream; charset=utf-8'); for (const e of [{ type: 'content_block_delta', delta: { type: 'text_delta', text: t } }, { type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 0 } }]) res.write(`data: ${JSON.stringify(e)}\n\n`); return res.end(); };

  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return refuser(405, 'forme'); }
  if (!origineAdmise(req)) return refuser(403, 'origine');
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return refuser(415, 'forme');

  let body;
  try { body = req.body; } catch (e) { return refuser(400, 'forme'); }         // JSON illisible
  if (body && admise(body.lang)) lang = body.lang;
  // Version d'essai seulement, sans IA et sans dépense : dit si tous les textes que Nour doit lire sont bien là
  if (process.env.VERCEL_ENV === 'preview' && body?.mode === 'prealable') return res.status(200).json(await (await import('./_prealable.js')).prealable());
  // Version d'essai seulement : le plan de recherche, un appel, rien de rédigé. Le plafond vient avec la demande ; sans lui, refus.
  if (process.env.VERCEL_ENV === 'preview' && body?.mode === 'plan' && body.essai > 0 && process.env.ANTHROPIC_API_KEY) { const x = controler({ ...body, mode: 'chat' }); if (!x.erreur) return mesurer({ mode: 'plan', langue: lang }, async s => { s.plafond = Math.min(1.5, +body.essai); const rendu = o => res.status(200).json({ ...o, engage: s.engage(), appels: s.appels }); try { const neuf = body.version === '4f2' && comprendre4f2(), plan = await (neuf ? (await import('./_plan4f2.js')).planBrut4f2 : (await import('./_planificateur.js')).planifierSeul)(x.messages.at(-1).content, AbortSignal.timeout(60000)); await s.finir('plan'); return rendu({ plan }); } catch (e) { await s.finir('panne'); return rendu({ faute: e.message }); } }); }
  // Version d'essai seulement (4E) : la lecture des preuves par l'IA, un appel, aucune réponse religieuse écrite. Même règle : sans plafond, refus.
  if (process.env.VERCEL_ENV === 'preview' && body?.mode === 'audit' && body.essai > 0 && process.env.ANTHROPIC_API_KEY) { const R = await import('./_auditeur4e.js'); try { R.verifierEntree(body.entree); } catch (e) { return refuser(400, 'forme'); } return mesurer({ mode: 'audit', langue: lang }, async s => { s.plafond = Math.min(1, +body.essai); const rendu = o => res.status(200).json({ ...o, engage: s.engage(), appels: s.appels }); try { const fiches = await R.lireIA(body.entree, AbortSignal.timeout(150000)); await s.finir('audit'); return rendu({ fiches }); } catch (e) { await s.finir('panne'); return rendu({ faute: e.message }); } }); }
  const { messages, erreur } = controler(body);
  if (erreur) return refuser(erreur === 'long' ? 413 : 400, erreur);

  // Un danger passe avant tout le reste (4F.2, éteint sans NOUR_URGENCE) : ni clé, ni compte, ni limite, ni IA ne peuvent retenir ce message. Rien n'est compté, rien n'est écrit au journal.
  let alerte = '';
  if (urgence4f2() && body.mode === 'chat') try {
    const G = await import('./_urgence.js'), u = G.urgence(messages.at(-1).content);
    if (u.niveau) { alerte = await G.messageUrgence(u, lang); if (u.niveau === 'immediat') return seule(alerte); }
  } catch (e) { console.error('[chat] urgence', e.message); }
  // Une situation préoccupante garde son message même si la réponse habituelle est refusée
  if (alerte) refuser = () => seule(alerte);

  const KEY = process.env.ANTHROPIC_API_KEY;
  if (!KEY) { console.error('[chat] ANTHROPIC_API_KEY absente'); return refuser(500, 'panne'); }

  const ip = req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress);
  const { actif, email, panne } = await compte(req);
  const question = body.mode === 'chat';
  if (question && panne) return refuser(503, 'panne');
  if (question && actif && !email) return refuser(401, 'compte');            // les questions demandent un compte
  if (await plafondAtteint()) return refuser(503, 'total');                  // budget du jour ou du mois atteint : rien ne part, rien n'est compté au lecteur
  // Essai payant accordé, version d'essai seulement : le plafond en dollars remplace la limite de questions par jour d'un visiteur
  const essai = process.env.VERCEL_ENV === 'preview' && body.essai > 0, liste = regles({ mode: body.mode, ip, email }).filter(r => !(essai && question && r.nom === 'jour'));
  const limite = await prendre(liste, question && actif);
  if (limite) {
    if (limite === 'minute') res.setHeader('Retry-After', '60');
    return refuser(limite === 'total' || limite === 'panne' ? 503 : 429, limite);
  }

  // Page fermée : on arrête aussi la génération, pour ne pas payer une réponse que personne ne lira
  const arret = new AbortController(), signal = AbortSignal.any([arret.signal, AbortSignal.timeout(DELAI)]); let souffle;
  res.on('close', () => { clearInterval(souffle); arret.abort(); });
  const ouvrir = () => { if (res.headersSent) return; res.setHeader('Content-Type', 'text/event-stream; charset=utf-8'); res.setHeader('Cache-Control', 'no-cache, no-transform'); res.setHeader('Connection', 'keep-alive'); };
  const ecrire = e => { ouvrir(); res.write(`data: ${JSON.stringify(e)}\n\n`); }, dire = t => { if (t) ecrire({ type: 'content_block_delta', delta: { type: 'text_delta', text: t } }); };
  await mesurer({ mode: body.mode, langue: lang }, async s => { try {
    if (question) {
      for (const m of messages) if (m.role === 'assistant') m.content = replier(m.content);
      if (process.env.VERCEL_ENV === 'preview' && body.essai > 0) s.plafond = Math.min(2, +body.essai);      // essai payant accordé : jamais en production
      const etapes = body.etapes === 1; if (etapes) souffle = setInterval(() => { if (res.headersSent) res.write(': \n\n'); }, 15000);      // le réseau d'un téléphone coupe une attente muette
      const r = await repondre({ messages, lang, rubrique: body.rubrique || '', req, signal, s, planFixe: s.plafond && body.plan || null, dire: etape => { if (etapes) ecrire({ type: 'nour_etape', etape }); } });
      clearInterval(souffle); const t = s.total(); ecrire({ type: 'message_start', message: { usage: { input_tokens: t.entree + t.cache + t.ecriture } } });
      dire((alerte ? alerte + '\n\n---\n\n' : '') + r.texte); ecrire({ type: 'nour_preuves', ...r.preuves });      // le lecteur seul reçoit cette trace ; rien n'est écrit au journal
      if (s.plafond) ecrire({ type: 'nour_essai', ...s.trace, engage: s.engage(), appels: s.appels, etapes: s.etapes });
      ecrire({ type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: t.sortie } }); await s.finir(r.controle.abstention ? 'abstention' : 'reponse'); return res.end();
    }
    // Traduire une réponse déjà contrôlée : les hadiths repassent par leur repère, le texte, le degré et la référence sont posés de nouveau, dans la langue demandée
    const texte = replier(messages[0].content), c = mettreDeCote(texte), a = remettre(c.l), b = poser(await connus(texte), lang, true, await connusLivres(texte)); messages[0].content = c.texte; s.version = VERSION;
    const flux = await ia({ system: await consignes(body.mode, lang), messages }, signal, 'traduction'); ouvrir();
    // Moteur V3 : la traduction est relue par programme avant de partir ; une preuve, une personne ou une négation perdue l'arrête
    const tampon = phase2() ? { t: '' } : null, sortir = t => { if (tampon) tampon.t += t; else dire(t); }, recu = async t => { if (tampon && t) tampon.brut = (tampon.brut || '') + t; return b.ajouter(t); };
    const dec = new TextDecoder(); let reste = '';
    for await (const m of flux) {
      const l = (reste + dec.decode(m, { stream: true })).split('\n'); reste = l.pop();
      for (const x of l) {
        if (!x.startsWith('data:')) continue;
        const e = enJson(x.slice(5));
        if (e.type === 'content_block_delta') { if (typeof e.delta?.text === 'string') sortir(await recu(await a.ajouter(e.delta.text))); }
        else if (e.type === 'message_start') ecrire({ type: e.type, message: { usage: e.message?.usage } });
        else if (e.type === 'message_delta') { sortir(await recu(await a.finir()) + await b.finir()); if (tampon) continue; ecrire({ type: e.type, delta: { stop_reason: e.delta?.stop_reason }, usage: e.usage }); }
        else if (e.type === 'error') throw new Error('flux ' + e.error?.type);
      }
    }
    sortir(await recu(await a.finir()) + await b.finir());
    if (tampon) { const g = controleTraduction(texte, tampon.brut || '', body.de && admise(body.de) ? body.de : 'fr', lang).filter(x => !x.regarder && x.code !== 'lignes'); if (g.length) throw Object.assign(new Error('traduction incohérente : ' + g.map(x => x.code)), { verification: true }); dire(tampon.t); ecrire({ type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: s.total().sortie } }); }
    await s.finir('traduction'); res.end();
  } catch (e) {
    if (s.plafond) ecrire({ type: 'nour_essai', faute: e.message, engage: s.engage(), appels: s.appels, etapes: s.etapes });
    clearInterval(souffle); if (arret.signal.aborted) return;
    console.error('[chat]', e.message); const code = e.verification ? 'verification' : 'panne', envoye = res.headersSent;
    // Une réponse non contrôlée n'est jamais montrée. La question est rendue ; si la réponse a été écrite, elle reste comptée dans le total du service
    if (actif && (question || !envoye)) await rendre(s.appels.some(a => a.role !== 'analyse' && a.usd) ? liste.filter(r => r.nom !== 'total') : liste);
    await s.finir(code);
    if (envoye) { if (alerte) { dire(alerte); ecrire({ type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 0 } }); } else if (question) ecrire({ type: 'nour_erreur', message: await message(lang, code) }); return res.end(); }
    return refuser(e.statut ? 503 : 502, code);
  } });
}
