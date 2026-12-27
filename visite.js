// visite.js — La visite des lieux saints dans de vraies photographies à 360° (assets/rites/visite/).
// Chaque lieu est un cylindre complet autour du regard, avec la distance de chaque point (<lieu>-relief.webp) : quand on avance, ce qui est près
// s'écarte plus vite que ce qui est loin, comme en vrai. La photo n'est jamais redessinée, chaque point garde sa couleur.
// Unité : la hauteur de l'œil. Une image n'est calculée que lorsqu'il se passe quelque chose.
const SOMMET = 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}';
// inv(θ, y) : l'inverse de la distance au sol. Pour chaque pixel on suit le rayon du plus près au plus loin jusqu'à toucher la photo.
const PIXEL = `precision highp float;varying vec2 v;uniform sampler2D I,P;uniform vec2 champ,cote;uniform vec4 regard;uniform vec3 T;uniform float haut,noir,grain;
const float PI2=6.2831853;
float inv(vec2 u){float x=texture2D(P,u).r;return x*x*.98+.004;}
vec2 lieu(vec3 p){return vec2(atan(p.x,p.z)/PI2+.5,(haut-p.y/length(p.xz))/cote.y);}
vec2 borne(vec2 u){return vec2(u.x,clamp(u.y,.001,.999));}
void main(){
  vec3 d=vec3(v*champ,1.);d.yz=mat2(regard.w,-regard.z,regard.z,regard.w)*d.yz;d.xz=mat2(regard.y,-regard.x,regard.x,regard.y)*d.xz;d/=length(d.xz);
  vec2 u=lieu(d);
  if(dot(T,T)>1e-7){
    float a=.984,b=.984;bool pris=false;
    for(int i=0;i<40;i++){vec3 p=T+d/a;if(inv(borne(lieu(p)))*length(p.xz)>=1.){pris=true;break;}b=a;a*=.872;}
    if(pris&&a<b){for(int i=0;i<7;i++){float m=.5*(a+b);vec3 p=T+d/m;if(inv(borne(lieu(p)))*length(p.xz)>=1.)a=m;else b=m;}}
    u=lieu(T+d/a);
  }
  vec3 q=texture2D(I,borne(u)).rgb;
  float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
  float ombre=1.-dot(v,v)*.13;
  gl_FragColor=vec4((q*ombre+g*grain)*(1.-noir),1.);
}`;

