"""Prépare le cuir malachite du livre en vitrine (fiche « Coran & Tafsir ») depuis une photographie composée avec Higgsfield (nano_banana_3, 25/12/2026).
La lumière de la photographie est aplanie : celle de la scène la remplace. Usage : python3 outils/matiere/malachite.py <photo.png>"""
import sys
import numpy as np
from PIL import Image, ImageFilter
im = Image.open(sys.argv[1]).convert('RGB').resize((1080, 1440), Image.LANCZOS)
a = np.asarray(im).astype(float) / 255
flou = np.asarray(im.filter(ImageFilter.GaussianBlur(230))).astype(float) / 255
a = a * (flou.mean((0, 1)) / flou)                          # même clarté et même teinte d'un bord à l'autre
gris = a.mean(2, keepdims=True); a = gris + (a - gris) * 1.12
Image.fromarray((a.clip(0, 1) * 255).round().astype('uint8')).save('assets/livre/malachite.webp', quality=74, method=6)
