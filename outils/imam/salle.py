"""Sépare l'entrée de l'Espace Imam en couches : python3 outils/imam/salle.py <modele.onnx> <vue> <photo> <salle vide>
vue : mosquee (en hauteur) ou mosquee-large. Les deux images sont la même prise de vue, avec puis sans le minbar et les lustres.
Écrit dans assets/imam/photos/ la photographie et son aperçu, dans assets/imam/relief/ : -salle, -objets (découpés), -loin et -pres (distances).
Modèle : Depth Anything V2 Small, comme outils/rites/relief.py. Demande onnxruntime, opencv-python, numpy et Pillow."""
import pathlib, sys
import cv2, numpy as np, onnxruntime as ort
from PIL import Image

RACINE = pathlib.Path(__file__).resolve().parents[2] / 'assets/imam'
# minbar : contour large, en parts de la photo ; pied : ses deux points au sol, devant et derrière. lustres : cadre (x0, y0, x1, y1), câble (x, y du haut) et,
# devant une fenêtre ajourée, contour relevé à la main. plein : le mur vu à travers le dais, dans l'ombre, suit le minbar
VUES = {
    'mosquee': dict(taille=(1500, 2667), minbar=[(.484, .545), (.658, .545), (.658, .562), (.689, .553), (.689, .4505), (.727, .4445), (.727, .432), (.765, .4), (.779, .3805), (.795, .3805), (.808, .4), (.850, .432), (.850, .4445), (.879, .4545), (.879, .7545), (.645, .772), (.491, .769)],
                    pied=[(.49, .766), (.875, .752)], lustres=[((.028, .228, .145, .4), (.0845, .058), [(0.0833, 0.2313), (0.0872, 0.2313), (0.0877, 0.2452), (0.1036, 0.2622), (0.1038, 0.2726), (0.1082, 0.3057), (0.1185, 0.3458), (0.1254, 0.349), (0.1374, 0.3569), (0.1395, 0.3641), (0.1356, 0.3713), (0.1267, 0.3814), (0.1113, 0.3879), (0.0938, 0.3908), (0.0882, 0.3934), (0.0818, 0.3934), (0.0754, 0.3901), (0.0651, 0.3872), (0.051, 0.3814), (0.0408, 0.3742), (0.0356, 0.3663), (0.0349, 0.3548), (0.039, 0.3476), (0.0523, 0.3454), (0.0569, 0.336), (0.0638, 0.3101), (0.0685, 0.2682), (0.069, 0.261), (0.0831, 0.2452)]), ((.208, .165, .355, .372), (.2815, 0), None), ((0, 0, .142, .062), None, None)], plein=[(.767, .478), (.87, .478), (.87, .565), (.767, .565)]),
    'mosquee-large': dict(taille=(2560, 1440), minbar=[(.510, .556), (.581, .556), (.581, .454), (.5955, .449), (.5955, .433), (.609, .412), (.617, .390), (.6225, .390), (.629, .412), (.6445, .433), (.6445, .444), (.6555, .463), (.6555, .7935), (.583, .809), (.514, .8055)],
                          pied=[(.516, .8), (.654, .79)], lustres=[((.27, .18, .328, .377), (.2994, 0), [(0.2985, 0.1847), (0.3002, 0.1847), (0.3006, 0.2002), (0.3074, 0.2214), (0.3078, 0.235), (0.3102, 0.2763), (0.3142, 0.316), (0.3172, 0.3196), (0.3218, 0.3284), (0.3237, 0.3366), (0.3227, 0.3449), (0.3195, 0.3557), (0.3134, 0.3639), (0.3037, 0.3681), (0.3018, 0.3709), (0.2962, 0.3697), (0.2948, 0.3656), (0.2892, 0.3614), (0.2837, 0.354), (0.279, 0.3441), (0.2764, 0.3342), (0.2758, 0.3251), (0.279, 0.316), (0.2837, 0.3135), (0.2874, 0.2978), (0.2897, 0.2763), (0.2916, 0.2267), (0.292, 0.2184), (0.2985, 0.1994)]), ((.359, .118, .429, .354), (.395, 0), None)], plein=[(.608, .478), (.647, .478), (.647, .575), (.608, .575)]),
}


