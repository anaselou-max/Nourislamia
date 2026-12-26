// coran-voix.js — Écoute du Coran, verset par verset : la récitation, la traduction publiée, ou l'une puis l'autre.
// Un seul lecteur audio. Seule la vraie fin d'une piste fait passer à la suivante. Chaque départ prend un numéro (tour) :
// tout ce qui arrive d'un départ plus ancien (son, erreur, attente) est ignoré.
// Les pistes viennent de assets/coran/voix.json, écrit par outils/coran/voix.mjs ; rien n'est enregistré sur l'appareil.

export const MODES = ['bi', 'ar', 'tr'], VITESSES = [.75, 1, 1.25, 1.5], RESPIRATION = 800, PATIENCE = 20000;
const trois = n => String(n).padStart(3, '0'), DERNIER = 6235;

// Adresse d'une piste, ou null si aucune piste contrôlée n'existe. v : { s, a } ; e : l'édition affichée (index.traductions[l])
export function piste(voix, genre, v, l, e) {
  const p = genre === 'tr' ? voix.traductions[l] : voix.recitation, n = trois(v.s) + trois(v.a);
  if (!p || (genre === 'tr' && (!e || p.cle !== e.cle || p.version !== e.version))) return null;      // le texte a changé depuis le contrôle : l'audio attend d'être revérifié
  return p.absents?.includes(n) ? null : p.adresse.replace('{n}', n);
}

const existePas = url => fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(8000) }).then(r => r.status === 404 || r.redirected);

// verset(r) : { s, a } ; adresse(genre, r) : l'adresse ou null
// sur(etat) est appelé à chaque changement : { r, genre, etat, mode, … }
// etat : charge, joue, pause, respire (entre deux pistes), attente (« Pause après chaque verset »), absent, panne, fin
export function creerLecture({ audio, verset, adresse, sur = () => {}, introuvable = existePas, mode = 'bi', pause = false, vitesse = 1 }) {
  const E = { r: -1, genre: 'ar', etat: 'repos', mode, pause, vitesse, basmala: false }; let tour = 0, minuteur = 0, veille = 0;
  const dire = etat => { E.etat = etat; sur({ ...E }); };
  const couper = () => { tour++; clearTimeout(minuteur); clearTimeout(veille); if (!audio.paused) audio.pause(); };
  const pistes = () => (E.mode === 'bi' ? ['ar', 'tr'] : [E.mode]);

  function jouer(r, genre, basmala = false) {
    couper(); const moi = tour; Object.assign(E, { r, genre, basmala, reprise: null });
    const url = basmala ? adresse('ba', r) : adresse(genre, r);
    if (!url) return dire('absent');
    const rate = e => { if (moi !== tour) return; clearTimeout(veille); couper(); dire(e); };
    audio.onplaying = () => { if (moi !== tour) return; clearTimeout(veille); dire('joue'); };
    audio.onwaiting = () => { if (moi === tour && E.etat === 'joue') { guetter(moi); dire('charge'); } };
    audio.onpause = () => { if (moi === tour && !audio.ended && (E.etat === 'joue' || E.etat === 'charge')) { clearTimeout(veille); dire('pause'); } };      // appel, casque débranché, autre application
    audio.onended = () => { if (moi === tour) finPiste(); };
    // Un fichier introuvable et un réseau coupé donnent la même erreur au lecteur : on redemande au serveur avant de dire « indisponible »
    audio.onerror = () => { if (moi !== tour) return; clearTimeout(veille); introuvable(url).then(oui => rate(oui ? 'absent' : 'panne'), () => rate('panne')); };
    dire('charge'); guetter(moi); audio.src = url; audio.defaultPlaybackRate = audio.playbackRate = E.vitesse; lancer(moi);
  }
  const guetter = moi => { clearTimeout(veille); veille = setTimeout(() => { if (moi === tour) { couper(); dire('panne'); } }, PATIENCE); };
  function lancer(moi) {
    const p = audio.play(); p?.catch?.(e => { if (moi !== tour || e.name === 'AbortError') return; if (e.name === 'NotAllowedError') { clearTimeout(veille); dire('pause'); } });      // les autres échecs passent par onerror
  }
  function ensuite(faire) { couper(); const moi = tour; dire('respire'); minuteur = setTimeout(() => { if (moi === tour) faire(); }, RESPIRATION); }
  function finPiste() {
    if (E.basmala) return ensuite(() => jouer(E.r, pistes()[0]));
    const l = pistes(), suite = l[l.indexOf(E.genre) + 1];
    if (suite) return ensuite(() => jouer(E.r, suite));
    if (E.r >= DERNIER) { couper(); return dire('fin'); }
    if (E.pause) { couper(); return dire('attente'); }
    ensuite(() => avancer(1));
  }
  // La basmala d'une nouvelle sourate s'entend quand la lecture y arrive d'elle-même, comme elle est écrite sur la page ; 1:1 la contient, 9 n'en a pas
  function avancer(d) {
    const r = E.r + d; if (r < 0 || r > DERNIER) return; const v = verset(r), g = pistes()[0];
    jouer(r, g, d > 0 && g === 'ar' && v.a === 1 && v.s !== 1 && v.s !== 9);
  }
  return {
    get etat() { return { ...E }; },
    ecouter: r => jouer(r, pistes()[0]),
    annoncer(r) { couper(); Object.assign(E, { r, genre: 'tr', basmala: false, reprise: null }); dire('absent'); },      // cette édition n'a aucun enregistrement : on le dit, sans rien jouer d'autre
    reecouter: () => E.r >= 0 && jouer(E.r, pistes()[0]),
    reessayer: () => E.r >= 0 && jouer(E.r, E.genre, E.basmala),
    precedent: () => avancer(-1), suivant: () => avancer(1),
    basculer() {
      if (E.r < 0) return;
      if (E.etat === 'respire') { couper(); const l = pistes(), s = E.basmala ? l[0] : l[l.indexOf(E.genre) + 1]; E.reprise = s || 'verset'; return dire('pause'); }
      if (E.etat === 'joue' || E.etat === 'charge') { clearTimeout(veille); dire('pause'); return audio.pause(); }
      if (E.etat === 'attente') return avancer(1);
      if (E.etat === 'pause') {
        if (E.reprise) return E.reprise === 'verset' ? avancer(1) : jouer(E.r, E.reprise);
        dire('charge'); guetter(tour); return lancer(tour);
      }
      jouer(E.r, E.etat === 'fin' ? pistes()[0] : E.genre, E.basmala);
    },
    // Un nouveau mode garde la piste en cours si elle en fait partie ; sinon il reprend le même verset
    choisirMode(m) {
      E.mode = m; const vit = ['joue', 'charge', 'respire'].includes(E.etat);
      if (E.r < 0 || E.etat === 'repos') return dire(E.etat);
      if (pistes().includes(E.genre)) return E.etat === 'absent' ? jouer(E.r, E.genre) : dire(E.etat);
      if (vit || E.etat === 'absent') return jouer(E.r, pistes()[0]);
      couper(); E.genre = E.reprise = pistes()[0]; dire('pause');
    },
    // Nouvelle langue : la récitation en cours reste juste ; une traduction, même en chargement, s'arrête et reprend dans la nouvelle édition
    changerEdition() {
      if (E.r < 0 || E.genre !== 'tr') return sur({ ...E });
      if (['joue', 'charge', 'respire', 'absent', 'panne'].includes(E.etat)) return jouer(E.r, 'tr');
      couper(); if (E.etat === 'pause' && E.reprise !== 'verset') E.reprise = 'tr'; dire(E.etat === 'attente' ? 'attente' : 'pause');
    },
    set pause(v) { E.pause = v; sur({ ...E }); }, set vitesse(v) { E.vitesse = v; audio.defaultPlaybackRate = audio.playbackRate = v; sur({ ...E }); },
    arreter() { couper(); audio.removeAttribute?.('src'); audio.load?.(); Object.assign(E, { r: -1, reprise: null, basmala: false }); dire('repos'); }
  };
}

