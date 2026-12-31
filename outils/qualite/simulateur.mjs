// Une IA de théâtre pour les essais gratuits : aucune demande ne part. Ses réponses sont des DONNÉES DE TEST FICTIVES, jamais une référence religieuse.
export const flux = (t, { motif = 'end_turn', modele = 'modele-fictif', entree = 1000, sortie = 500, pas = 7 } = {}) => new Response(
  `data: ${JSON.stringify({ type: 'message_start', message: { model: modele, usage: { input_tokens: entree } } })}\n\n` + (t.match(new RegExp(`[\\s\\S]{1,${pas}}`, 'g')) || []).map(x => `data: ${JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text: x } })}\n\n`).join('') + (motif ? `data: ${JSON.stringify({ type: 'message_delta', delta: { stop_reason: motif }, usage: { output_tokens: sortie } })}\n\n` : ''), { status: 200 });
// À quel travail correspond une demande faite à l'IA
export function travail(corps) { const p = corps.output_config?.format?.schema?.properties; return !p ? (/Un contrôle indépendant a relu/.test(corps.messages.at(-1).content) ? 'correction' : 'reponse') : p.phrases ? 'relecture' : p.recherches ? 'analyse' : 'autre'; }
// Le relecteur fictif : accorde ce qui a un repère voisin en montrant des mots de la source, et ne voit ailleurs qu'un conseil. changer(phrase) remplace un verdict.
export function relecture(corps, changer = () => null, plus = {}) {
  const c = corps.messages[0].content, l = c.split('RÉPONSE, PHRASE PAR PHRASE\n')[1].split('\n\nSOURCES CITÉES')[0], S = c.split('SOURCES CITÉES\n')[1] || '';
  const mots = cle => { const i = S.indexOf(`[[${cle}]]`); if (i < 0) return ''; const x = S.slice(i + cle.length + 4), s = x.split('\n')[0]; return (cle[0] === 'h' ? s : x.slice(x.indexOf(' : ') + 3).replace(/^\s*\([^)\n]*\)\s*/, '').split('\n')[0]).trim().split(/\s+/).slice(0, 5).join(' '); };
  const phrases = l.split(/\n(?=\d+\. )/).map(x => { const n = +x.match(/^\d+/)[0], v = /\(repères voisins : ([^)]*)\)\s*$/.exec(x)?.[1].split(', ')[0] || '', t = x.replace(/^\d+\. /, ''); return { n, nature: v ? 'fiqh' : 'conseil', statut: v ? 'direct' : 'sans_objet', source: v, mots: v && mots(v), contradiction: '', raison: '', ...changer(t, n) }; }).filter(p => !p.oubliee);
  return JSON.stringify({ phrases, repond: true, manques: [], ...plus });
}
