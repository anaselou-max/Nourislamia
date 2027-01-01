// Le même filet que masque.py, pour Node : tout ce qui est affiché, erreurs non attrapées comprises, est nettoyé. « require('./masque.cjs').activer() » en première ligne.
const NOM = '(?:x-vercel-protection-bypass|x-api-key|api[_-]?key|authorization|cookie|set-cookie|bypass|token|secret|password|passwd|_vercel_jwt|apikey)', connus = new Set();
const FORMES = [[new RegExp(`(["']?${NOM}["']?\\s*[:=]\\s*["']?(?:bearer\\s+|basic\\s+)?)([^\\s"',;&)\\]}]{6,})`, 'gi'), '$1***'], [/\b(bearer|basic)\s+[\w.~+/=-]{8,}/gi, '$1 ***'], [/\b(?:sk-ant-|sk_|sbp_|sb_secret_|vcp_|vca_|vck_|gh[pousr]_|github_pat_|re_)[\w-]{8,}/g, '***'], [/\beyJ[\w-]{8,}\.[\w-]{8,}(?:\.[\w-]*)?/g, '***'], [/(https?:\/\/)[^/\s:@]+:[^/\s@]+@/g, '$1***@']];
const connaitre = v => { if (v && v.length >= 6) connus.add(v); };
const masquer = t => { for (const v of [...connus].sort((a, b) => b.length - a.length)) t = t.split(v).join('***'); for (const [f, p] of FORMES) t = t.replace(f, p); return t; };
function activer() {
  for (const [n, v] of Object.entries(process.env)) if (/KEY|TOKEN|SECRET|PASSWORD|PASSWD/.test(n)) connaitre(v);
  for (const s of [process.stdout, process.stderr]) { const w = s.write.bind(s); s.write = (x, ...r) => w(masquer(typeof x === 'string' ? x : Buffer.from(x).toString('utf8')), ...r); }
  const fin = e => { console.error(String(e && e.stack || e)); process.exit(1); }; process.on('uncaughtException', fin); process.on('unhandledRejection', fin);      // sans cela, Node écrit l'erreur lui-même, sans passer par ici
}
module.exports = { activer, connaitre, masquer };
