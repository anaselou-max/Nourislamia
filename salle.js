// salle.js — L'entrée de l'Espace Imam en relief : la salle derrière, le minbar et les lustres détachés devant.
// Quand le regard bouge, chaque plan glisse selon sa distance ; derrière un objet qui s'écarte, on voit la salle, jamais un vide ni un contour étiré.
// Photographies et cartes : assets/imam/ (outils/imam/salle.py). Sans WebGL, imam.js montre simplement la photographie.
const SOMMET = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
// S : la salle vide ; A : les objets découpés ; P et Q : leur distance (clair, c'est près). Les cartes sont douces : quelques pas suffisent
const PIXEL = `precision highp float;varying vec2 v;uniform sampler2D S,A,P,Q;uniform vec2 o,c,m;uniform float z,f;
vec2 vient(float h){return 1.-abs(1.-abs(c+(v-o*(h-f)-c)/(1.+z*(.45+h))));}
void main(){
  float h=texture2D(P,v).r,k=texture2D(Q,v).r;
  for(int i=0;i<7;i++){h=mix(h,texture2D(P,vient(h)).r,.85);k=mix(k,texture2D(Q,vient(k)).r,.85);}
  vec2 p=vient(k);vec4 q=texture2D(A,p);vec3 s=texture2D(S,vient(h)).rgb;
  // Le marbre poli : un éclat traverse le sol à l'inverse du regard, comme sur du verre
  float sol=smoothstep(m.x,m.x+.05,v.y+(.5-v.x)*m.y),e=v.x-.34+o.x*9.+(v.y-m.x)*.35;s+=sol*vec3(1.,.975,.92)*(.11*exp(-e*e*30.)+.05*exp(-(e-.42)*(e-.42)*90.));
  // Les filets d'or et le cristal prennent la lumière quand le regard bouge
  float fil=smoothstep(.12,.3,q.r-q.b)*smoothstep(.35,.7,q.r),reflet=pow(.5+.5*cos(p.x*11.+p.y*7.+o.x*170.+o.y*110.),8.);
  gl_FragColor=vec4(q.rgb*(1.+fil*reflet*.45)+s*(1.-q.a),1.);
}`;

export function creerSalle([salle, objets, loin, pres], vise, marche) {
  const toile = document.createElement('canvas'), gl = toile.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl || gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision < 23 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < Math.max(salle.naturalWidth, salle.naturalHeight)) return null;
  toile.className = 'relief'; toile.setAttribute('aria-hidden', 'true');
  const morceau = (type, texte) => { const s = gl.createShader(type); gl.shaderSource(s, texte); gl.compileShader(s); return s; }, prog = gl.createProgram();
  gl.attachShader(prog, morceau(gl.VERTEX_SHADER, SOMMET)); gl.attachShader(prog, morceau(gl.FRAGMENT_SHADER, PIXEL)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const lieu = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(lieu); gl.vertexAttribPointer(lieu, 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(prog, n), uo = u('o'), uz = u('z'); let perdu = false;
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  [['S', salle, gl.RGB], ['A', objets, gl.RGBA], ['P', loin, gl.RGB], ['Q', pres, gl.RGB]].forEach(([nom, i, format], n) => {
    gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, format, format, gl.UNSIGNED_BYTE, i); gl.uniform1i(u(nom), n);
  });
  const t = document.createElement('canvas'), x = t.getContext('2d'); t.width = t.height = 1; x.drawImage(pres, vise[0] * pres.naturalWidth, vise[1] * pres.naturalHeight, 1, 1, 0, 0, 1, 1);
  gl.uniform1f(u('f'), x.getImageData(0, 0, 1, 1).data[0] / 255); gl.uniform2f(u('c'), ...vise); gl.uniform2f(u('m'), ...marche);
  toile.addEventListener('webglcontextlost', e => { e.preventDefault(); perdu = true; toile.remove(); });
  return {
    toile, get perdu() { return perdu; },
    dessiner(cam, l, h) { if (perdu) return; if (toile.width !== l || toile.height !== h) { toile.width = l; toile.height = h; gl.viewport(0, 0, l, h); } gl.uniform2f(uo, cam.x, cam.y); gl.uniform1f(uz, cam.z); gl.drawArrays(gl.TRIANGLES, 0, 3); },
    dispose() { toile.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
}
