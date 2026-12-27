// priere.js — Qibla et horaires de prière : ville, calcul. La boussole est dans boussole.js. Chargé au premier besoin.
// Tout se calcule dans le fuseau de la ville choisie, jamais dans celui du téléphone.
import './langues.js';
import { creerBoussole } from './boussole.js';
export { vitrine } from './boussole.js';
const N = globalThis.NOUR_LANGUES, KAABA = { lat: 21.4225, lng: 39.8262 };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Angles du soleil sous l'horizon ; api : numéro de la même méthode chez AlAdhan
const METHODES = {
  MWL: { fajr: 18, isha: 17, api: 3 }, ISNA: { fajr: 15, isha: 15, api: 2 }, Egypt: { fajr: 19.5, isha: 17.5, api: 5 }, Makkah: { fajr: 18.5, isha: '90min', api: 4 },
  Karachi: { fajr: 18, isha: 18, api: 1 }, Tehran: { fajr: 17.7, isha: 14, maghrib: 4.5, api: 7 }, Jafari: { fajr: 16, isha: 14, maghrib: 4, api: 0 }
};
// Grandes villes, trouvées sans réseau. Leur nom affiché vient de la langue de l'interface.
export const VILLES = [
  ['mecque', 21.4225, 39.8262, 'Asia/Riyadh', 'makkah mecca mecque مكة'], ['medine', 24.4686, 39.6142, 'Asia/Riyadh', 'madinah medina médine المدينة'], ['paris', 48.8566, 2.3522, 'Europe/Paris', 'paris باريس'],
  ['marseille', 43.2965, 5.3698, 'Europe/Paris', 'marseille'], ['lyon', 45.7640, 4.8357, 'Europe/Paris', 'lyon'], ['londres', 51.5074, -0.1278, 'Europe/London', 'london londres لندن'],
  ['bruxelles', 50.8503, 4.3517, 'Europe/Brussels', 'brussels bruxelles بروكسل'], ['caire', 30.0444, 31.2357, 'Africa/Cairo', 'cairo caire القاهرة'], ['istanbul', 41.0082, 28.9784, 'Europe/Istanbul', 'istanbul إسطنبول'],
  ['dubai', 25.2048, 55.2708, 'Asia/Dubai', 'dubai dubaï دبي'], ['riyad', 24.7136, 46.6753, 'Asia/Riyadh', 'riyadh riyad الرياض'], ['casablanca', 33.5731, -7.5898, 'Africa/Casablanca', 'casablanca الدار_البيضاء'],
  ['rabat', 34.0209, -6.8416, 'Africa/Casablanca', 'rabat الرباط'], ['alger', 36.7538, 3.0588, 'Africa/Algiers', 'algiers alger الجزائر'], ['tunis', 36.8065, 10.1815, 'Africa/Tunis', 'tunis تونس'],
  ['kualalumpur', 3.1390, 101.6869, 'Asia/Kuala_Lumpur', 'kuala_lumpur kl كوالالمبور'], ['jakarta', -6.2088, 106.8456, 'Asia/Jakarta', 'jakarta جاكرتا'], ['karachi', 24.8607, 67.0011, 'Asia/Karachi', 'karachi كراتشي'],
  ['newyork', 40.7128, -74.0060, 'America/New_York', 'new_york nyc نيويورك'], ['toronto', 43.6532, -79.3832, 'America/Toronto', 'toronto تورنتو'], ['sydney', -33.8688, 151.2093, 'Australia/Sydney', 'sydney سيدني'],
  ['perth', -31.9505, 115.8605, 'Australia/Perth', 'perth بيرث'], ['karratha', -20.7364, 116.8460, 'Australia/Perth', 'karratha'], ['melbourne', -37.8136, 144.9631, 'Australia/Melbourne', 'melbourne'],
  ['doha', 25.2854, 51.5310, 'Asia/Qatar', 'doha الدوحة'], ['amman', 31.9454, 35.9284, 'Asia/Amman', 'amman عمان'], ['beyrouth', 33.8938, 35.5018, 'Asia/Beirut', 'beirut beyrouth بيروت'],
  ['bagdad', 33.3152, 44.3661, 'Asia/Baghdad', 'baghdad bagdad بغداد'], ['damas', 33.5138, 36.2765, 'Asia/Damascus', 'damascus damas دمشق'], ['jerusalem', 31.7683, 35.2137, 'Asia/Jerusalem', 'jerusalem al-quds القدس'],
  ['dakar', 14.7167, -17.4677, 'Africa/Dakar', 'dakar داكار'], ['lagos', 6.5244, 3.3792, 'Africa/Lagos', 'lagos'], ['madrid', 40.4168, -3.7038, 'Europe/Madrid', 'madrid مدريد'],
  ['rome', 41.9028, 12.4964, 'Europe/Rome', 'rome roma روما'], ['berlin', 52.5200, 13.4050, 'Europe/Berlin', 'berlin برلين'], ['lisbonne', 38.7223, -9.1393, 'Europe/Lisbon', 'lisbon lisboa lisbonne'], ['saopaulo', -23.5505, -46.6333, 'America/Sao_Paulo', 'sao_paulo são_paulo']
].map(([id, lat, lng, tz, a]) => ({ id, lat, lng, tz, a: a.split(' ').map(x => x.replace('_', ' ')) }));
// Le compte n'enregistre qu'une position arrondie : la ville se reconnaît à quelques centaines de mètres près
const connueParPlace = l => (String(l.name).startsWith('📍') ? undefined : VILLES.find(v => Math.abs(v.lat - l.lat) < 6e-3 && Math.abs(v.lng - l.lng) < 6e-3));

