// relief.js — Donne du relief aux photographies des guides Hajj et Omra.
// Chaque photo a sa carte de profondeur (assets/rites/relief/) : clair, c'est près ; sombre, c'est loin. La photo n'est jamais redessinée :
// chaque point garde sa couleur et glisse selon sa distance, les inscriptions restent donc celles de la photo.
// Sans WebGL ou sans carte, hajj.js montre simplement la photo.

const SOMMET = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
// z : le regard avance, tout grandit un peu et ce qui est près davantage, le bord de la photo reste hors du cadre.
// Pour chaque pixel on part du plus près et on recule jusqu'à toucher la photo : ce qui est devant cache bien ce qui est derrière
const PIXEL = `precision highp float;varying vec2 v;uniform sampler2D I,P;uniform vec2 o,c;uniform float z,f,or;
float prof(vec2 p){return texture2D(P,p).r;}
vec2 vient(float h){return 1.-abs(1.-abs(c+(v-o*(h-f)-c)/(1.+z*(.45+h))));}
void main(){
  float h=1.,b=1.;
  for(int i=0;i<44;i++){if(prof(vient(h))>=h)break;b=h;h-=1./43.;}
  h=max(h,0.);float a=h;
  for(int i=0;i<6;i++){float m=(a+b)*.5;if(prof(vient(m))>=m)a=m;else b=m;}
  vec2 p=vient(a);
  // L'objet proche s'est écarté et découvre un vide : on y prolonge le décor voisin, en miroir, sans étirer la silhouette
  vec2 s=vient(1.)-vient(0.);float n=length(s);
  if(n>.0008){vec2 e=vient(b)+s/n*.0075;float g=prof(e);if(a-g>.09&&prof(p-s/n*.004)-a>.05)p=2.*e-vient(g);}
  vec3 q=texture2D(I,p).rgb;
  float fil=smoothstep(.16,.34,q.r-q.b)*smoothstep(.3,.6,q.r)*or;
  float reflet=pow(.5+.5*cos(p.x*9.+p.y*5.+o.x*150.+o.y*90.),10.);
  gl_FragColor=vec4(q+q*fil*reflet*.42,1.);
}`;

export function creerRelief() {
  const toile = document.createElement('canvas'), gl = toile.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl || gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision < 23) return null;
  toile.className = 'relief'; toile.setAttribute('aria-hidden', 'true');
  const morceau = (type, texte) => { const s = gl.createShader(type); gl.shaderSource(s, texte); gl.compileShader(s); return s; }, prog = gl.createProgram();
  gl.attachShader(prog, morceau(gl.VERTEX_SHADER, SOMMET)); gl.attachShader(prog, morceau(gl.FRAGMENT_SHADER, PIXEL)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const lieu = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(lieu); gl.vertexAttribPointer(lieu, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['I', 'P', 'o', 'c', 'z', 'f', 'or'].map(n => [n, gl.getUniformLocation(prog, n)]));
  const texture = n => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t; };
  texture(0); texture(1); gl.uniform1i(u.I, 0); gl.uniform1i(u.P, 1);
  let carte = null, L = 0, H = 0, foyer = .5, centre = [.5, .5], perdu = false;
  toile.addEventListener('webglcontextlost', e => { e.preventDefault(); perdu = true; toile.remove(); });
  const o = {
    toile, get perdu() { return perdu; },
    // La photo et sa carte ; vise : ce qui reste immobile quand le regard bouge
    charger(photo, profondeur, vise, dore) {
      for (const [n, i] of [[0, photo], [1, profondeur]]) { gl.activeTexture(gl.TEXTURE0 + n); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); }
      const t = document.createElement('canvas'), c = t.getContext('2d', { willReadFrequently: true }); L = t.width = 300; H = t.height = Math.round(300 * photo.naturalHeight / photo.naturalWidth); c.drawImage(profondeur, 0, 0, L, H);
      const d = c.getImageData(0, 0, L, H).data; carte = new Uint8Array(L * H); for (let i = 0; i < carte.length; i++) carte[i] = d[i * 4];
      centre = vise; foyer = o.profondeur(...vise); gl.uniform1f(u.f, foyer); gl.uniform2f(u.c, ...centre); gl.uniform1f(u.or, dore ? 1 : 0);
    },
    profondeur: (x, y) => carte[Math.min(H - 1, Math.max(0, Math.round(y * H))) * L + Math.min(L - 1, Math.max(0, Math.round(x * L)))] / 255,
    // Où se retrouve un point de la photo quand le regard s'est déplacé de (x, y) et avancé de z
    vers(px, py, cam, prof = o.profondeur(px, py)) { const k = prof - foyer, e = 1 + cam.z * (.45 + prof); return [centre[0] + (px - centre[0]) * e + cam.x * k, centre[1] + (py - centre[1]) * e + cam.y * k]; },
    dessiner(cam, l, h) {
      if (perdu) return; if (toile.width !== l || toile.height !== h) { toile.width = l; toile.height = h; gl.viewport(0, 0, l, h); }
      gl.uniform2f(u.o, cam.x, cam.y); gl.uniform1f(u.z, cam.z); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() { toile.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
  return o;
}
