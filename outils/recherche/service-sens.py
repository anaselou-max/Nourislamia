"""Service local du sens : fait tourner BGE-M3 sur cette machine et rend des vecteurs. Il n'écoute que 127.0.0.1 et n'écrit aucun texte.
python3 outils/recherche/service-sens.py <dossier du modèle> [port]
Le dossier contient sentence_transformers_int8.onnx et tokenizer.json, pris sur huggingface.co/Xenova/bge-m3 (copie ONNX du modèle officiel BAAI/bge-m3, licence MIT). Son empreinte est vérifiée avant de servir.
Demande : pip install onnxruntime tokenizers numpy. Environ 1,1 Go de mémoire pour des questions, 1,5 Go pour indexer."""
import hashlib, json, os, sys
from http.server import BaseHTTPRequestHandler, HTTPServer
import numpy as np, onnxruntime as ort
from tokenizers import Tokenizer
ATTENDU = 'e5b42096865cef734247dd8c7a44e35d305b70ba0c3736758065e1cad50f6453'
d, port = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 8765; f = os.path.join(d, 'sentence_transformers_int8.onnx'); h = hashlib.sha256()
with open(f, 'rb') as x:
    while b := x.read(1 << 20): h.update(b)
if h.hexdigest() != ATTENDU: sys.exit('modèle inattendu : ' + h.hexdigest())
tok = Tokenizer.from_file(os.path.join(d, 'tokenizer.json')); tok.no_padding(); tok.enable_truncation(384)
o = ort.SessionOptions(); o.intra_op_num_threads = int(os.environ.get('FILS', '0')) or (os.cpu_count() or 1); s = ort.InferenceSession(f, o, providers=['CPUExecutionProvider'])
def vecteurs(T):
    E = [tok.encode(t).ids for t in T]; n = max(map(len, E)); ids = np.ones((len(E), n), np.int64); m = np.zeros((len(E), n), np.int64)
    for i, e in enumerate(E): ids[i, :len(e)] = e; m[i, :len(e)] = 1
    y = s.run(['sentence_embedding'], {'input_ids': ids, 'attention_mask': m})[0]; return (y / np.linalg.norm(y, axis=1, keepdims=True)).round(6).tolist()
class Service(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def rendre(self, code, j): b = json.dumps(j).encode(); self.send_response(code); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self): self.rendre(200, {'fichier': ATTENDU, 'pret': True})
    def do_POST(self):
        n = int(self.headers.get('Content-Length', 0))
        if self.path != '/vecteurs' or n > 2_000_000: return self.rendre(400, {'erreur': 'forme'})
        T = json.loads(self.rfile.read(n)).get('textes')
        if not isinstance(T, list) or not 0 < len(T) <= 64 or not all(isinstance(t, str) for t in T): return self.rendre(400, {'erreur': 'forme'})
        self.rendre(200, {'fichier': ATTENDU, 'vecteurs': [v for t in T for v in vecteurs([t])] if len(T) < 5 else vecteurs(T)})
print('prêt sur http://127.0.0.1:%d' % port, flush=True); HTTPServer(('127.0.0.1', port), Service).serve_forever()
