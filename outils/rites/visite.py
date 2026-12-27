"""Prépare un panorama de la visite : python3 outils/rites/visite.py <modele.onnx> <panorama.png> <nom> [hauteur du cylindre au-dessus de l'œil, .95]
Le panorama est un cylindre complet de 8192 × 2048 (rapport 4:1), bord gauche et bord droit raccordés. Trois fichiers dans assets/rites/visite/ :
<nom>.webp (net), <nom>-leger.webp (aperçu), <nom>-relief.webp (distance de chaque point, voir inv() dans visite.js).
Modèle : Depth Anything V2 Small (Apache 2.0), comme outils/rites/relief.py. Demande onnxruntime, opencv-python et numpy."""
import pathlib, sys
import cv2, numpy as np, onnxruntime as ort

S = pathlib.Path(__file__).resolve().parents[2] / 'assets/rites/visite'
modele, source, nom = sys.argv[1:4]; haut = float(sys.argv[4]) if len(sys.argv) > 4 else .95
L, H, M = 2072, 518, 280                                          # M : ce qui dépasse de chaque côté, pour que le raccord ait la même distance

photo = cv2.imread(source); W, h = photo.shape[1], photo.shape[0]; assert W == 4 * h, 'un panorama fait quatre fois sa hauteur'
# Raccord : la différence qui resterait entre les deux bords est répartie doucement, sans flou
e = cv2.GaussianBlur((photo[:, :3].mean(1) - photo[:, -3:].mean(1)).astype(np.float32), (1, 85), 14)[:, None]; n = 420
r = (.5 * (1 - np.arange(n) / n) ** 2)[None, :, None]; p = photo.astype(np.float32); p[:, :n] -= e * r; p[:, -n:] += e * r[:, ::-1]; photo = np.clip(p, 0, 255).astype(np.uint8)

x = cv2.cvtColor(cv2.resize(photo, (L, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32) / 255; x = np.concatenate([x[:, -M:], x, x[:, :M]], 1)
o = ort.SessionOptions(); o.intra_op_num_threads = 4; m = ort.InferenceSession(modele, o); cle = m.get_inputs()[0].name
entree = lambda a: ((a - [.485, .456, .406]) / [.229, .224, .225]).transpose(2, 0, 1)[None].astype(np.float32)
d = cv2.resize((m.run(None, {cle: entree(x)})[0][0] + m.run(None, {cle: entree(x[:, ::-1])})[0][0][:, ::-1]) / 2, (L + 2 * M, H))[:, M:-M].astype(np.float32)

# L'échelle vient du sol : un point vu sous l'horizon à la pente v est à 1/v hauteurs d'œil. Le modèle ne donne qu'un ordre de distance, le sol le règle
v = (((np.arange(H) + .5) / H * np.pi / 2) - haut)[:, None] * np.ones((1, L), np.float32); sol = v > .07; a, b = np.polyfit(d[sol], v[sol], 1)
for t in (.12, .08, .05, .035): c = sol & (np.abs(a * d + b - v) < t); a, b = np.polyfit(d[c], v[c], 1)
inv = np.clip(a * d + b, .004, .98).astype(np.float32); plan = v > .02; ecart = np.abs(inv - v); seuil = np.minimum(.06, .01 + .45 * np.clip(v, 0, 1)); k = np.where(plan, np.clip((seuil - ecart) / (seuil / 2), 0, 1), 0); k = np.where(plan & (inv < v), 1, k)
inv = inv * (1 - k) + np.clip(v, .004, .98) * k; print(nom, 'sol retrouvé sur', round(float((ecart[sol] < .05).mean()), 2), 'du bas ; échelle', round(float(a), 4), round(float(b), 4))
# Bords francs : devant ou derrière, jamais entre les deux
z = np.ones((7, 7), np.uint8); B = lambda q, f: f(np.concatenate([q[:, -20:], q, q[:, :20]], 1))[:, 20:-20]; bas, hau = B(inv, lambda q: cv2.erode(q, z)), B(inv, lambda q: cv2.dilate(q, z)); t = np.clip(((inv - bas) / np.maximum(hau - bas, 1e-4) - .34) / .2, 0, 1); f = np.clip((hau - bas - .05) / .05, 0, 1) * (1 - k); inv = inv * (1 - f) + (bas + (hau - bas) * t) * f
# Un objet emporte un liseré de ce qui est derrière lui : son contour reste net quand on avance, au lieu de se denteler
z = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)); g = cv2.GaussianBlur(cv2.dilate(inv, z), (0, 0), 1.2); bord = np.clip((g - inv - .012) / .012, 0, 1) * (v < .3); inv = inv * (1 - bord) + g * bord
c = np.sqrt(np.clip((inv - .004) / .98, 0, 1)) * 255; S.mkdir(parents=True, exist_ok=True)
q = lambda n, i, s: (cv2.imwrite(str(S / n), i, [cv2.IMWRITE_WEBP_QUALITY, s]), print(' ', n, (S / n).stat().st_size // 1024, 'ko'))
q(f'{nom}-relief.webp', cv2.resize(c, (2048, 512), interpolation=cv2.INTER_AREA).round().astype(np.uint8), 90); q(f'{nom}-leger.webp', cv2.resize(photo, (2048, 512), interpolation=cv2.INTER_AREA), 45); q(f'{nom}.webp', photo, 74)