// ── CALCUL ────────────────────────────────────────
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI, angle = a => ((a % 360) + 360) % 360, heure = h => ((h % 24) + 24) % 24;
// Date, heure et décalage qu'il est dans un fuseau
export function horloge(zone, instant = new Date()) {
  const lire = z => Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: z || undefined, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(instant).map(p => [p.type, +p.value]));
  let p; try { p = lire(zone); } catch (e) { p = lire(); }
  const { year: a, month: m, day: j, hour, minute } = p;
  return { a, m, j, h: hour + minute / 60, decalage: Math.round((Date.UTC(a, m - 1, j, hour, minute) - Math.floor(instant / 6e4) * 6e4) / 6e4) / 60 };
}
// Horaires d'un jour, à l'heure de la ville (nombre d'heures, 0 à 24)
export function calculer(lat, lng, { a, m, j, decalage }, methode, ecole) {
  const M = METHODES[methode] || METHODES.MWL; let y = a, mo = m; if (mo <= 2) { y--; mo += 12; }
  const s = Math.floor(y / 100), D = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (mo + 1)) + j + 2 - s + Math.floor(s / 4) - 1524.5 - lng / 360 - 2451545;
  const g = angle(357.529 + 0.98560028 * D), q = angle(280.459 + 0.98564736 * D), l = angle(q + 1.915 * Math.sin(rad(g)) + 0.020 * Math.sin(rad(2 * g))), e = 23.439 - 0.00000036 * D;
  const decl = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(l)))), dhuhr = heure(12 - (q / 15 - heure(deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(l)), Math.cos(rad(l)))) / 15)) - lng / 15 + decalage);
  const ecart = (x, la = lat) => { const t = (-Math.sin(rad(x)) - Math.sin(rad(la)) * Math.sin(rad(decl))) / (Math.cos(rad(la)) * Math.cos(rad(decl))); return t > 1 || t < -1 ? null : deg(Math.acos(t)) / 15; };      // null : le soleil n'atteint jamais cet angle
  const a_ = (x, sens) => { const h = ecart(x); return h === null ? null : heure(dhuhr + sens * h); };
  let sunrise = a_(.833, -1), sunset = a_(.833, 1), fajr = a_(M.fajr, -1), isha = M.isha === '90min' ? (sunset === null ? null : heure(sunset + 1.5)) : a_(M.isha, 1), maghrib = M.maghrib ? a_(M.maghrib, 1) ?? sunset : sunset;
  // Régions polaires : lever et coucher repris à 48° de latitude, pour garder des horaires utilisables partout
  let lever = sunrise, coucher = sunset;
  if (lever === null || coucher === null) { const h = ecart(.833, (lat >= 0 ? 1 : -1) * Math.min(Math.abs(lat), 48)); if (h !== null) { lever = heure(dhuhr - h); coucher = heure(dhuhr + h); } }
  // Hautes latitudes : l'aube et la nuit ne dépassent pas leur part de la nuit
  if (lever !== null && coucher !== null) {
    const nuit = heure(lever - coucher), f = nuit * M.fajr / 60; if (fajr === null || heure(lever - fajr) > f) fajr = heure(lever - f);
    if (M.isha !== '90min') { const i = nuit * M.isha / 60; if (isha === null || heure(isha - coucher) > i) isha = heure(coucher + i); }
    sunrise ??= lever; maghrib ??= coucher;
  }
  const asr = a_(-deg(Math.atan(1 / ((ecole === 'hanafi' ? 2 : 1) + Math.tan(rad(Math.abs(lat - decl)))))), 1);
  return { fajr, sunrise, dhuhr, asr, maghrib, isha };
}
export function qibla(lat, lng) {
  const d = rad(KAABA.lng - lng), a = rad(lat), b = rad(KAABA.lat), h = Math.sin((b - a) / 2) ** 2 + Math.cos(a) * Math.cos(b) * Math.sin(d / 2) ** 2;
  return { cap: angle(deg(Math.atan2(Math.sin(d), Math.cos(a) * Math.tan(b) - Math.sin(a) * Math.cos(d)))), km: Math.round(6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))) };
}
const afficher = h => { if (h === null || Number.isNaN(h)) return '--:--'; const m = Math.round(heure(h) * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

const cleHoraires = (lat, lng, jour, { method, asr }) => `pt_${lat.toFixed(3)}_${lng.toFixed(3)}_${method}_${asr}_${jour.a}-${String(jour.m).padStart(2, '0')}-${String(jour.j).padStart(2, '0')}`;
function gardes(lat, lng, zone, jour, r) { try { const o = JSON.parse(localStorage.getItem(cleHoraires(lat, lng, jour, r))); if (o?.ts && Date.now() - o.ts < 864e5 && (!zone || o.tz === zone)) return o.times; } catch (e) {} return null; }
// AlAdhan quand le réseau répond, gardé un jour dans le navigateur ; sinon le calcul ci-dessus
async function horaires(lat, lng, zone, jour, { method, asr }) {
  const cle = cleHoraires(lat, lng, jour, { method, asr }), deja = gardes(lat, lng, zone, jour, { method, asr }); if (deja) return deja;
  if (!navigator.onLine) return null;
  try {
    const u = `https://api.aladhan.com/v1/timings/${String(jour.j).padStart(2, '0')}-${String(jour.m).padStart(2, '0')}-${jour.a}?latitude=${lat}&longitude=${lng}&method=${METHODES[method]?.api ?? 3}&school=${asr === 'hanafi' ? 1 : 0}${zone ? '&timezonestring=' + encodeURIComponent(zone) : ''}`;
    const r = await fetch(u, { signal: AbortSignal.timeout(6000) }), d = r.ok && (await r.json()).data; if (!d?.timings) return null;
    const lire = s => { const [h, m] = s.split(':').map(Number); return h + m / 60; }, t = d.timings, times = { fajr: lire(t.Fajr), sunrise: lire(t.Sunrise), dhuhr: lire(t.Dhuhr), asr: lire(t.Asr), maghrib: lire(t.Maghrib), isha: lire(t.Isha) };
    try { localStorage.setItem(cle, JSON.stringify({ ts: Date.now(), times, tz: d.meta?.timezone || zone })); } catch (e) {}
    return times;
  } catch (e) { return null; }
}

// ── VILLE ─────────────────────────────────────────
const nu = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
function villesLocales(q, L) {
  q = nu(q); if (!q) return [];
  return VILLES.filter(v => [L.villes[v.id], ...v.a].some(x => { x = nu(x); return x.includes(q) || (x.length > 2 && q.includes(x)); })).slice(0, 6).map(v => ({ n: L.villes[v.id], lat: v.lat, lng: v.lng, tz: v.tz }));
}
async function villesDuMonde(q, langue, L) {
  if (q.trim().length > 1 && navigator.onLine) try {
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.trim())}&count=8&language=${langue.split('-')[0]}&format=json`, { signal: AbortSignal.timeout(5000) }), l = r.ok && (await r.json()).results;
    if (l?.length) return l.map(x => ({ n: x.name + (x.admin1 && x.admin1 !== x.name ? ', ' + x.admin1 : '') + (x.country ? ` (${x.country_code})` : ''), lat: x.latitude, lng: x.longitude, tz: x.timezone }));
  } catch (e) {}
  return villesLocales(q, L);
}

const villesConnues = L => VILLES.map(v => ({ n: L.villes[v.id], lat: v.lat, lng: v.lng, tz: v.tz }));
const zoneDe = l => connueParPlace(l)?.tz || l.tz || null, nomDe = (l, L) => (connueParPlace(l) ? L.villes[connueParPlace(l).id] : l.name);      // la ville garde sa place et son fuseau, son nom suit la langue
const suivanteDe = (t, h) => ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].find(k => t[k] !== null && t[k] > h) || 'fajr';
// Pour l'accueil : la même prochaine prière que sur l'écran des horaires, calculée tout de suite. Sans ville choisie, rien.
// actualiser : les horaires d'AlAdhan, demandés une seule fois par jour, ville et réglages ; vrai s'ils viennent d'arriver
let demande = '';
export async function actualiser({ loc, method, asr }) {
  if (!loc) return false; const zone = zoneDe(loc), jour = horloge(zone), cle = cleHoraires(loc.lat, loc.lng, jour, { method, asr });
  if (cle === demande || !navigator.onLine || gardes(loc.lat, loc.lng, zone, jour, { method, asr })) return false; demande = cle; return !!await horaires(loc.lat, loc.lng, zone, jour, { method, asr });
}
export function prochaine({ loc, method, asr }, langue, L) {
  if (!loc) return null; const jour = horloge(zoneDe(loc)), t = gardes(loc.lat, loc.lng, zoneDe(loc), jour, { method, asr }) || calculer(loc.lat, loc.lng, jour, method, asr), cle = suivanteDe(t, jour.h);
  return { cle, heure: N.chiffres(langue, afficher(t[cle])), dans: t[cle] === null ? '' : N.dire(langue, L.priere.in, { t: N.duree(langue, Math.round(heure(t[cle] - jour.h) * 60)) }), cap: qibla(loc.lat, loc.lng).cap, ville: String(loc.name).startsWith('📍') ? L.priere.useGeo : nomDe(loc, L) };
}

// La recherche d'une ville : la même sur l'écran des horaires et depuis l'accueil
function chercher(vue, champ, liste, { langue, L, toast, choisir, vide = '' }) {
  const p = L.priere; let trouvees = [], attente = 0;
  const avis = t => { trouvees = []; liste.innerHTML = t ? `<div class="loc-loading">${esc(t)}</div>` : ''; if (!t && vide) proposer(villesConnues(L)); };
  const proposer = l => { trouvees = l; liste.innerHTML = l.map((v, i) => `<button class="loc-res" type="button" data-ville="${i}">${esc(v.n)}</button>`).join(''); };
  champ.addEventListener('input', () => {
    const q = champ.value; clearTimeout(attente); if (!q.trim()) return avis('');
    const l = villesLocales(q, L); if (l.length) proposer(l);
    attente = setTimeout(async () => { if (!l.length) avis(p.searching); const r = await villesDuMonde(q, langue, L); if (champ.value !== q || !vue.isConnected) return; r.length ? proposer(r) : avis(p.notFound); }, 400);
  });
  vue.addEventListener('click', e => {
    const v = e.target.closest('[data-ville]'); if (v) { const x = trouvees[+v.dataset.ville]; return choisir({ lat: x.lat, lng: x.lng, name: x.n, tz: x.tz || null }); }
    if (e.target.closest('.loc-btn')) return localiser();
  });
  function localiser() {
    if (!navigator.geolocation) return toast(p.geoFail);
    avis(p.locating);
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude: lat, longitude: lng } }) => { if (vue.isConnected) choisir({ lat, lng, name: `📍 ${lat.toFixed(3)}, ${lng.toFixed(3)}`, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || null }); },
      () => { avis(''); toast(p.geoFail); }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }
  if (vide) avis(''); return avis;
}
// Depuis l'accueil : choisir ou changer la ville, puis revenir aussitôt
export function choisirVille(corps, { langue, L, toast, choisir }) {
  const p = L.priere;
  corps.innerHTML = `<div class="prayer-view ville-vue"><button class="loc-btn ville-ici" type="button">📍 <span>${esc(p.useGeo)}</span></button><input type="text" class="loc-input" id="villeInput" autocomplete="off" aria-label="${esc(p.locPlaceholder)}" placeholder="${esc(p.locPlaceholder)}"><div class="loc-results" aria-live="polite"></div></div>`;
  const vue = corps.firstElementChild; chercher(vue, vue.querySelector('input'), vue.querySelector('.loc-results'), { langue, L, toast, choisir, vide: true });
}

// ── ÉCRAN ─────────────────────────────────────────
// reglages : { method, asr, loc } ; garder(cle) les enregistre
export function ouvrir(corps, { langue, L, reglages, garder, toast }) {
  arreter();
  const p = L.priere, dire = (t, v) => N.dire(langue, t, v), ch = s => N.chiffres(langue, s);
  const duree = h => N.duree(langue, Math.round(h * 60));
  corps.innerHTML = `<div class="prayer-view"><div class="loc-search"><input type="text" class="loc-input" id="locInput" autocomplete="off" aria-label="${esc(p.locPlaceholder)}" placeholder="${esc(p.locPlaceholder)}" value="${reglages.loc ? esc(nomDe(reglages.loc, L)) : ''}"><button class="loc-btn" type="button" aria-label="${esc(p.useGeo)}" title="${esc(p.useGeo)}">📍</button></div><div class="loc-results" id="locResults" aria-live="polite"></div><div id="prayerContent">${reglages.loc ? '' : `<div class="prayer-empty">🕌<br>${esc(p.noLoc)}</div><button class="qibla-activate-btn" type="button" data-choisir>${esc(p.choisir)}</button>`}</div></div>`;
  const vue = corps.firstElementChild, champ = vue.querySelector('input'), liste = vue.querySelector('.loc-results'), fond = vue.querySelector('#prayerContent');
  let tour = 0;
  const avis = chercher(vue, champ, liste, { langue, L, toast, choisir: l => { reglages.loc = l; garder('loc'); champ.value = nomDe(l, L); avis(''); montrer(); } });
  vue.addEventListener('click', e => { if (e.target.closest('[data-choisir]')) { champ.focus(); champ.scrollIntoView({ block: 'center' }); } });
  vue.addEventListener('change', e => { const k = { pMethodSel: 'method', pAsrSel: 'asr' }[e.target.id]; if (k) { reglages[k] = e.target.value; garder(k); montrer(); vue.querySelector('#' + e.target.id)?.focus({ preventScroll: true }); } });

  // Le calcul s'affiche tout de suite, puis AlAdhan le remplace si le réseau répond
  function montrer() {
    const { lat, lng } = reglages.loc, zone = zoneDe(reglages.loc), jour = horloge(zone), moi = ++tour; orienter();
    peindre(calculer(lat, lng, jour, reglages.method, reglages.asr), false);
    horaires(lat, lng, zone, jour, reglages).then(t => { if (t && moi === tour && vue.isConnected) peindre(t, true); });
  }
  // La boussole vient en premier et reste en place : ni un changement de réglage ni l'arrivée des horaires ne l'interrompent
  function orienter() {
    if (!vue.querySelector('.qibla-block')) { fond.innerHTML = '<div class="qibla-block"></div><div class="prayer-day"></div>'; fond.firstElementChild.after(vue.querySelector('.loc-search'), liste); ouverte = creerBoussole(fond.firstElementChild, { langue, L }); }      // ville connue : l'écran s'ouvre sur la boussole, la recherche passe dessous
    const { lat, lng, name } = reglages.loc, q = qibla(lat, lng); ouverte.placer({ lat, lng, cap: q.cap, km: q.km, ville: String(name).startsWith('📍') ? `${p.useGeo} (${name.slice(2).trim()})` : nomDe(reglages.loc, L) });
  }
  function peindre(t, enLigne) {
    const zone = zoneDe(reglages.loc), ici = horloge(zone), chezMoi = horloge();
    const suivante = suivanteDe(t, ici.h);
    fond.querySelector('.prayer-day').innerHTML = `<div class="next-prayer"><div class="src-badge-wrap"><span class="src-badge ${enLigne ? 'online' : 'offline'}">● ${enLigne ? 'AlAdhan' : esc(p.offline)}</span></div>
      <div class="next-label">${esc(p.next)}</div><div class="next-name">${esc(p[suivante])}</div><div class="next-time">${ch(afficher(t[suivante]))}${t[suivante] === null ? '' : ' · ' + esc(dire(p.in, { t: duree(heure(t[suivante] - ici.h)) }))}</div>
      ${ici.decalage !== chezMoi.decalage ? `<div class="next-ici">${esc(dire(p.heure, { v: ch(afficher(ici.h)) }))}</div>` : ''}</div>
      <div class="prayer-times">${['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].map(k => `<div class="ptime-row ${k === suivante ? 'active' : ''}"><span class="ptime-name">${esc(p[k])}</span><span class="ptime-val">${ch(afficher(t[k]))}</span></div>`).join('')}</div>
      <div class="prayer-settings"><label class="pset-label" for="pMethodSel">${esc(p.method)}</label><select id="pMethodSel" class="pset-select">${Object.keys(METHODES).map(k => `<option value="${k}"${k === reglages.method ? ' selected' : ''}>${esc(p.methodes[k])}</option>`).join('')}</select>
        <label class="pset-label" for="pAsrSel">${esc(p.asrLabel)}</label><select id="pAsrSel" class="pset-select">${['standard', 'hanafi'].map(k => `<option value="${k}"${k === reglages.asr ? ' selected' : ''}>${esc(p[k])}</option>`).join('')}</select></div>`;
  }
  if (reglages.loc) montrer();
}
let ouverte = null;
export function arreter() { ouverte?.arreter(); ouverte = null; }
