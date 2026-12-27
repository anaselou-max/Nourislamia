// middleware.js — Refuse les fichiers d'un livre retiré (assets/livres/retraits.json), même à qui en connaît l'adresse. Il passe avant le cache.
import retraits from './assets/livres/retraits.json' with { type: 'json' };

export const config = { matcher: '/assets/livres/:livre/:reste*' };
export default function middleware(req) {
  const livre = new URL(req.url).pathname.split('/')[3];
  if (retraits.retires.includes(livre)) return new Response('Livre retiré', { status: 451, headers: { 'Cache-Control': 'no-store' } });
}