const PI2 = Math.PI * 2, borne = (x, a, b) => Math.min(b, Math.max(a, x)), sortie = t => 1 - (1 - t) ** 3, doux = t => t * t * (3 - 2 * t), COTE = PI2 / 4;
const proche = (a, b) => { let d = (b - a) % PI2; if (d > Math.PI) d -= PI2; if (d < -Math.PI) d += PI2; return a + d; };
// lieux : { cle: { image, regard: [lacet, hauteur], pas: [recul, avance], haut (ce que la photo montre au-dessus de l'œil), suite, noms: { cle: [lacet, hauteur, inverse de la distance] } } }
export function creerVisite(toile, lieux, { base, calme = false, surImage = () => {}, surArrivee = () => {} }) {
  const gl = toile.getContext('webgl', { alpha: false, antialias: false }); if (!gl || gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision < 23) throw new Error('sans WebGL');
  const morceau = (type, texte) => { const s = gl.createShader(type); gl.shaderSource(s, texte); gl.compileShader(s); return s; }, prog = gl.createProgram();
  gl.attachShader(prog, morceau(gl.VERTEX_SHADER, SOMMET)); gl.attachShader(prog, morceau(gl.FRAGMENT_SHADER, PIXEL)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const ou = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(ou); gl.vertexAttribPointer(ou, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['I', 'P', 'champ', 'cote', 'regard', 'T', 'haut', 'noir', 'grain'].map(n => [n, gl.getUniformLocation(prog, n)])), max = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  for (const n of [0, 1]) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x); }
  gl.uniform1i(u.I, 0); gl.uniform1i(u.P, 1); gl.uniform2f(u.cote, PI2, COTE); gl.uniform1f(u.grain, .012); gl.uniform1f(u.noir, 0);
  const poser = (n, i) => { let s = i; if (i.naturalWidth > max) { s = document.createElement('canvas'); s.width = max; s.height = Math.round(max / 4); s.getContext('2d').drawImage(i, 0, 0, s.width, s.height); } gl.activeTexture(gl.TEXTURE0 + n); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s); };
  // Trois fichiers par lieu : un aperçu de quelques ko, la distance de chaque point, puis la photo nette qui prend sa place sans saut
  const image = nom => new Promise((ok, non) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i)); i.onerror = () => non(new Error('image absente : ' + nom)); i.src = new URL(`assets/rites/visite/${nom}.webp`, base).href; });
  const gardes = new Map(), prendre = nom => { if (!gardes.has(nom)) { const p = image(nom); p.catch(() => gardes.delete(nom)); gardes.set(nom, p); } return gardes.get(nom); };

  let ici = null, photo = '', HAUT = .95, lacet = 0, pente = 0, cx = .5, cy = .5, pres = 0, L = 1, H = 1, raf = 0, avant = 0, mort = false, demande = 0; const T = [0, 0, 0], anims = new Set(), elan = [0, 0];
  // Avancer, c'est un vrai pas (ce qui est près s'écarte) et un regard qui se resserre un peu : au loin, un pas seul ne se verrait pas
  const serre = () => 1 - .3 * pres;
  const limites = () => { const e = Math.atan(cy * serre()); return [-Math.atan(COTE - HAUT) + e * .985, Math.atan(HAUT) - e * .985]; };
  const viser = (l, p) => { const [a, b] = limites(); lacet = l; pente = a < b ? borne(p, a, b) : (a + b) / 2; };
  function dessiner() {
    gl.viewport(0, 0, toile.width, toile.height); gl.uniform2f(u.champ, cx * serre(), cy * serre()); gl.uniform4f(u.regard, Math.sin(lacet), Math.cos(lacet), Math.sin(pente), Math.cos(pente)); gl.uniform3f(u.T, ...T); gl.drawArrays(gl.TRIANGLES, 0, 3); surImage();
  }
  function boucle(t) {
    raf = 0; if (mort) return; const dt = avant ? Math.min(50, t - avant) : 16; avant = t; for (const a of [...anims]) if (a(dt)) anims.delete(a);
    if (Math.abs(elan[0]) + Math.abs(elan[1]) > 1e-5) { viser(lacet + elan[0] * dt, pente + elan[1] * dt); const k = Math.exp(-dt / 260); elan[0] *= k; elan[1] *= k; } else elan[0] = elan[1] = 0;
    dessiner(); if (anims.size || elan[0] || elan[1]) raf = requestAnimationFrame(boucle); else avant = 0;
  }
  const reveiller = () => { if (!raf && !mort) raf = requestAnimationFrame(boucle); };
  const animer = (duree, f, fin) => { let t = 0; const a = dt => { t = Math.min(1, t + dt / duree); f(t); if (t === 1) fin?.(); return t === 1; }; anims.add(a); reveiller(); return a; };
  let marche = null; const aller3 = (x, z, p, duree, fin) => { if (marche) anims.delete(marche); const a = [...T], p0 = pres; if (calme) { T[0] = x; T[2] = z; pres = p; viser(lacet, pente); reveiller(); fin?.(); return; } marche = animer(duree, t => { const k = doux(t); T[0] = a[0] + (x - a[0]) * k; T[2] = a[2] + (z - a[2]) * k; pres = p0 + (p - p0) * k; viser(lacet, pente); T[1] = Math.sin(t * PI2 * 1.5) * .006 * Math.sin(Math.PI * t); }, () => { marche = null; T[1] = 0; fin?.(); }); };
  toile.addEventListener('webglcontextlost', e => { e.preventDefault(); mort = true; });
  // Entre deux lieux, l'image quittée s'efface en grandissant, comme si l'on continuait d'avancer ; à l'arrivée, on fait un pas dans la nouvelle photo
  function fondre() {
    if (calme || !ici || !toile.parentNode) return; dessiner(); const c = document.createElement('canvas'), k = Math.min(1, 900 / Math.max(toile.width, toile.height)); c.width = toile.width * k; c.height = toile.height * k; c.getContext('2d').drawImage(toile, 0, 0, c.width, c.height);
    c.className = 'hj-3avant'; c.setAttribute('aria-hidden', 'true'); toile.after(c); return () => { requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('part'))); setTimeout(() => c.remove(), 1300); };
  }
  async function aller(k, { regard, direct = false, entree = 1 } = {}) {
    const l = lieux[k], n = ++demande, [y, p] = regard || l.regard; elan[0] = elan[1] = 0;
    if (l.image === photo && ici) { ici = k; const a = lacet, b = proche(lacet, y), c = pente, a0 = [...T], p0 = pres; const f = t => { const e = doux(t); pres = p0 * (1 - e); viser(a + (b - a) * e, c + (p - c) * e); T[0] = a0[0] * (1 - e); T[2] = a0[2] * (1 - e); }; if (direct || calme) { f(1); reveiller(); surArrivee(k); } else animer(900 + 500 * Math.abs(b - a), f, () => surArrivee(k)); return true; }
    const nette = prendre(l.image), [apercu, relief] = await Promise.all([prendre(l.image + '-leger'), prendre(l.image + '-relief')]); let i = apercu; await Promise.race([nette.then(x => { i = x; }, () => {}), new Promise(ok => setTimeout(ok, 700))]); if (mort || n !== demande) return false;
    const part = fondre(); pres = 0; anims.clear(); marche = null; ici = k; photo = l.image; HAUT = l.haut || .95; gl.uniform1f(u.haut, HAUT); poser(0, i); poser(1, relief); viser(y, p); const recul = l.pas[0] * .9 * entree; T[0] = -Math.sin(y) * recul; T[2] = -Math.cos(y) * recul; if (calme) T[0] = T[2] = 0; dessiner(); part?.();
    if (i === apercu) nette.then(x => { if (!mort && photo === l.image) { poser(0, x); reveiller(); } }, () => {});
    gardes.forEach((_, nom) => { if (!nom.startsWith(l.image)) gardes.delete(nom); }); for (const s of l.suite || []) { const f = lieux[s].image; if (f !== photo && !navigator.connection?.saveData) { prendre(f + '-leger').catch(() => {}); prendre(f + '-relief').catch(() => {}); } }
    if (calme) { reveiller(); surArrivee(k); } else { const x = T[0], z = T[2]; marche = animer(2400, t => { const e = 1 - sortie(t); T[0] = x * e; T[2] = z * e; }, () => { marche = null; surArrivee(k); }); } return true;
  }
  return {
    get lieu() { return ici; }, aller,
    taille(l, h, dpr = devicePixelRatio || 1) { L = l; H = h; const k = Math.min(dpr, l * h > 9e5 ? 1.25 : 2); toile.width = Math.round(l * k); toile.height = Math.round(h * k); const r = l / h; cy = Math.min(.72, .95 / r); cx = cy * r; if (cx < .4) { const m = Math.min(.4, .68 * r); cx = m; cy = m / r; } if (ici) { viser(lacet, pente); dessiner(); } },
    tourner(dx, dy) { elan[0] = elan[1] = 0; viser(lacet - dx * 2 * cx * serre(), pente + dy * 2 * cx * serre()); reveiller(); }, lancer(vx, vy) { if (calme) return; elan[0] = borne(-vx * 2 * cx, -.003, .003); elan[1] = borne(vy * 2 * cx, -.001, .001); reveiller(); },
    // Un pas dans la direction du regard. Rend faux quand on arrive au bord de ce que la photo permet de voir
    pas(m) {
      if (!ici || marche) return true; const [r, a] = lieux[ici].pas, p = borne(pres + m / 3, 0, 1); if (p === pres && (m > 0 || Math.hypot(T[0], T[2]) >= r - .02)) return false;
      const d = p > 0 || m > 0 ? p * a : -r; aller3(Math.sin(lacet) * d, Math.cos(lacet) * d, p, 1100); return true;
    },
    // Le lieu nommé vers lequel on regarde, s'il y en a un
    devant() { let m = .75, r = null; for (const [k, n] of Object.entries(lieux[ici]?.noms || {})) { const e = Math.abs(proche(lacet, n[0]) - lacet); if (k !== ici && e < m) { m = e; r = k; } } return r; },
    // Où se trouve un lieu à l'écran ; rien s'il est derrière
    placer(k) { const n = lieux[ici]?.noms?.[k]; if (!n) return null; const r = 1 / n[2], x = Math.sin(n[0]) * r - T[0], y = n[1] * r - T[1], z = Math.cos(n[0]) * r - T[2], a = x * Math.cos(lacet) - z * Math.sin(lacet), b = x * Math.sin(lacet) + z * Math.cos(lacet), c = b * Math.cos(pente) + y * Math.sin(pente), d = -b * Math.sin(pente) + y * Math.cos(pente); if (c <= .05) return null; const e = a / c / cx / serre(), f = d / c / cy / serre(); return Math.abs(e) > 1.05 || Math.abs(f) > 1.05 ? null : [(e + 1) / 2 * L, (1 - f) / 2 * H]; },
    arreter() { anims.clear(); marche = null; elan[0] = elan[1] = 0; demande++; },
    dispose() { mort = true; cancelAnimationFrame(raf); gardes.clear(); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
}
