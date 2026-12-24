// api/config.js — Donne à la page l'adresse et la clé PUBLIQUE de Supabase, et le nombre de questions gratuites du mois.
// Refuse d'envoyer une clé secrète, même si elle a été mise par erreur dans Vercel.

import { questionsDuMois } from './_quota.js';

function isSecret(key) {
  if (key.startsWith('sb_secret_')) return true;
  try {
    return JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role !== 'anon';
  } catch (e) { return !key.startsWith('sb_publishable_'); }
}

export default function handler(req, res) {
  const env = process.env;
  const url = (env.SUPABASE_URL || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '');
  const key = (env.SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_ANON_KEY || '').trim();
  res.setHeader('Cache-Control', 'no-store');
  if (!url || !key) { res.status(200).json({ enabled: false, reason: 'missing' }); return; }
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(url)) { res.status(200).json({ enabled: false, reason: 'bad_url' }); return; }
  if (isSecret(key)) { res.status(200).json({ enabled: false, reason: 'secret_key_refused' }); return; }
  res.status(200).json({ enabled: true, url, key, questions: questionsDuMois() });
}
