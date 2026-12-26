// salle.js — L'entrée de l'Espace Imam en 3D : la salle est reconstruite d'après sa perspective, puis regardée par une vraie caméra.
// Murs, plafond et sol sont des plans posés à leur vraie distance ; le minbar est un volume à deux faces, debout sur le marbre ; les lustres pendent devant.
// La caméra avance et tourne de très peu : rien n'est étiré, chaque ligne droite le reste. Mesures : VUES_ENTREE (imam.js). Images : assets/imam/ (outils/imam/salle.py).
// Une distance s'écrit D = focale × hauteur de l'œil ÷ éloignement, en pixels de la photo : pour le sol, c'est la hauteur sous l'horizon.
const SOMMET = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const PIXEL = `precision highp float;varying vec2 v;uniform sampler2D S,A;uniform vec2 R,c;uniform float f,r,B;uniform vec4 mur,niche,lustres;uniform vec3 mx,md,T;uniform vec2 tour,marche;uniform float haut;
// La salle : le plan le plus proche l'emporte, comme en vrai. Très près de l'œil, le marbre garde une distance sage : il porte le texte
float minbar(float x){return x<mx.y?mix(md.x,md.y,(x-mx.x)/(mx.y-mx.x)):mix(md.y,md.z,(x-mx.y)/(mx.z-mx.y));}
// Rend deux distances. Le marbre est un miroir : de haut en bas il a la sienne, de gauche à droite celle de ce qu'il reflète ; ses reflets restent droits
vec2 salle(vec2 p){
  float m=p.x<mur.y?mix(mur.x,mur.z,p.x/mur.y):mix(mur.z,mur.w,(p.x-mur.y)/(R.x-mur.y)),s=p.y-c.y;vec2 n=(p-niche.xy)/niche.zw;float e=dot(n,n);
  float sol=max(s,min(s/.84,marche.x+marche.y*p.x));
  float mire=mix(m,minbar(p.x),smoothstep(mx.x-10.,mx.x+60.,p.x)*step(p.x,mx.z)*smoothstep(0.,14.,sol-m));
  float D=max(max(m-7.*exp(-e*e),r*-s),sol<md.y?sol:md.y+(sol-md.y)*.12);return vec2(sol>m?mire:D,D);
}
float objet(vec2 p){
  return p.x>lustres.y?minbar(p.x):p.y<haut&&p.x<lustres.x?md.y*1.35:p.x<lustres.x?lustres.z:lustres.w;
}
// D'où vient, dans la photo, ce que la caméra voit à cet endroit
vec2 vient(vec2 q,vec2 D){return c+q*(1.-T.z*D/f)+T.xy*D;}
void main(){
  vec3 d=vec3(v*R-c,f);d.yz=mat2(cos(tour.y),sin(tour.y),-sin(tour.y),cos(tour.y))*d.yz;d.xz=mat2(cos(tour.x),sin(tour.x),-sin(tour.x),cos(tour.x))*d.xz;vec2 q=d.xy*f/d.z;
  vec2 p=c+q,o=p;for(int i=0;i<6;i++){p=vient(q,salle(p));o=vient(q,vec2(objet(o)));}
  p/=R;o/=R;vec4 k=texture2D(A,o,B)*step(0.,o.y);gl_FragColor=vec4(k.rgb+texture2D(S,1.-abs(1.-abs(p)),B).rgb*(1.-k.a),1.);
}`;

export function creerSalle([salle, objets], G) {
  const toile = document.createElement('canvas'), options = { alpha: false, antialias: false }, deux = toile.getContext('webgl2', options), gl = deux || toile.getContext('webgl', options);
  if (!gl || gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision < 23 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < Math.max(salle.naturalWidth, salle.naturalHeight)) return null;
  toile.className = 'relief'; toile.setAttribute('aria-hidden', 'true');
  const morceau = (type, texte) => { const s = gl.createShader(type); gl.shaderSource(s, texte); gl.compileShader(s); return s; }, prog = gl.createProgram();
  gl.attachShader(prog, morceau(gl.VERTEX_SHADER, SOMMET)); gl.attachShader(prog, morceau(gl.FRAGMENT_SHADER, PIXEL)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const lieu = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(lieu); gl.vertexAttribPointer(lieu, 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(prog, n), uT = u('T'), ut = u('tour'), l = salle.naturalWidth, h = salle.naturalHeight; let perdu = false;
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const fin = gl.getExtension('EXT_texture_filter_anisotropic');
  // Plusieurs tailles de chaque image : les moucharabiehs et le cristal ne scintillent pas pendant le mouvement
  [['S', salle, gl.RGB], ['A', objets, gl.RGBA]].forEach(([nom, i, format], n) => {
    gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, deux ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, format, format, gl.UNSIGNED_BYTE, i); if (deux) { gl.generateMipmap(gl.TEXTURE_2D); if (fin) gl.texParameterf(gl.TEXTURE_2D, fin.TEXTURE_MAX_ANISOTROPY_EXT, 4); } gl.uniform1i(u(nom), n);
  });
  gl.uniform2f(u('R'), l, h); gl.uniform2f(u('c'), l / 2, G.horizon); gl.uniform1f(u('f'), G.focale); gl.uniform1f(u('r'), G.plafond); gl.uniform1f(u('B'), deux ? -.5 : 0); gl.uniform1f(u('haut'), G.haut);
  gl.uniform4f(u('mur'), ...G.murs); gl.uniform4f(u('niche'), ...G.niche); gl.uniform2f(u('marche'), ...G.marche); gl.uniform4f(u('lustres'), ...G.lustres); gl.uniform3f(u('mx'), ...G.minbar.map(p => p[0])); gl.uniform3f(u('md'), ...G.minbar.map(p => p[1]));
  toile.addEventListener('webglcontextlost', e => { e.preventDefault(); perdu = true; toile.remove(); });
  return {
    toile, get perdu() { return perdu; },
    // cam : x et y, un pas de côté (en hauteurs d'œil) ; z, vers l'avant. La caméra tourne juste assez pour garder le minbar en face
    dessiner(cam, a, b) { if (perdu) return; if (toile.width !== a || toile.height !== b) { toile.width = a; toile.height = b; gl.viewport(0, 0, a, b); } const D = G.minbar[1][1] / G.focale; gl.uniform3f(uT, cam.x, cam.y, cam.z); gl.uniform2f(ut, Math.atan(cam.x * D), Math.atan(cam.y * D)); gl.drawArrays(gl.TRIANGLES, 0, 3); },
    dispose() { toile.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
}