def distances(modele, im):
    h, l = im.shape[:2]; L = 770 if h > l else 1148; H = round(L * h / l / 14) * 14
    x = cv2.cvtColor(cv2.resize(im, (L, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
    entree = lambda x: ((x - [.485, .456, .406]) / [.229, .224, .225]).transpose(2, 0, 1)[None].astype(np.float32)
    nom = modele.get_inputs()[0].name
    d = (modele.run(None, {nom: entree(x)})[0][0] + modele.run(None, {nom: entree(x[:, ::-1])})[0][0][:, ::-1]) / 2
    return cv2.resize(d, (l // 2, h // 2), interpolation=cv2.INTER_CUBIC)


def ecrire(chemin, im, q):
    Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGRA2RGBA if im.ndim == 3 and im.shape[2] == 4 else cv2.COLOR_BGR2RGB) if im.ndim == 3 else im).save(chemin, quality=q, method=6)
    print(chemin.name, chemin.stat().st_size // 1024, 'ko')


def main():
    modele, vue = ort.InferenceSession(sys.argv[1]), sys.argv[2]; V = VUES[vue]; w, h = V['taille']
    photo, vide = [cv2.resize(cv2.imread(f), (w, h), interpolation=cv2.INTER_AREA) for f in sys.argv[3:5]]
    boite = lambda b: (int(b[0] * w), int(b[1] * h), int(b[2] * w), int(b[3] * h))
    # Où sont les objets, largement
    large = np.zeros((h, w), np.uint8); cv2.fillPoly(large, [np.int32([(x * w, y * h) for x, y in V['minbar']])], 1)
    minbar = large.copy()
    for b, c, _ in V['lustres']:
        x0, y0, x1, y1 = boite(b); large[y0:y1, x0:x1] = 1
        if c: large[int(c[1] * h):y0 + 5, int(c[0] * w) - 7:int(c[0] * w) + 8] = 1
    # La salle vide prend les tons de la photo : l'écart lent mesuré autour des objets est prolongé dessous
    dehors = (cv2.dilate(large, np.ones((13, 13))) == 0).astype(np.float32); e = (photo.astype(np.float32) - vide) * dehors[..., None]; e[np.abs(e).max(2) > 45] = 0
    f = lambda x, s: cv2.resize(cv2.GaussianBlur(cv2.resize(x, (w // 4, h // 4), interpolation=cv2.INTER_AREA), (0, 0), s), (w, h))
    n = sum(f(dehors, s) * p for s, p in ((8, 1), (40, .02), (160, .0005))); ton = sum(f(e, s) * p for s, p in ((8, 1), (40, .02), (160, .0005))) / n[..., None]
    vide = np.clip(vide + ton, 0, 255)
    # Un objet, c'est ce qui diffère de la salle vide
    ecart = cv2.GaussianBlur(np.abs(photo.astype(np.float32) - vide), (0, 0), .9).max(2)
    masques = []
    m = ((ecart > 26) & (minbar > 0)).astype(np.uint8)
    # Du bois sombre devant un filet ou une plinthe sombre leur ressemble : il est rendu au minbar quand le bois continue de part et d'autre
    sombre = cv2.cvtColor(photo, cv2.COLOR_BGR2GRAY) < 125
    for _ in range(2):
        for noyau in ((1, 27), (45, 1), (5, 5)): m |= (cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones(noyau, np.uint8)) & sombre & (minbar > 0)).astype(np.uint8)
    cv2.fillPoly(m, [np.int32([(x * w, y * h) for x, y in V['plein']])], 1)
    q, lab, st, _ = cv2.connectedComponentsWithStats(m); masques.append((np.isin(lab, [i for i in range(1, q) if st[i, 4] > 400])).astype(np.uint8))
    for b, c, contour in V['lustres']:
        x0, y0, x1, y1 = boite(b); m = np.zeros((h, w), np.uint8); r = (ecart[y0:y1, x0:x1] > 17).astype(np.uint8); r = cv2.morphologyEx(cv2.copyMakeBorder(r, 9, 9, 9, 9, cv2.BORDER_REPLICATE if not c else cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
        r = cv2.morphologyEx(r, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))); k = max(cv2.findContours(r, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
        r = cv2.drawContours(np.zeros_like(r), [k], -1, 1, -1); m[y0:y1, x0:x1] = r[9:-9, 9:-9]
        if c and not contour:                                       # un lustre est symétrique autour de son câble : ce qui dépasse d'un seul côté est du décor
            axe = int(c[0] * w)
            for y in np.where(m.any(1))[0]:
                x = np.where(m[y])[0]; g, d = axe - x[0], x[-1] - axe; t = int(min(g, d) * 1.08) + 2; m[y, :max(0, axe - t)] = 0; m[y, axe + t + 1:] = 0
        if contour: m[:] = 0; cv2.fillPoly(m, [np.int32([(x * w, y * h) for x, y in contour])], 1)
        if c:
            haut = np.where(m.any(1))[0][0] + 4; x, y = int(c[0] * w), int(c[1] * h); s = ecart[y:haut, x - 6:x + 7]
            m[y:haut, x - 6:x + 7] |= (s > 9).astype(np.uint8)
        masques.append(m)
    tous = np.maximum.reduce(masques)
    # Transparence douce au bord ; la couleur du bord vient de l'intérieur de l'objet, jamais du mur
    a = np.clip((cv2.GaussianBlur(tous.astype(np.float32), (0, 0), .9) - .3) / .55, 0, 1); a[tous == 0] *= .5
    coeur = (cv2.erode(tous, np.ones((3, 3), np.uint8)) > 0) | ((tous > 0) & (cv2.boxFilter(tous.astype(np.float32), -1, (9, 9)) < .5))
    _, lab = cv2.distanceTransformWithLabels((~coeur).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    table = np.zeros((lab.max() + 1, 3), np.uint8); table[lab[coeur]] = photo[coeur]
    objets = np.dstack([table[lab], (a * 255).round().astype(np.uint8)])
    # Hors des objets, la salle est la photo elle-même : ombres et reflets compris
    k = cv2.GaussianBlur(cv2.dilate(tous, np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 2.2)[..., None]; salle = photo * (1 - k) + vide * k
    # Ombre de contact : le minbar pèse sur le marbre
    sol = np.clip((np.arange(h)[:, None] - (V['pied'][1][1] - .012) * h) / (.012 * h), 0, 1); salle *= 1 - (.62 * sol * cv2.GaussianBlur(masques[0].astype(np.float32), (0, 0), h / 240))[..., None]
    salle = salle.round().astype(np.uint8)
    # Distances : douces pour la salle, d'un seul tenant pour chaque objet. La courbe rend à l'architecture ce que le sol proche lui prend
    dv, dp = distances(modele, salle), distances(modele, photo); libre = cv2.resize(tous, (w // 2, h // 2)) == 0
    p1, p0 = np.polyfit(dp[libre], dv[libre], 1); bas, haut = np.percentile(dv, .5), np.percentile(dv, 99.5)
    regle = lambda d: (1 - np.exp(-2.4 * np.clip((d - bas) / (haut - bas), 0, 1) ** .7)) / (1 - np.exp(-2.4))
    loin = cv2.GaussianBlur(regle(dv).astype(np.float32), (0, 0), 7); vu = regle(dp * p1 + p0)
    niveaux = []
    for i, m in enumerate(masques):
        if not i:
            (xa, ya), (xb, yb) = V['pied']; za, zb = [loin[int(y * h / 2), int(x * w / 2)] for x, y in V['pied']]; niveaux.append(np.interp(np.arange(w // 2) / (w // 2), [xa, xb], [za, zb])[None].repeat(h // 2, 0))
        else: niveaux.append(np.full((h // 2, w // 2), np.median(vu[cv2.resize(cv2.erode(m, np.ones((9, 9), np.uint8)), (w // 2, h // 2)) > 0]), np.float32))
        print('objet', i, 'niveau', round(float(niveaux[-1].min()), 3), round(float(niveaux[-1].max()), 3))
    pres = np.take_along_axis(np.stack(niveaux), np.argmin([cv2.distanceTransform(1 - cv2.resize(m, (w // 2, h // 2), interpolation=cv2.INTER_NEAREST), cv2.DIST_L2, 5) for m in masques], 0)[None], 0)[0]
    (RACINE / 'relief').mkdir(exist_ok=True); g = lambda x: (np.clip(x, 0, 1) * 255).round().astype(np.uint8)
    ecrire(RACINE / f'photos/{vue}.webp', photo, 84); ecrire(RACINE / f'photos/{vue}-leger.webp', cv2.resize(photo, (270, 480) if h > w else (480, 270), interpolation=cv2.INTER_AREA), 60)
    ecrire(RACINE / f'relief/{vue}-salle.webp', salle, 84); ecrire(RACINE / f'relief/{vue}-objets.webp', objets, 86)
    # Cartes petites et sans perte : l'écran les lisse entre deux points, une ligne droite reste droite
    for nom, carte in (('loin', loin), ('pres', pres)):
        c = RACINE / f'relief/{vue}-{nom}.webp'; Image.fromarray(g(cv2.resize(carte.astype(np.float32), (w // 10, h // 10), interpolation=cv2.INTER_AREA))).convert('RGB').save(c, lossless=True, method=6); print(c.name, c.stat().st_size // 1024, 'ko')


main()
