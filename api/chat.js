// api/chat.js — Serveur sécurisé pour Nour Islamia
// La clé API reste secrète côté serveur. Streaming activé pour une réponse rapide et progressive.

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') { res.status(200).end(); return; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }

  const KEY = process.env.ANTHROPIC_API_KEY;
  if (!KEY) { res.status(500).json({ error: 'Clé API non configurée sur le serveur.' }); return; }

  try {
    const { system, messages } = req.body;

    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-5-6',
        max_tokens: 16000,
        stream: true,
        system: system,
        messages: messages
      })
    });

    if (!upstream.ok) {
      const errData = await upstream.json().catch(() => ({}));
      res.status(upstream.status).json(errData.error ? errData : { error: { message: 'Erreur API' } });
      return;
    }

    // Relayer le flux SSE directement au client
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(decoder.decode(value, { stream: true }));
    }
    res.end();
  } catch (e) {
    if (!res.headersSent) {
      res.status(500).json({ error: 'Erreur serveur: ' + e.message });
    } else {
      res.end();
    }
  }
}