// ── MOTS SUIVIS ── les minutages d'Al-Husary, publiés mot par mot par Quran Foundation, demandés au moment de l'écoute et jamais recopiés.
// Contrôle du 26/12/2026 : pour 6 230 versets sur 6 236, le compte des mots est celui de notre mushaf. Sinon, aucun mot n'est montré : le verset entier reste éclairé.
const temps = new Map();
export function minutage({ s, a }, demander = fetch) {
  const cle = `${s}:${a}`; if (temps.has(cle)) return temps.get(cle);
  const p = demander(`https://api.quran.com/api/v4/recitations/6/by_ayah/${cle}?fields=segments`, { signal: AbortSignal.timeout?.(15000) }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(j => { const x = j.audio_files?.[0]; return x?.verse_key === cle && Array.isArray(x.segments) ? x.segments : null; }).catch(() => { temps.delete(cle); return null; });
  temps.set(cle, p); if (temps.size > 60) temps.delete(temps.keys().next().value); return p;
}
// Le mot entendu à cet instant (1 pour le premier), 0 avant le premier mot ou si le compte ne correspond pas. segments : [rang, mot, début, fin], en millisecondes
export function motEntendu(segments, ms, combien) {
  if (!segments?.length || !segments.every(x => Array.isArray(x) && x.length === 4 && x.every(Number.isFinite)) || Math.max(...segments.map(x => x[1])) !== combien) return 0;
  let m = 0, t = -1; for (const [, i, debut] of segments) if (debut <= ms && debut >= t) { t = debut; m = i; } return m;
}
// montrer(r, i) : le i-ième mot du verset r est entendu ; 0 : plus aucun mot en particulier
export function creerSuiveur({ audio, verset, combien, montrer, chercher = minutage }) {
  let battement = 0, r = -1, vu = 0, segments = null, n = 0;
  const oublier = () => { clearInterval(battement); battement = 0; const de = r, avait = vu; r = -1; vu = 0; segments = null; if (avait) montrer(de, 0); };
  const battre = () => { n ||= combien(r); const i = motEntendu(segments, audio.currentTime * 1000, n); if (i !== vu && i) { vu = i; montrer(r, i); } };
  return {
    sur(e) {
      const recite = e.r >= 0 && e.genre === 'ar' && !e.basmala, reste = recite && e.r === r && (e.etat === 'pause' || e.etat === 'charge');
      if (reste) { clearInterval(battement); battement = 0; return; }
      if (!recite || e.etat !== 'joue') return oublier();
      if (e.r !== r) { oublier(); r = e.r; n = combien(r); const moi = r; chercher(verset(r)).then(x => { if (moi === r) segments = x; }); if (r < DERNIER) chercher(verset(r + 1)); }
      if (!battement) battement = setInterval(battre, 60);
    },
    arreter: oublier
  };
}
