// Foil card, theme button. No libraries.
const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)');

// ---- Sun and moon ----
const lamp = document.querySelector('.lampswitch');
const label = () => lamp.setAttribute('aria-label', root.dataset.theme === 'light' ? 'Switch to dark' : 'Switch to light');
lamp.hidden = false;
label();
lamp.addEventListener('click', () => {
  const light = root.dataset.theme !== 'light';
  if (light) root.dataset.theme = 'light'; else delete root.dataset.theme;
  try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch {}
  label();
  foil?.wake();
});

// ---- Foil ----
// Tonight's card. Engraved in the foil is a hand of seven, one card a day, with tonight's pulled up. Every card's grooves face their
// own way, so the light walks through the week as the card tilts. Colour is real grating maths: (light + eye) . groove normal * pitch.
const TODAY = 5; // Monday is 0. The live site takes this from the shop's clock.
const VERT = '#version 300 es\nin vec2 a;out vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0,1);}';
const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D logo, days;
uniform vec2 tilt;   // radians: x = top away from you, y = right side away from you
uniform vec4 at;     // logo box on the card: left, top, width, height (0..1, y down)
uniform vec3 light;  // colour of the case light
uniform float day, today;

float hash(float n){ return fract(sin(n*127.1)*43758.5453); }
float hash2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec3 bump(vec3 x, vec3 y){ return clamp(1.-x*x-y,0.,1.); }
// Visible spectrum, 400 to 700 nm (Zucconi's six-bump fit)
vec3 spectrum(float nm){
  float x = clamp((nm-400.)/300.,0.,1.);
  vec3 c = bump(vec3(3.54585104,2.93225262,2.41593945)*(x-vec3(.69549072,.49228336,.27699880)),vec3(.02312639,.15225084,.52607955))
         + bump(vec3(3.90307140,3.21182957,3.96587128)*(x-vec3(.11748627,.86755042,.66077860)),vec3(.84897130,.88445281,.73949448));
  return c*smoothstep(420.,475.,nm)*(1.-smoothstep(655.,700.,nm));
}
float box(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
mat2 turn(float a){ float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }

vec3 T,B,N,P,V;
// Light sent to your eye by foil cut in direction g. x..z = colour, w = the lamp itself mirrored in the cut
vec4 cutfoil(vec2 g, float slope){
  vec2 t=vec2(-g.y,g.x); vec4 sum=vec4(0.);
  for(int i=0;i<13;i++){                              // the light is a tube the width of the case
    vec3 L=normalize(vec3((float(i)-6.)*.26,1.5,2.05)-P), H=L+V;
    vec2 h=vec2(dot(H,T),dot(H,B));
    float across=dot(h,g)+slope, along=dot(h,t), a=exp(-along*along*17.), nm=1540.*abs(across);
    sum.rgb+=a*(spectrum(nm)+.9*spectrum(nm*.5)+.3*spectrum(nm*.3333));
    sum.a+=exp(-across*across*150.-along*along*6.);
  }
  sum/=13.;
  sum.rgb=max(mix(vec3(dot(sum.rgb,vec3(.3,.5,.2))),sum.rgb,1.75),0.);
  return sum;
}
void main(){
  vec2 q = vec2(uv.x,1.-uv.y);                       // y down, like the page
  vec2 p = vec2(uv.x-.5,(uv.y-.5)*1.4);              // card is 1 wide, 1.4 tall
  float cx=cos(tilt.x),sx=sin(tilt.x),cy=cos(tilt.y),sy=sin(tilt.y);
  T=vec3(cy,0.,-sy); B=vec3(-sy*sx,cx,-cy*sx); N=cross(T,B); P=T*p.x+B*p.y; V=normalize(vec3(0.,.15,3.4)-P);
  float px=fwidth(p.x);

  // Loose flecks, each leaning its own way: one lights up only when it faces the lamp
  vec2 gp=p*62., cell=floor(gp), f2=fract(gp)-.5;
  float k=hash2(cell), k2=hash2(cell+31.), k3=hash2(cell+57.);
  vec3 H0=normalize(vec3(0.,1.5,2.05)-P)+V;
  vec2 s=vec2(dot(H0,T),dot(H0,B))/max(dot(H0,N),.2)+(vec2(k,k3)-.5)*1.5;
  float glint=exp(-dot(s,s)*26.)*smoothstep(.15,.03,length(f2-(vec2(k3,k)-.5)*.6))*step(.6,k2);

  vec3 base=mix(vec3(.010,.011,.013),vec3(.030,.036,.040),day);
  vec2 pivot=vec2(0.,-.60);
  // Behind the hand: long rays from the wrist, under dark ink
  vec2 b0=(p-vec2(0.,.045))*1.36-pivot; float th=atan(b0.x,b0.y);
  vec4 rays=cutfoil(normalize(b0),sin(th*90.)*.10);
  vec3 foil=base*.6+light*(rays.rgb*vec3(.16,.34,.46)+rays.a*vec3(.10,.14,.17))*(.35+.65*smoothstep(-.2,.9,cos(th*45.)))+light*glint*.9;
  for(int i=0;i<7;i++){                               // the hand, left to right, each card over the last
    float n=float(i), a=(n-3.)*.195, up=n==today?.075:0.;
    vec2 l=turn(a)*((p-vec2(0.,.045))*1.36-pivot)-vec2(0.,.665+up);         // l: this card's own space
    vec2 half2=vec2(.170,.238);
    float sd=box(l,half2,.016);
    foil*=mix(.18,1.,smoothstep(0.,.05,sd));          // shadow it drops on the card beneath
    if(sd>px) continue;
    vec2 ax=turn(-a)*vec2(0.,1.);                     // the card's long side, on the big card
    vec2 mark=texture(days,vec2((n+(l.x+.158)/.080)/7.,(.226-l.y)/.080)).ra;   // r = letter, a = letter and its dark outline
    if(l.x<-.158||l.x>-.078||l.y>.226||l.y<.146) mark=vec2(0.);
    // Grooves are arcs about the foot of the card. The rim is cut crosswise, so it flares when the rest goes dark.
    vec2 c=l+vec2(0.,.62); float r=length(c)*56., fr=fract(r), w=fwidth(r);
    vec2 gl2=normalize(c), g=turn(-a)*gl2;
    float rim=smoothstep(-.0215,-.0215+px,sd)*(1.-smoothstep(-.0105-px,-.0105,sd));
    vec4 A=cutfoil(g,(fr-.5)*.17*(1.-smoothstep(.25,.6,w)));
    vec4 C2=cutfoil(normalize(turn(-a+1.1)*vec2(0.,1.)),.0);
    float line=mix(1.,smoothstep(0.,w*1.2+.04,fr)*smoothstep(0.,w*1.2+.04,1.-fr),.8);
    vec3 face=light*(A.rgb*3.5+A.a*.7)*line+base*1.6;
    vec3 alt=light*(C2.rgb*3.+C2.a*.7+.26)+base*2.;
    vec3 card=mix(face,alt,rim);
    card=mix(mix(card,vec3(.006),mark.y),light*.62,mark.x);   // day letter, printed solid
    float edge2=smoothstep(-.0105,-.0105+px,sd);      // printed black edge
    card=mix(card,vec3(.004),edge2);
    foil=mix(card,foil,smoothstep(-px,px,sd));
  }

  // Ink over the foil: a white border like the first card sets had, and a black text panel
  float frame=1.-smoothstep(-px,px,box(p,vec2(.5,.7)-.040,.014));
  float panel=smoothstep(.560,.640,q.y);
  vec3 ink=vec3(.0022,.0020,.0019);
  vec3 col=mix(foil,ink,panel);
  vec2 lq=(q-at.xy)/at.zw, out1=max(abs(lq-.5)-.5,0.);
  col*=1.-.85*textureLod(logo,lq,4.5).a*exp(-dot(out1,out1)*900.);   // soft shadow round the printed logo
  if(lq.x>0.&&lq.x<1.&&lq.y>0.&&lq.y<1.){
    vec4 m=texture(logo,lq);
    vec3 paint=pow(m.rgb/max(m.a,.01),vec3(2.2));
    paint*=mix(vec3(1.),light,.35)*(.94+.5*cutfoil(vec2(0.,1.),0.).a);
    col=mix(col,paint,m.a);
  }
  vec3 stock=mix(light*vec3(.62,.60,.56),vec3(.92),day*.6)*(.55+.55*clamp(dot(normalize(vec3(0.,1.5,2.05)-P),N),0.,1.));
  col=mix(stock,col,frame);
  vec2 cc=vec2(dot(H0,T)*.35,dot(H0,B)); col+=light*exp(-dot(cc,cc)*420.)*.10;   // the tube, mirrored in the clear coat
  col=1.-exp(-col*1.55);
  o=vec4(pow(col,vec3(1./2.2))+(hash2(gl_FragCoord.xy)-.5)/200.,1.);
}`;

function startFoil(card) {
  const canvas = card.querySelector('canvas'), mirror = document.querySelector('.foil-mirror');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  const art = card.querySelector('.foil-logo');
  if (!gl || !art) return null;
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(prog, n);
  const texture = (unit, name, src) => {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(u(name), unit);
  };

  // Where the logo is printed on the card
  const at = { x: .07, y: .048, w: .86 };
  at.h = at.w * (art.naturalHeight / art.naturalWidth) / 1.4;
  gl.uniform4f(u('at'), at.x, at.y, at.w, at.h);
  gl.uniform1f(u('today'), TODAY);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  texture(0, 'logo', art);

  // Seven day letters, for the corners of the hand
  const c = Object.assign(document.createElement('canvas'), { width: 896, height: 128 }), x = c.getContext('2d');
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 26; x.strokeStyle = '#000'; x.fillStyle = '#fff';
  x.font = '800 96px Commissioner, sans-serif';
  [...'MTWTFSS'].forEach((l, i) => { x.strokeText(l, i * 128 + 64, 70); x.fillText(l, i * 128 + 64, 70); });
  texture(1, 'days', c);

  const REST = { x: -.04, y: -.12 }, MAX = { x: .22, y: .36 };
  const now = { ...REST }, goal = { ...REST };
  const uTilt = u('tilt'), uLight = u('light'), uDay = u('day');
  const m2d = mirror?.getContext('2d');
  const size = () => {
    const s = Math.min(devicePixelRatio || 1, 2), w = Math.round(card.clientWidth * s), h = Math.round(card.clientHeight * s);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; if (mirror) { mirror.width = w >> 1; mirror.height = h >> 1; } gl.viewport(0, 0, w, h); }
  };
  const draw = () => {
    const light = root.dataset.theme === 'light';
    gl.uniform2f(uTilt, now.x, now.y);
    gl.uniform3fv(uLight, light ? [1.12, 1.12, 1.1] : [1.16, 1.0, .8]);
    gl.uniform1f(uDay, light ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    card.style.transform = 'rotateX(' + now.x + 'rad) rotateY(' + now.y + 'rad)';
    m2d?.drawImage(canvas, 0, 0, mirror.width, mirror.height);
  };
  let raf = 0;
  const step = () => {
    const ease = still.matches ? 1 : .11;
    now.x += (goal.x - now.x) * ease; now.y += (goal.y - now.y) * ease;
    draw();
    raf = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > .0006 ? requestAnimationFrame(step) : 0;
  };
  const wake = () => { size(); if (!raf) raf = requestAnimationFrame(step); };
  const clamp = (v, max) => Math.max(-max, Math.min(max, v));
  let scrollTilt = 0;
  const aim = (x, y) => { goal.x = clamp(x + scrollTilt, MAX.x); goal.y = clamp(y, MAX.y); wake(); };

  // Pointer: over the case the card turns to face you; a touch drag turns it with your finger.
  const stage = card.closest('.case');
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' && !drag) return;
    const r = card.getBoundingClientRect(), s = drag ? 130 : 520;
    aim(REST.x - (e.clientY - (drag?.y ?? r.top + r.height / 2)) / s * .5, REST.y + (e.clientX - (drag?.x ?? r.left + r.width / 2)) / s * .5);
  });
  let drag = null;
  card.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') { drag = { x: e.clientX, y: e.clientY }; } });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { if (drag) { drag = null; aim(REST.x, REST.y); } });
  stage.addEventListener('pointerleave', () => { if (!drag) aim(REST.x, REST.y); });

  card.addEventListener('keydown', (e) => {
    const move = { ArrowLeft: [0, -.07], ArrowRight: [0, .07], ArrowUp: [.07, 0], ArrowDown: [-.07, 0] }[e.key];
    if (move) { e.preventDefault(); goal.x = clamp(goal.x + move[0], MAX.x); goal.y = clamp(goal.y + move[1], MAX.y); wake(); }
    if (e.key === 'Escape') aim(REST.x, REST.y);
  });

  // Scrolling past and tilting the phone catch the light too. iOS needs a permission prompt for tilt, so it is left out there.
  addEventListener('scroll', () => { if (still.matches) return; scrollTilt = -Math.min(1, scrollY / 700) * .3; aim(REST.x, goal.y); }, { passive: true });
  if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) {
    let flat = null;
    addEventListener('deviceorientation', (e) => {
      if (e.beta == null || drag || still.matches) return;
      flat ??= { b: e.beta, g: e.gamma };
      flat.b += (e.beta - flat.b) * .01; flat.g += (e.gamma - flat.g) * .01;
      aim(REST.x + (e.beta - flat.b) * .012, REST.y + (e.gamma - flat.g) * .012);
    });
  }
  new ResizeObserver(wake).observe(card);
  if (!still.matches) { now.x = -.24; now.y = .3; }   // one slow turn as it arrives, then it rests
  size(); draw(); wake();
  card.classList.add('live');
  return { wake, set: (x, y) => { goal.x = now.x = x; goal.y = now.y = y; size(); draw(); } };
}

let foil = null;
const card = document.querySelector('.foil');
const logo = card?.querySelector('.foil-logo');
Promise.all([logo?.decode(), document.fonts.load('800 118px Commissioner')]).then(() => { foil = startFoil(card); window.__foil = foil; }).catch((e) => console.warn('Foil stays still:', e.message));
