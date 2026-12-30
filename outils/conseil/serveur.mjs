// Prototype local du Conseil scientifique : node outils/conseil/serveur.mjs [port] [dossier des données]
// N'écoute que cette machine. Personnes fictives, réponses d'essais déjà publiées dans ce dépôt. Rien ne va en ligne ni dans la base. Ne jamais y entrer le nom d'une vraie personne.
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'; import { join, normalize } from 'node:path'; import { tmpdir } from 'node:os'; import { fileURLToPath } from 'node:url';
import * as R from '../../api/_relecture.js'; import { dossiers } from './dossiers.mjs';
const RACINE = fileURLToPath(new URL('../../', import.meta.url)), TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png' };
export const MEMBRES = new Map([['a', 'Personne fictive A', 'droit comparé (compétence fictive)', ['fiqh', 'hadith']], ['b', 'Personne fictive B', 'droit malikite (compétence fictive)', ['fiqh']], ['c', 'Personne fictive C', 'science du hadith (compétence fictive)', ['hadith']]].map(([id, nom, competence, domaines]) => [id, Object.freeze({ id, nom, competence, domaines, identite_verifiee: true, demonstration: true })]));
export async function ouvrir({ port = 8790, donnees = join(tmpdir(), 'nour-conseil-essai') } = {}) {
  mkdirSync(donnees, { recursive: true }); const f = join(donnees, 'gestes.jsonl'), L = existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter(Boolean).map(x => JSON.parse(x)) : [], D = await dossiers(), par = new Map(D.map(d => [d.id, d])), de = id => L.filter(x => x.dossier === id).map(x => x.g);
  const S = createServer(async (q, r) => {
    const rendre = (code, j) => { r.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); r.end(JSON.stringify(j)); }, u = new URL(q.url, 'http://local'), hote = (q.headers.host || '').split(':')[0];
    if (!['127.0.0.1', 'localhost'].includes(hote)) return rendre(403, { erreur: 'cette machine seulement' });
    try {
      if (u.pathname === '/api/liste') return rendre(200, { membres: [...MEMBRES.values()], dossiers: D.map(d => { const v = R.vue(de(d.id), d, u.searchParams.get('membre')); return { id: d.id, question: d.question, langue: d.langue, domaine: d.domaine, statut: v.statut.statut, a_repondu: v.a_repondu }; }), statuts: R.STATUTS, genres: R.GENRES });
      const m = /^\/api\/dossier\/([\w-]+)$/.exec(u.pathname); if (m) { const d = par.get(m[1]); if (!d) return rendre(404, { erreur: 'dossier inconnu' });
        if (q.method === 'POST') { if (q.headers.origin && new URL(q.headers.origin).host !== q.headers.host) return rendre(403, { erreur: 'autre site' }); let c = ''; for await (const x of q) { c += x; if (c.length > 60000) return rendre(413, { erreur: 'trop long' }); } const g = R.ajouter(de(d.id), { ...JSON.parse(c), le: new Date().toISOString() }, { dossier: d, membres: MEMBRES }), x = { dossier: d.id, g }; appendFileSync(f, JSON.stringify(x) + '\n'); L.push(x); return rendre(200, { ...R.vue(de(d.id), d, g.membre), certificats: R.certificat(de(d.id), d, MEMBRES) }); }
        const v = R.vue(de(d.id), d, u.searchParams.get('membre')); return rendre(200, { ...v, certificats: v.ouvert ? R.certificat(de(d.id), d, MEMBRES) : [] }); }
      const p = u.pathname === '/' ? 'outils/conseil/page.html' : normalize(decodeURIComponent(u.pathname)).replace(/^\/+/, ''); if (!/^(?:theme\.css|assets\/(?:fonts|matiere|marque)\/[\w./-]+|outils\/conseil\/page\.html)$/.test(p) || p.includes('..')) return rendre(404, { erreur: 'absent' });
      r.writeHead(200, { 'content-type': TYPES[p.split('.').pop()] || 'application/octet-stream', 'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'" }); r.end(await readFile(join(RACINE, p)));
    } catch (e) { rendre(/^refusé/.test(e.message) ? 422 : 500, { erreur: /^refusé/.test(e.message) ? e.message.replace('refusé : ', '') : 'panne' }); }
  });
  await new Promise(ok => S.listen(port, '127.0.0.1', ok)); return S;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const p = +process.argv[2] || 8790; await ouvrir({ port: p, ...(process.argv[3] ? { donnees: process.argv[3] } : {}) }); console.log(`Conseil (essai local) : http://127.0.0.1:${p}`); }
