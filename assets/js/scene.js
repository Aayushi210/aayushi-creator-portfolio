/* ==========================================================================
   The 3D "Aayu Universe": a living, liquid core with a planet orbiting it
   for every creator page. Built on three.js (vendored, no build step).
   ========================================================================== */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const coreVertex = /* glsl */ `
uniform float uTime; uniform float uAmp; uniform float uFreq;
varying vec3 vNormalV; varying vec3 vViewPos; varying float vNoise; varying vec3 vObjN;
${NOISE}
float disp(vec3 p){ return snoise(p*uFreq + vec3(uTime*0.18, uTime*0.12, -uTime*0.1)) * uAmp
  + snoise(p*uFreq*1.9 - uTime*0.22) * uAmp * 0.18; }
vec3 displaced(vec3 p){ vec3 n=normalize(p); return p + n*disp(p); }
void main(){
  vec3 p=position; vec3 n=normalize(normal);
  vec3 t=normalize(cross(n, abs(n.y)>0.99 ? vec3(1.0,0.0,0.0) : vec3(0.0,1.0,0.0)));
  vec3 b=normalize(cross(n,t)); float e=0.01;
  vec3 dp=displaced(p); vec3 dt=displaced(p+t*e); vec3 db=displaced(p+b*e);
  vec3 nn=normalize(cross(dt-dp, db-dp));
  if(dot(nn,n)<0.0) nn=-nn;
  vNoise=disp(p)/max(uAmp,0.0001);
  vObjN=nn;
  vec4 mv=modelViewMatrix*vec4(dp,1.0);
  vViewPos=mv.xyz; vNormalV=normalize(normalMatrix*nn);
  gl_Position=projectionMatrix*mv;
}`;

const coreFragment = /* glsl */ `
uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform vec3 uD; uniform float uGlow;
varying vec3 vNormalV; varying vec3 vViewPos; varying float vNoise; varying vec3 vObjN;
void main(){
  vec3 v=normalize(-vViewPos); vec3 n=normalize(vNormalV);
  float fres=pow(1.0-max(dot(n,v),0.0), 2.2);
  float band=0.5+0.5*sin(vNoise*3.0 + vObjN.y*2.5 + uTime*0.6);
  vec3 col=mix(uA,uB,band);
  col=mix(col,uC, smoothstep(0.2,0.9, vObjN.x*0.5+0.5)*0.55);
  col=mix(col,uD, fres*0.9);
  vec3 l=normalize(vec3(0.4,0.8,0.6));
  float spec=pow(max(dot(reflect(-l,n),v),0.0), 48.0);
  float diff=0.55+0.45*max(dot(n,l),0.0);
  col=col*diff + spec*0.9 + fres*uD*uGlow;
  gl_FragColor=vec4(col,1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const starVertex = /* glsl */ `
