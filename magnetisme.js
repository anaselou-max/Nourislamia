// magnetisme.js — Écart entre le nord magnétique, que donnent les capteurs, et le nord vrai, d'où se compte la Qibla.
// Modèle magnétique mondial WMM2025 (NOAA et British Geological Survey, domaine public), valable de fin 2024 à fin 2029.
// Calcul adapté de la bibliothèque geomagnetism (licence Apache 2.0), contrôlé sur les valeurs officielles.
// À remplacer par le modèle suivant fin 2029 ; au-delà, l'écart est prolongé et perd lentement en précision.
const EPOQUE = 2025, MAX = 12;
const G = [0,-29351.8,-1410.8,-2556.6,2951.1,1649.3,1361,-2404.1,1243.8,453.6,895,799.5,55.7,-281.1,12.1,-233.2,368.9,187.2,-138.7,-142,20.9,64.4,63.8,76.9,-115.7,-40.9,14.9,-60.7,79.5,-77,-8.8,59.3,15.8,2.5,-11.1,14.2,23.2,10.8,-17.5,2,-21.7,16.9,15,-16.8,0.9,4.6,7.8,3,-0.2,-2.5,-13.1,2.4,8.6,-8.7,-12.9,-1.3,-6.4,0.2,2,-1,-0.6,-0.9,1.5,0.9,-2.7,-3.9,2.9,-1.5,-2.5,2.4,-0.6,-0.1,-0.6,-0.1,1.1,-1,-0.2,2.6,-2,-0.2,0.3,1.2,-1.3,0.6,0.6,0.5,-0.1,-0.4,-0.2,-1.3,-0.7];
const H = [0,0,4545.4,0,-3133.6,-815.1,0,-56.6,237.5,-549.5,0,278.6,-133.9,212,-375.6,0,45.4,220.2,-122.9,43,106.1,0,-18.4,16.8,48.8,-59.8,10.9,72.7,0,-48.9,-14.4,-1,23.4,-7.4,-25.1,-2.3,0,7.1,-12.6,11.4,-9.7,12.7,0.7,-5.2,3.9,0,-24.8,12.2,8.3,-3.3,-5.2,7.2,-0.6,0.8,10,0,3.3,0,2.4,5.3,-9.1,0.4,-4.2,-3.8,0.9,-9.1,0,0,2.9,-0.6,0.2,0.5,-0.3,-1.2,-1.7,-2.9,-1.8,-2.3,0,-1.3,0.7,1,-1.4,0,0.6,-0.1,0.8,0.1,-1,0.1,0.2];
const DG = [0,12,9.7,-11.6,-5.2,-8,-1.3,-4.2,0.4,-15.6,-1.6,-2.4,-6,5.6,-7,0.6,1.4,0,0.6,2.2,0.9,-0.2,-0.4,0.9,1.2,-0.9,0.3,0.9,0,-0.1,-0.1,0.5,-0.1,-0.8,-0.8,0.8,-0.1,0.2,0,0.5,-0.1,0.3,0.2,0,0.2,0,-0.1,0.1,0.3,-0.3,0,0.3,-0.1,0.1,-0.1,0.1,0,0.1,0.1,0,-0.3,0,-0.1,-0.1,0,0,0,0,0,0,0,-0.1,0,0,-0.1,-0.1,-0.1,-0.1,0,0,0,0,0,0,0.1,0,0,0,-0.1,0,-0.1];
const DH = [0,0,-21.5,0,-27.7,-12.1,0,4,-0.3,-4.1,0,-1.1,4.1,1.6,-4.4,0,-0.5,2.2,0.4,1.7,1.9,0,0.3,-1.6,-0.4,0.9,0.7,0.9,0,0.6,0.5,-0.8,0,-1,0.6,-0.2,0,-0.2,0.5,-0.4,0.4,-0.5,-0.6,0.3,0.2,0,-0.3,0.3,-0.3,0.3,0.2,-0.1,-0.2,0.4,0.1,0,0,0,-0.2,0.1,-0.1,0.1,0,-0.1,0.2,0,0,0,0.1,0,0.1,0,0,0.1,0,0,0,0,0,0,0,-0.1,0.1,0,0,0,0,0,0,0,-0.1];
const RAD = Math.PI / 180;

// Déclinaison en degrés (positive vers l'est) et force horizontale en nanoteslas : trop faible, une boussole n'est plus fiable
export function champ(lat, lng, date = new Date(), km = 0) {
  const an = date.getUTCFullYear(), t = an + (date - Date.UTC(an, 0)) / 31536e6 - EPOQUE;
  lat = Math.max(-89.999, Math.min(89.999, lat));
  // Du repère géodésique (WGS 84) au repère sphérique
  const A = 6378.137, B = 6356.7523142, E2 = 1 - B * B / (A * A), sl = Math.sin(lat * RAD), cl = Math.cos(lat * RAD), rc = A / Math.sqrt(1 - E2 * sl * sl);
  const xp = (rc + km) * cl, zp = (rc * (1 - E2) + km) * sl, r = Math.hypot(xp, zp), x = zp / r, z = xp / r;
  const P = [1], dP = [0], S = [1]; let bx = 0, by = 0, bz = 0;
  for (let n = 1; n <= MAX; n++) {
    const R = Math.pow(6371.2 / r, n + 2);
    for (let m = 0; m <= n; m++) {
      const i = n * (n + 1) / 2 + m, i1 = (n - 1) * n / 2 + m, i2 = (n - 2) * (n - 1) / 2 + m;
      if (n === m) { P[i] = z * P[i1 - 1]; dP[i] = z * dP[i1 - 1] + x * P[i1 - 1]; }
      else { const k = m > n - 2 ? 0 : ((n - 1) ** 2 - m * m) / ((2 * n - 1) * (2 * n - 3)); P[i] = x * P[i1] - (k && k * P[i2]); dP[i] = x * dP[i1] - z * P[i1] - (k && k * dP[i2]); }
      S[i] = m ? S[i - 1] * Math.sqrt((n - m + 1) * (m === 1 ? 2 : 1) / (n + m)) : S[(n - 1) * n / 2] * (2 * n - 1) / n;
      const g = G[i] + t * DG[i], h = H[i] + t * DH[i], c = Math.cos(m * lng * RAD), s = Math.sin(m * lng * RAD), p = P[i] * S[i], d = -dP[i] * S[i];
      bz -= R * (g * c + h * s) * (n + 1) * p; by += R * (g * s - h * c) * m * p; bx -= R * (g * c + h * s) * d;
    }
  }
  by /= z;
  const psi = Math.asin(x) - lat * RAD, nord = bx * Math.cos(psi) - bz * Math.sin(psi);
  return { declinaison: Math.atan2(by, nord) / RAD, horizontale: Math.hypot(nord, by) };
}