attribute float aSize; attribute float aPhase; attribute vec3 aColor;
uniform float uTime; uniform float uPixel; varying vec3 vColor; varying float vTw;
void main(){
  vec4 mv=modelViewMatrix*vec4(position,1.0);
  vTw=0.55+0.45*sin(uTime*1.6+aPhase);
  vColor=aColor;
  gl_PointSize=aSize*uPixel*(22.0/-mv.z);
  gl_Position=projectionMatrix*mv;
}`;
const starFragment = /* glsl */ `
varying vec3 vColor; varying float vTw;
void main(){
  vec2 c=gl_PointCoord-0.5; float d=length(c);
  float a=smoothstep(0.5,0.0,d); a*=a;
  float cross=max(0.0,1.0-abs(c.x)*14.0)*max(0.0,1.0-abs(c.y)*2.2)+max(0.0,1.0-abs(c.y)*14.0)*max(0.0,1.0-abs(c.x)*2.2);
  gl_FragColor=vec4(vColor*(a+cross*0.35)*vTw, (a+cross*0.25)*vTw);
}`;

function glowTexture(inner = "rgba(255,255,255,1)", outer = "rgba(255,255,255,0)") {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, inner);
  grd.addColorStop(0.25, inner.replace(/[\d.]+\)$/, "0.35)"));
  grd.addColorStop(1, outer);
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function planetGeometry(shape) {
  switch (shape) {
    case "ring": return new THREE.TorusGeometry(0.36, 0.15, 32, 72);
    case "play": {
      const g = new THREE.ConeGeometry(0.46, 0.78, 3, 1);
      g.rotateZ(-Math.PI / 2);
      return g;
    }
    case "knot": return new THREE.TorusKnotGeometry(0.28, 0.09, 160, 18);
    case "gem": return new THREE.OctahedronGeometry(0.46, 0);
    case "orb":
    default: return new THREE.IcosahedronGeometry(0.42, 3);
  }
}

const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

export function createUniverse(canvas, { platforms, reduced = false, onHover, onSelect } = {}) {
  const isMobile = window.matchMedia("(max-width: 760px)").matches || window.matchMedia("(pointer: coarse)").matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: false, powerPreference: "high-performance" });
  } catch (e) {
    return null;
  }
  if (!renderer.getContext()) return null;

  let pixelRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x0b0614, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0b0614, 0.022);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  camera.position.set(0, 0, 12);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const key = new THREE.PointLight(0xff5fa2, 40, 30, 2);
  key.position.set(4, 3, 5);
  const fill = new THREE.PointLight(0x5ee6ff, 25, 30, 2);
  fill.position.set(-5, -2, 3);
  scene.add(key, fill, new THREE.AmbientLight(0x6a4c93, 0.4));

  // ---------- System (everything that orbits together) ----------
  const system = new THREE.Group();
  scene.add(system);
  const tilt = new THREE.Group();
  tilt.rotation.set(0.35, 0, -0.18);
  system.add(tilt);

  // Liquid core
  const segs = isMobile ? 96 : 160;
  const coreUniforms = {
    uTime: { value: 0 },
    uAmp: { value: 0.2 },
    uFreq: { value: 0.7 },
    uGlow: { value: 1.2 },
    uA: { value: new THREE.Color("#ff5fa2") },
    uB: { value: new THREE.Color("#b18cff") },
    uC: { value: new THREE.Color("#ffb37a") },
    uD: { value: new THREE.Color("#5ee6ff") },
  };
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, segs, segs),
    new THREE.ShaderMaterial({ uniforms: coreUniforms, vertexShader: coreVertex, fragmentShader: coreFragment })
  );
  system.add(core);

  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture("rgba(255,120,190,0.9)"), transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, opacity: 0.55,
  }));
  halo.scale.set(7.5, 7.5, 1);
  system.add(halo);

  // Decorative rings around the core
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffb37a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const deco = [];
  [[2.15, 0.006, 1.2, 0.2], [2.45, 0.004, -0.9, 0.5], [2.8, 0.003, 0.4, -0.7]].forEach(([r, tube, rx, ry], i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 220), ringMat.clone());
    m.material.color.set(["#ffb37a", "#b18cff", "#5ee6ff"][i]);
    m.rotation.set(rx, ry, 0);
    deco.push(m);
    system.add(m);
  });

  // ---------- Planets ----------
  const planets = [];
  const hitTargets = [];
  const glowTex = glowTexture();
  const count = platforms.length;
  platforms.forEach((p, i) => {
    const radius = 3.25 + i * 0.62;
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / count) * Math.PI * 2 + 0.4;
    tilt.add(pivot);

    // orbit path
    const path = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.004, radius + 0.004, 256),
      new THREE.MeshBasicMaterial({ color: p.colors[0], transparent: true, opacity: p.status === "soon" ? 0.12 : 0.22, side: THREE.DoubleSide, depthWrite: false })
    );
    path.rotation.x = Math.PI / 2;
    tilt.add(path);

    const holder = new THREE.Group();
    holder.position.set(radius, 0, 0);
    pivot.add(holder);

    const soon = p.status === "soon";
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(p.colors[0]),
      emissive: new THREE.Color(p.colors[1]),
      emissiveIntensity: soon ? 0.12 : 0.32,
      roughness: 0.18, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08,
      iridescence: 0.7, iridescenceIOR: 1.4,
      transparent: soon, opacity: soon ? 0.45 : 1,
    });
    const mesh = new THREE.Mesh(planetGeometry(p.shape), mat);
    mesh.userData.id = p.id;
    holder.add(mesh);
    hitTargets.push(mesh);

    if (soon) {
      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(mesh.geometry, 20),
        new THREE.LineBasicMaterial({ color: p.colors[1], transparent: true, opacity: 0.8 })
      );
      mesh.add(wire);
    }
    if (p.shape === "orb") {
      const moonRing = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.012, 8, 120), new THREE.MeshBasicMaterial({ color: p.colors[1], transparent: true, opacity: 0.7 }));
      moonRing.rotation.x = 1.2;
      holder.add(moonRing);
    }

    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: new THREE.Color(p.colors[0]), transparent: true,
      blending: THREE.AdditiveBlending, depthWrite: false, opacity: soon ? 0.25 : 0.55,
    }));
    glow.scale.set(2.2, 2.2, 1);
    holder.add(glow);

    planets.push({
      data: p, pivot, holder, mesh, glow, mat,
      speed: (0.09 + (count - i) * 0.018) * (i % 2 ? 1 : 1.15),
      spin: new THREE.Vector3(0.3 + i * 0.07, 0.5 + i * 0.05, 0.1),
      focus: 0, hover: 0,
    });
  });

  // ---------- Stars ----------
  const starCount = isMobile ? 1400 : 3200;
  const sPos = new Float32Array(starCount * 3);
  const sSize = new Float32Array(starCount);
  const sPhase = new Float32Array(starCount);
  const sColor = new Float32Array(starCount * 3);
  const palette = ["#fff3ea", "#ff5fa2", "#b18cff", "#ffb37a", "#5ee6ff"].map((c) => new THREE.Color(c));
  for (let i = 0; i < starCount; i++) {
    const r = 14 + Math.random() * 55;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    sPos.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th) * 0.7, r * Math.cos(ph)], i * 3);
    sSize[i] = Math.random() < 0.06 ? 3 + Math.random() * 3 : 0.6 + Math.random() * 1.6;
    sPhase[i] = Math.random() * 10;
    const col = Math.random() < 0.6 ? palette[0] : palette[1 + Math.floor(Math.random() * 4)];
    sColor.set([col.r, col.g, col.b], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  starGeo.setAttribute("aSize", new THREE.BufferAttribute(sSize, 1));
  starGeo.setAttribute("aPhase", new THREE.BufferAttribute(sPhase, 1));
  starGeo.setAttribute("aColor", new THREE.BufferAttribute(sColor, 3));
  const starUniforms = { uTime: { value: 0 }, uPixel: { value: pixelRatio } };
  const stars = new THREE.Points(starGeo, new THREE.ShaderMaterial({
    uniforms: starUniforms, vertexShader: starVertex, fragmentShader: starFragment,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  scene.add(stars);

  // Dust orbiting close to the core
  const dustCount = isMobile ? 260 : 600;
  const dPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const r = 2 + Math.random() * 5.5;
    const a = Math.random() * Math.PI * 2;
    dPos.set([Math.cos(a) * r, (Math.random() - 0.5) * 0.6, Math.sin(a) * r], i * 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    size: 0.035, color: 0xffd9c2, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  tilt.add(dust);

  // ---------- Post-processing (desktop only, loaded on demand) ----------
  let composer = null;
  let bloomPass = null;
  if (!isMobile && !reduced) {
    Promise.all([
      import("three/addons/postprocessing/EffectComposer.js"),
      import("three/addons/postprocessing/RenderPass.js"),
      import("three/addons/postprocessing/UnrealBloomPass.js"),
      import("three/addons/postprocessing/OutputPass.js"),
    ]).then(([{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }]) => {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.5, 0.65, 0.22);
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
      resize();
    }).catch(() => { composer = null; });
  }

  // ---------- State ----------
  const pointer = new THREE.Vector2(0, 0);
  const pointerSmooth = new THREE.Vector2(0, 0);
  const raycaster = new THREE.Raycaster();
  let scrollP = 0;
  let scrollSmooth = 0;
  let velocity = 0;
  let hovered = null;
  let focusId = null;
  let layout = { offset: new THREE.Vector3(), camZ: 12 };
  let running = true;
  let pulse = 0;

  // Camera keyframes across the page (p = 0..1)
  const keys = [
    { p: 0.0, z: 0, x: 0, y: 0, rot: 0, tiltX: 0.0, center: 0 },
    { p: 0.18, z: 4.5, x: 0, y: 1.2, rot: 0.6, tiltX: 0.35, center: 1 },
    { p: 0.55, z: 6.5, x: 0, y: 2.2, rot: 1.6, tiltX: 0.55, center: 1 },
    { p: 0.78, z: 2.0, x: -1.5, y: 0.4, rot: 2.4, tiltX: 0.15, center: 1 },
    { p: 1.0, z: -4.2, x: 0, y: 0, rot: 3.1, tiltX: -0.1, center: 1 },
  ];
  function sample(p) {
    let a = keys[0], b = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) {
      if (p >= keys[i].p && p <= keys[i + 1].p) { a = keys[i]; b = keys[i + 1]; break; }
    }
    const t = smooth(Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p || 1))));
    const o = {};
    for (const k of ["z", "x", "y", "rot", "tiltX", "center"]) o[k] = lerp(a[k], b[k], t);
    return o;
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (composer) composer.setSize(w, h);
    if (bloomPass) bloomPass.resolution.set(w, h);
    const portrait = w / h < 1;
    if (portrait) {
      layout.offset.set(1.1, 3.1, 0);
      layout.camZ = 20;
    } else if (w < 1100) {
      layout.offset.set(2.4, 0.2, 0);
      layout.camZ = 14;
    } else {
      layout.offset.set(3.3, 0, 0);
      layout.camZ = 12.5;
    }
    if (reduced) render();
  }

  function render() {
    if (composer) composer.render();
    else renderer.render(scene, camera);
  }

  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  let frameTimes = [];
  let degraded = false;

  function tick() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    // adaptive quality: if we're struggling, drop bloom and resolution
    if (!degraded) {
      frameTimes.push(dt);
      if (frameTimes.length > 90) {
        const avg = frameTimes.reduce((s, v) => s + v, 0) / frameTimes.length;
        frameTimes = [];
        if (avg > 0.03) {
          degraded = true;
          composer = null;
          pixelRatio = Math.max(1, pixelRatio * 0.7);
          renderer.setPixelRatio(pixelRatio);
          starUniforms.uPixel.value = pixelRatio;
          resize();
        }
      }
    }

    pointerSmooth.lerp(pointer, 0.06);
    scrollSmooth = lerp(scrollSmooth, scrollP, 0.08);
    velocity *= 0.92;
    pulse *= 0.94;

    const k = sample(scrollSmooth);
    coreUniforms.uTime.value = t;
    coreUniforms.uAmp.value = 0.19 + Math.min(Math.abs(velocity) * 0.003, 0.18) + pulse * 0.28 + Math.abs(pointerSmooth.x) * 0.05;
    starUniforms.uTime.value = t;

    // position the system: off to the side in the hero, centred later
    system.position.set(
      lerp(layout.offset.x, 0, k.center) + k.x,
      lerp(layout.offset.y, layout.offset.y * 0.4, k.center) + k.y * 0.3,
      0
    );
    system.rotation.y = k.rot * 0.6 + pointerSmooth.x * 0.25;
    system.rotation.x = k.tiltX + pointerSmooth.y * 0.15;
    core.rotation.y = t * 0.12;
    halo.material.opacity = 0.32 + Math.sin(t * 1.3) * 0.06 + pulse * 0.25;

    deco.forEach((d, i) => { d.rotation.z = t * (0.08 + i * 0.05) * (i % 2 ? -1 : 1); });
    dust.rotation.y = t * 0.05;
    stars.rotation.y = t * 0.006 + scrollSmooth * 0.6;
    stars.rotation.x = scrollSmooth * 0.25;

    planets.forEach((pl) => {
      const isFocus = focusId === pl.data.id;
      const isHover = hovered === pl;
      pl.focus = lerp(pl.focus, isFocus ? 1 : 0, 0.08);
      pl.hover = lerp(pl.hover, isHover ? 1 : 0, 0.15);
      const slow = 1 - Math.max(pl.hover, pl.focus) * 0.85;
      pl.pivot.rotation.y += dt * pl.speed * slow * (1 + Math.abs(velocity) * 0.01);
      pl.mesh.rotation.x += dt * pl.spin.x;
      pl.mesh.rotation.y += dt * pl.spin.y;
      const s = 1 + pl.hover * 0.45 + pl.focus * 0.6;
      pl.holder.scale.setScalar(s);
      pl.mat.emissiveIntensity = (pl.data.status === "soon" ? 0.12 : 0.32) + pl.hover * 0.5 + pl.focus * 0.6;
      pl.glow.material.opacity = (pl.data.status === "soon" ? 0.25 : 0.5) + pl.focus * 0.4 + Math.sin(t * 2 + pl.speed * 20) * 0.06;
    });

    camera.position.set(pointerSmooth.x * 0.6, pointerSmooth.y * 0.4, layout.camZ + k.z);
    camera.lookAt(system.position.x * 0.35, system.position.y * 0.5, 0);

    // keep the tooltip pinned to the hovered planet
    if (hovered && onHover) {
      hovered.mesh.getWorldPosition(tmp);
      tmp.project(camera);
      onHover(hovered.data, { x: (tmp.x * 0.5 + 0.5) * window.innerWidth, y: (-tmp.y * 0.5 + 0.5) * window.innerHeight });
    }

    render();
    requestAnimationFrame(tick);
  }

  function pick(clientX, clientY) {
    const v = new THREE.Vector2((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(v, camera);
    const hit = raycaster.intersectObjects(hitTargets, false)[0];
    if (!hit) {
      // generous hit area: nearest planet on screen within 48px
      let best = null, bestD = 48;
      planets.forEach((pl) => {
        pl.mesh.getWorldPosition(tmp);
        tmp.project(camera);
        if (tmp.z > 1) return;
        const sx = (tmp.x * 0.5 + 0.5) * window.innerWidth;
        const sy = (-tmp.y * 0.5 + 0.5) * window.innerHeight;
        const d = Math.hypot(sx - clientX, sy - clientY);
        if (d < bestD) { bestD = d; best = pl; }
      });
      return best;
    }
    return planets.find((pl) => pl.mesh === hit.object) || null;
  }

  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (reduced) return;
    if (document.hidden) running = false;
    else if (!running) { running = true; clock.getDelta(); requestAnimationFrame(tick); }
  });

  if (reduced) {
    // one calm, still frame
    const k = sample(0);
    system.position.copy(layout.offset);
    system.rotation.x = k.tiltX;
    camera.position.set(0, 0, layout.camZ);
    camera.lookAt(system.position.x * 0.35, system.position.y * 0.5, 0);
    render();
  } else {
    requestAnimationFrame(tick);
  }

  return {
    setPointer(nx, ny) { pointer.set(nx, ny); },
    setScroll(p, v = 0) {
      scrollP = p; velocity = v;
      if (reduced) {
        system.rotation.y = p * 1.2;
        render();
      }
    },
    focus(id) { focusId = id; },
    burst() { pulse = 1; },
    hoverAt(x, y) {
      if (reduced) return null;
      const pl = pick(x, y);
      hovered = pl;
      if (!pl && onHover) onHover(null);
      return pl ? pl.data : null;
    },
    clickAt(x, y) {
      const pl = pick(x, y);
      if (pl) { pulse = 1; onSelect && onSelect(pl.data); }
      return pl ? pl.data : null;
    },
    clearHover() { hovered = null; onHover && onHover(null); },
  };
}
