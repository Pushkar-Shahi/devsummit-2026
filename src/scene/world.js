import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { NOISE } from './noise.glsl.js';
import { SHOTS } from './shots.js';
import {
  PLANET_RADIUS, GROUND_Y, MONOLITH_CENTER, MONOLITH_RADIUS, SENTINEL_POS,
  TUNNEL_START, TUNNEL_END, CORE_POS, CONSTELLATION_POS, HORIZON_Z, COLORS,
} from './layout.js';

const C = (hex) => new THREE.Color(hex);
const rand = mulberry32(2026);
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Builds the whole cinematic world and returns a controller.
 * The world never reads the DOM: it is driven by `update(story, dt)`.
 */
export function createWorld(canvas, { mobile = false, reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance', alpha: false });
  const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(COLORS.void, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(COLORS.void, 0.02);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 2000);
  camera.position.set(-6.5, 0.8, 19);

  const uniforms = {
    uTime: { value: 0 },
    uCorruption: { value: 1 },
    uDawn: { value: 0 },
    uCity: { value: 0 },
    uCam: { value: camera.position },
    uEmerald: { value: C(COLORS.emerald) },
    uPhosphor: { value: C(COLORS.phosphor) },
    uEmber: { value: C(COLORS.ember) },
    uVoid: { value: C(COLORS.void) },
    uVerdigris: { value: C(COLORS.verdigris) },
  };
  const disposables = [];
  const track = (o) => (disposables.push(o), o);

  // ───────────────────────── Stars (follow the camera) ─────────────────────────
  const stars = (() => {
    const n = mobile ? 1400 : 3200;
    const pos = new Float32Array(n * 3);
    const size = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const u = rand() * 2 - 1, th = rand() * Math.PI * 2, r = 600 + rand() * 300;
      const s = Math.sqrt(1 - u * u);
      pos.set([r * s * Math.cos(th), r * u, r * s * Math.sin(th)], i * 3);
      size[i] = rand() < 0.04 ? 3.2 : 0.8 + rand() * 1.4;
    }
    const g = track(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    const m = track(new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, fog: false,
      vertexShader: /* glsl */`
        attribute float aSize; uniform float uTime; varying float vTw;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position,1.);
          vTw = 0.6 + 0.4*sin(uTime*1.7 + position.x*0.13 + position.y*0.07);
          gl_PointSize = aSize * ${dpr.toFixed(2)};
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform vec3 uPhosphor; uniform float uDawn; varying float vTw;
        void main(){
          float d = length(gl_PointCoord-0.5); if(d>0.5) discard;
          float a = smoothstep(0.5,0.0,d) * vTw * (1.0 - uDawn*0.6);
          gl_FragColor = vec4(mix(vec3(0.85,1.0,0.95), uPhosphor, 0.35)*a, a);
        }`,
    }));
    const pts = new THREE.Points(g, m);
    pts.frustumCulled = false;
    scene.add(pts);
    return pts;
  })();

  // ───────────────────────── Planet ─────────────────────────
  const planet = new THREE.Group();
  scene.add(planet);
  {
    const g = track(new THREE.SphereGeometry(PLANET_RADIUS, mobile ? 64 : 128, mobile ? 48 : 96));
    const m = track(new THREE.ShaderMaterial({
      uniforms,
      vertexShader: /* glsl */`
        varying vec3 vN; varying vec3 vP; varying vec3 vW;
        void main(){
          vP = normalize(position);
          vN = normalize(mat3(modelMatrix) * normal);
          vec4 w = modelMatrix * vec4(position,1.);
          vW = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: /* glsl */`
        uniform float uTime, uCorruption; uniform vec3 uEmerald, uPhosphor, uEmber, uCam;
        varying vec3 vN; varying vec3 vP; varying vec3 vW;
        ${NOISE}
        void main(){
          vec3 V = normalize(uCam - vW);
          vec3 L = normalize(vec3(-0.8, 0.5, 0.45));
          float diff = clamp(dot(vN, L), 0.0, 1.0);
          float n = fbm(vP*1.8);
          float land = smoothstep(-0.02, 0.08, n);
          vec3 ocean = vec3(0.004, 0.022, 0.018);
          vec3 ground = mix(vec3(0.012,0.05,0.035), vec3(0.03,0.09,0.06), smoothstep(0.1,0.5,n));
          vec3 col = mix(ocean, ground, land) * (0.25 + diff*1.1);
          // fracture lines — the doomsday wound
          float r = 1.0 - abs(snoise(vP*3.2 + vec3(0.0, uTime*0.015, 0.0)));
          float r2 = 1.0 - abs(snoise(vP*7.0 + 11.0));
          float crack = pow(r, 34.0) + pow(r2, 46.0)*0.5;
          float pulse = 0.75 + 0.25*sin(uTime*2.0 + vP.y*8.0);
          vec3 crackCol = mix(uEmerald, uEmber, smoothstep(0.55, 1.0, r2) * 0.6);
          col += crackCol * crack * (0.12 + uCorruption*1.1) * pulse;
          // city lights come back as the world heals
          float lights = step(0.86, hash13(floor(vP*140.0))) * land * (1.0 - diff);
          col += uPhosphor * lights * (1.0 - uCorruption) * 0.9;
          // atmosphere rim
          float fr = pow(1.0 - max(dot(vN, V), 0.0), 3.0);
          col += uEmerald * fr * (0.35 + diff*0.45);
          gl_FragColor = vec4(col, 1.0);
        }`,
    }));
    planet.add(new THREE.Mesh(g, m));

    const ag = track(new THREE.SphereGeometry(PLANET_RADIUS * 1.16, 64, 48));
    const am = track(new THREE.ShaderMaterial({
      uniforms, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */`
        varying vec3 vN; varying vec3 vW;
        void main(){ vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader: /* glsl */`
        uniform vec3 uEmerald, uCam; uniform float uCorruption; varying vec3 vN; varying vec3 vW;
        void main(){
          vec3 V = normalize(uCam - vW);
          float i = pow(clamp(0.72 + dot(vN, V), 0.0, 1.0), 4.0);
          gl_FragColor = vec4(uEmerald * i * (0.55 + 0.2*uCorruption), 1.0);
        }`,
    }));
    planet.add(new THREE.Mesh(ag, am));

    // debris belt
    const n = mobile ? 260 : 700;
    const dg = track(new THREE.TetrahedronGeometry(0.06, 0));
    const dm = track(new THREE.MeshBasicMaterial({ color: COLORS.verdigris }));
    const debris = new THREE.InstancedMesh(dg, dm, n);
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const a = rand() * Math.PI * 2, r = PLANET_RADIUS * (1.7 + rand() * 0.6);
      o.position.set(Math.cos(a) * r, (rand() - 0.5) * 0.5, Math.sin(a) * r);
      o.rotation.set(rand() * 6, rand() * 6, rand() * 6);
      o.scale.setScalar(0.5 + rand() * 2.5);
      o.updateMatrix();
      debris.setMatrixAt(i, o.matrix);
    }
    const belt = new THREE.Group();
    belt.add(debris);
    belt.rotation.set(0.38, 0, -0.22);
    planet.add(belt);
    planet.userData.belt = belt;
  }

  // ───────────────────────── Ground grid ─────────────────────────
  {
    const g = track(new THREE.PlaneGeometry(500, 620, 1, 1));
    g.rotateX(-Math.PI / 2);
    g.translate(0, GROUND_Y, -330);
    const m = track(new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false,
      extensions: { derivatives: true },
      vertexShader: /* glsl */`varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader: /* glsl */`
        uniform vec3 uEmerald, uVerdigris, uCam, uEmber; uniform float uTime, uDawn, uCorruption, uCity; varying vec3 vW;
        float line(float c, float w){ float d = abs(fract(c-0.5)-0.5)/fwidth(c); return 1.0 - min(d/w, 1.0); }
        void main(){
          vec2 c = vW.xz / 4.0;
          float g = max(line(c.x,1.0), line(c.y,1.0));
          float major = max(line(vW.x/20.0,1.2), line(vW.z/20.0,1.2));
          float dist = length(vW.xz - uCam.xz);
          float fade = exp(-dist*0.018);
          // a scanning pulse sweeps across the grid
          float scan = smoothstep(3.0, 0.0, abs(mod(vW.z + uTime*18.0, 80.0) - 40.0));
          vec3 col = uVerdigris*g*0.7 + uEmerald*major*0.35 + uEmerald*scan*g*1.0;
          col = mix(col, col + uEmber*0.25*g, uCorruption*0.35);
          float a = (g*0.4 + major*0.35 + scan*g*0.8) * fade;
          a += uDawn * 0.15 * exp(-abs(vW.z+460.0)*0.02);
          gl_FragColor = vec4(col, clamp(a,0.0,1.0) * uCity);
        }`,
    }));
    const ground = new THREE.Mesh(g, m);
    ground.renderOrder = -1;
    scene.add(ground);
  }

  // ───────────────────────── Data city (instanced towers) ─────────────────────────
  let cityMesh = null;
  {
    const n = mobile ? 380 : 900;
    const g = track(new THREE.BoxGeometry(1, 1, 1));
    g.translate(0, 0.5, 0);
    const seeds = new Float32Array(n);
    const heights = new Float32Array(n);
    const mesh = new THREE.InstancedMesh(g, null, n);
    const o = new THREE.Object3D();
    let placed = 0, guard = 0;
    while (placed < n && guard++ < n * 20) {
      const x = (rand() - 0.5) * 150;
      const z = -18 - rand() * 300;
      if (Math.abs(x) < 7.5) continue; // flight corridor
      if (Math.hypot(x - MONOLITH_CENTER.x, z - MONOLITH_CENTER.z) < 19) continue;
      if (Math.hypot(x - CORE_POS.x, z - CORE_POS.z) < 20) continue;
      const near = Math.abs(x) < 30;
      const h = (near ? 3 + rand() * 14 : 6 + Math.pow(rand(), 2) * 40) * (z < -300 ? 0.5 : 1);
      const w = 1.4 + rand() * 3.2;
      o.position.set(x, GROUND_Y, z);
      o.scale.set(w, h, 1.4 + rand() * 3.2);
      o.rotation.y = 0;
      o.updateMatrix();
      mesh.setMatrixAt(placed, o.matrix);
      seeds[placed] = rand();
      heights[placed] = h;
      placed++;
    }
    mesh.count = placed;
    g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1));
    g.setAttribute('aTop', new THREE.InstancedBufferAttribute(heights, 1));
    mesh.material = track(new THREE.ShaderMaterial({
      uniforms,
      vertexShader: /* glsl */`
        attribute float aSeed; attribute float aTop;
        varying vec3 vW; varying vec3 vN; varying float vSeed; varying float vTop; varying vec3 vL;
        void main(){
          vec4 w = modelMatrix * instanceMatrix * vec4(position,1.);
          vW = w.xyz; vSeed = aSeed; vTop = aTop; vN = normal; vL = position;
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: /* glsl */`
        uniform vec3 uEmerald, uPhosphor, uEmber, uVoid, uCam; uniform float uTime, uCorruption, uCity;
        varying vec3 vW; varying vec3 vN; varying float vSeed; varying float vTop; varying vec3 vL;
        ${NOISE}
        void main(){
          vec3 col = vec3(0.006, 0.02, 0.016);
          float y = vW.y - ${GROUND_Y.toFixed(1)};
          float side = 1.0 - abs(vN.y);
          float h = abs(vN.x) > 0.5 ? vW.z : vW.x;
          vec2 cell = vec2(floor(h*1.6), floor(y*1.4));
          float win = step(0.35, fract(h*1.6)) * step(0.45, fract(y*1.4));
          float on = step(0.86 - vSeed*0.1, hash13(vec3(cell, vSeed*91.0)));
          float flick = step(0.5, fract(sin(dot(cell, vec2(12.9,78.2)) + floor(uTime*3.0))*43758.5));
          vec3 wc = mix(uEmerald*0.32, uEmber*0.45, step(0.93, hash13(vec3(cell.yx, vSeed*7.0))) * uCorruption);
          col += wc * win * on * side * mix(1.0, flick, step(0.9, vSeed)*uCorruption);
          // glowing crown on each tower
          float crown = smoothstep(vTop - 0.25, vTop, y) * side;
          col += uPhosphor * crown * 0.45;
          col += uEmerald * (1.0 - side) * 0.06;
          float d = length(vW - uCam);
          float fog = 1.0 - exp(-d * 0.03);
          gl_FragColor = vec4(mix(col, uVoid, max(fog, 1.0 - uCity)), 1.0);
        }`,
    }));
    scene.add(mesh);
    cityMesh = mesh;
  }

  // ───────────────────────── SENTINEL — the AI narrator ─────────────────────────
  const sentinel = new THREE.Group();
  sentinel.position.copy(SENTINEL_POS);
  scene.add(sentinel);
  {
    const eye = new THREE.Mesh(
      track(new THREE.SphereGeometry(2.2, 64, 48)),
      track(new THREE.ShaderMaterial({
        uniforms,
        vertexShader: /* glsl */`varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix*normal); vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: /* glsl */`
          uniform vec3 uEmerald, uPhosphor; uniform float uTime; varying vec3 vN; varying vec3 vP;
          void main(){
            vec3 d = normalize(vP);
            float front = clamp(d.z, 0.0, 1.0);
            float rr = length(d.xy);
            float rings = 0.5 + 0.5*sin(rr*60.0 - uTime*4.0);
            float iris = smoothstep(0.62, 0.55, rr) * front;
            float pupil = smoothstep(0.2, 0.16, rr + 0.03*sin(uTime*3.0)) * front;
            float fr = pow(1.0 - abs(vN.z), 2.0);
            vec3 col = vec3(0.01,0.03,0.025) + uEmerald*iris*(0.4+0.6*rings) + uPhosphor*pupil*1.4 + uEmerald*fr*0.8;
            gl_FragColor = vec4(col, 1.0);
          }`,
      })),
    );
    eye.name = 'eye';
    sentinel.add(eye);
    const shell = new THREE.LineSegments(
      track(new THREE.EdgesGeometry(track(new THREE.IcosahedronGeometry(3.4, 1)))),
      track(new THREE.LineBasicMaterial({ color: COLORS.emerald, transparent: true, opacity: 0.55 })),
    );
    sentinel.add(shell);
    const ringMat = track(new THREE.MeshBasicMaterial({ color: COLORS.phosphor, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
    const rings = [4.6, 5.6, 7.0].map((r, i) => {
      const m = new THREE.Mesh(track(new THREE.TorusGeometry(r, 0.025 + i * 0.01, 6, 160)), ringMat);
      m.rotation.set(Math.PI / 2 + i * 0.5, i * 0.7, 0);
      sentinel.add(m);
      return m;
    });
    const beam = new THREE.Mesh(
      track(new THREE.ConeGeometry(9, 20, 48, 1, true)),
      track(new THREE.ShaderMaterial({
        uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: /* glsl */`
          uniform vec3 uEmerald; uniform float uTime; varying vec2 vUv;
          void main(){
            float a = vUv.y * 0.12 * (0.6 + 0.4*sin(vUv.x*40.0 + uTime*2.0));
            gl_FragColor = vec4(uEmerald*a, a);
          }`,
      })),
    );
    beam.position.y = -10;
    sentinel.add(beam);
    sentinel.userData = { eye, shell, rings, beam };
  }

  // ───────────────────────── Monolith ring (the six themes) ─────────────────────────
  const monoliths = [];
  {
    const g = track(new THREE.BoxGeometry(2.4, 11, 0.5));
    g.translate(0, 5.5, 0);
    const edges = track(new THREE.EdgesGeometry(g));
    const strip = track(new THREE.PlaneGeometry(0.12, 9));
    strip.translate(0, 5.5, 0.26);
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const grp = new THREE.Group();
      grp.position.set(MONOLITH_CENTER.x + Math.sin(a) * MONOLITH_RADIUS, GROUND_Y, MONOLITH_CENTER.z - Math.cos(a) * MONOLITH_RADIUS);
      grp.lookAt(MONOLITH_CENTER.x, GROUND_Y, MONOLITH_CENTER.z);
      const body = new THREE.Mesh(g, track(new THREE.MeshBasicMaterial({ color: 0x031510 })));
      const lineMat = track(new THREE.LineBasicMaterial({ color: COLORS.emerald, transparent: true, opacity: 0.5 }));
      const stripMat = track(new THREE.MeshBasicMaterial({ color: COLORS.phosphor, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }));
      grp.add(body, new THREE.LineSegments(edges, lineMat), new THREE.Mesh(strip, stripMat));
      grp.userData = { lineMat, stripMat, glow: 0 };
      scene.add(grp);
      monoliths.push(grp);
    }
    // ritual ring on the ground
    const ring = new THREE.Mesh(
      track(new THREE.RingGeometry(MONOLITH_RADIUS - 0.08, MONOLITH_RADIUS + 0.08, 128)),
      track(new THREE.MeshBasicMaterial({ color: COLORS.emerald, transparent: true, opacity: 0.6, side: THREE.DoubleSide })),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(MONOLITH_CENTER.x, GROUND_Y + 0.02, MONOLITH_CENTER.z);
    scene.add(ring);
  }

  // ───────────────────────── Light tunnel (the timeline) ─────────────────────────
  const tunnel = new THREE.Group();
  scene.add(tunnel);
  {
    const ringCount = 50;
    const hex = [];
    for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; hex.push(new THREE.Vector3(Math.cos(a) * 5.2, Math.sin(a) * 5.2, 0)); }
    const hg = track(new THREE.BufferGeometry().setFromPoints(hex));
    for (let i = 0; i < ringCount; i++) {
      const z = TUNNEL_START + ((TUNNEL_END - TUNNEL_START) * i) / (ringCount - 1);
      const mat = track(new THREE.LineBasicMaterial({ color: i % 6 === 0 ? COLORS.phosphor : COLORS.emerald, transparent: true, opacity: i % 6 === 0 ? 0.95 : 0.4 }));
      const l = new THREE.Line(hg, mat);
      l.position.set(0, 2, z);
      l.rotation.z = i * 0.06;
      tunnel.add(l);
    }
    // streaming data packets
    const n = mobile ? 220 : 520;
    const pos = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) {
      const a = rand() * Math.PI * 2, r = 3.2 + rand() * 1.8, z = TUNNEL_START - rand() * (TUNNEL_START - TUNNEL_END);
      const x = Math.cos(a) * r, y = 2 + Math.sin(a) * r, len = 0.6 + rand() * 2.4;
      pos.set([x, y, z, x, y, z - len], i * 6);
    }
    const sg = track(new THREE.BufferGeometry());
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const sm = track(new THREE.ShaderMaterial({
      uniforms: { ...uniforms, uFlow: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */`
        uniform float uFlow; varying float vA;
        void main(){
          vec3 p = position;
          float span = ${(TUNNEL_START - TUNNEL_END).toFixed(1)};
          p.z = ${TUNNEL_START.toFixed(1)} - mod(${TUNNEL_START.toFixed(1)} - p.z + uFlow, span);
          vA = smoothstep(0.0, 6.0, ${TUNNEL_START.toFixed(1)} - p.z) * smoothstep(0.0, 6.0, p.z - ${TUNNEL_END.toFixed(1)});
          gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader: /* glsl */`uniform vec3 uPhosphor; varying float vA; void main(){ gl_FragColor = vec4(uPhosphor*vA*0.9, vA); }`,
    }));
    const streaks = new THREE.LineSegments(sg, sm);
    streaks.frustumCulled = false;
    tunnel.add(streaks);
    tunnel.userData = { streaks };
  }

  // ───────────────────────── Prize core ─────────────────────────
  const core = new THREE.Group();
  core.position.copy(CORE_POS);
  scene.add(core);
  {
    const cg = track(new THREE.OctahedronGeometry(3, 0));
    cg.scale(1, 1.55, 1);
    const crystal = new THREE.Mesh(cg, track(new THREE.ShaderMaterial({
      uniforms, transparent: true,
      vertexShader: /* glsl */`varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader: /* glsl */`
        uniform vec3 uEmerald, uPhosphor, uCam; uniform float uTime; varying vec3 vN; varying vec3 vW;
        void main(){
          vec3 V = normalize(uCam - vW);
          float fr = pow(1.0 - abs(dot(vN, V)), 1.6);
          float bands = 0.5 + 0.5*sin(vW.y*6.0 - uTime*3.0);
          vec3 col = uEmerald*(0.18 + fr*1.3) + uPhosphor*bands*0.15;
          gl_FragColor = vec4(col, 0.88);
        }`,
    })));
    const wire = new THREE.LineSegments(track(new THREE.EdgesGeometry(cg)), track(new THREE.LineBasicMaterial({ color: COLORS.phosphor })));
    const inner = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.9, 2)), track(new THREE.MeshBasicMaterial({ color: COLORS.phosphor })));
    core.add(crystal, wire, inner);
    const ringMat = track(new THREE.MeshBasicMaterial({ color: COLORS.emerald, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
    const rings = [6, 7.4, 9].map((r, i) => {
      const m = new THREE.Mesh(track(new THREE.TorusGeometry(r, 0.03, 6, 180)), ringMat);
      m.rotation.set(Math.PI / 2 + (i - 1) * 0.35, 0, i * 0.4);
      core.add(m);
      return m;
    });
    const n = mobile ? 300 : 700;
    const pp = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = rand() * 2 - 1, th = rand() * Math.PI * 2, r = 8 + rand() * 6, s = Math.sqrt(1 - u * u);
      pp.set([r * s * Math.cos(th), r * u * 0.5, r * s * Math.sin(th)], i * 3);
    }
    const hg = track(new THREE.BufferGeometry());
    hg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    const halo = new THREE.Points(hg, track(new THREE.PointsMaterial({ color: COLORS.phosphor, size: 0.09, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })));
    core.add(halo);
    core.userData = { crystal, wire, inner, rings, halo };
  }

  // ───────────────────────── Constellation (the people) ─────────────────────────
  const constellation = new THREE.Group();
  constellation.position.copy(CONSTELLATION_POS);
  scene.add(constellation);
  {
    const n = 64;
    const nodes = [];
    for (let i = 0; i < n; i++) nodes.push(new THREE.Vector3((rand() - 0.5) * 44, (rand() - 0.5) * 16, (rand() - 0.5) * 22));
    const segs = [];
    nodes.forEach((a, i) => {
      const near = nodes.map((b, j) => [a.distanceTo(b), j]).filter(([d, j]) => j !== i && d < 9.5).sort((x, y) => x[0] - y[0]).slice(0, 3);
      near.forEach(([, j]) => { if (j > i) segs.push(a, nodes[j]); });
    });
    const lg = track(new THREE.BufferGeometry().setFromPoints(segs));
    constellation.add(new THREE.LineSegments(lg, track(new THREE.LineBasicMaterial({ color: COLORS.emerald, transparent: true, opacity: 0.28 }))));
    const pg = track(new THREE.BufferGeometry().setFromPoints(nodes));
    const sizes = new Float32Array(n).map(() => 2 + rand() * 4);
    pg.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    constellation.add(new THREE.Points(pg, track(new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */`attribute float aSize; uniform float uTime; varying float vP;
        void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vP = 0.6+0.4*sin(uTime*2.0+position.x); gl_PointSize = aSize*vP*${dpr.toFixed(2)}*(60.0/-mv.z); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: /* glsl */`uniform vec3 uPhosphor; varying float vP; void main(){ float d = length(gl_PointCoord-0.5); if(d>0.5) discard; float a = smoothstep(0.5,0.0,d); gl_FragColor = vec4(uPhosphor*a*vP, a); }`,
    }))));
  }

  // ───────────────────────── Dawn horizon ─────────────────────────
  {
    const g = track(new THREE.PlaneGeometry(1400, 500));
    const m = track(new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, fog: false,
      vertexShader: /* glsl */`varying vec2 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xy; gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader: /* glsl */`
        uniform vec3 uEmerald, uPhosphor, uEmber; uniform float uDawn, uTime; varying vec2 vW;
        void main(){
          float y = vW.y - ${GROUND_Y.toFixed(1)};
          float band = exp(-abs(y)*0.06) * (0.25 + uDawn*1.1);
          vec2 sc = vec2(0.0, -38.0 + uDawn*58.0);
          float d = length(vW - sc);
          float sun = smoothstep(26.0, 24.5, d) * step(0.0, y);
          // the lower half of the sun is sliced by scan bands
          float cut = step(0.4, fract(y*0.16 - uTime*0.08));
          sun *= mix(1.0, cut, step(vW.y, sc.y) * 0.9);
          float glow = exp(-max(d - 24.0, 0.0)*0.04) * uDawn * step(0.0, y);
          vec3 col = uEmerald*band + mix(uEmerald, vec3(0.85,1.0,0.92), 0.55)*sun*uDawn*1.4 + uEmerald*glow*0.7;
          float a = clamp(band + sun*uDawn + glow, 0.0, 1.0) * step(0.0, y + 1.0);
          gl_FragColor = vec4(col, a);
        }`,
    }));
    const plane = new THREE.Mesh(g, m);
    plane.position.set(0, 0, HORIZON_Z);
    scene.add(plane);
  }

  // ───────────────────────── Drifting embers (wrap around camera) ─────────────────────────
  {
    const n = mobile ? 350 : 900;
    const pos = new Float32Array(n * 3).map(() => (rand() - 0.5) * 60);
    const g = track(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = track(new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */`
        uniform float uTime; uniform vec3 uCam; varying float vA;
        void main(){
          vec3 p = position; p.y += uTime*0.9; p.x += sin(uTime*0.3 + position.z)*1.5;
          p = mod(p - uCam + 30.0, 60.0) - 30.0 + uCam;
          vec4 mv = viewMatrix*vec4(p,1.);
          vA = smoothstep(30.0, 4.0, length(p - uCam));
          gl_PointSize = ${(2.2 * dpr).toFixed(2)} * (14.0/-mv.z);
          gl_Position = projectionMatrix*mv;
        }`,
      fragmentShader: /* glsl */`
        uniform vec3 uEmerald, uEmber; uniform float uCorruption; varying float vA;
        void main(){ float d = length(gl_PointCoord-0.5); if(d>0.5) discard; float a = smoothstep(0.5,0.0,d)*vA*0.8;
          gl_FragColor = vec4(mix(uEmerald, uEmber, uCorruption*0.45)*a, a); }`,
    }));
    const pts = new THREE.Points(g, m);
    pts.frustumCulled = false;
    scene.add(pts);
  }

  // ───────────────────────── Post-processing ─────────────────────────
  let composer = null;
  let bloom = null;
  if (!mobile) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.6, 0.38, 0.32);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  // ───────────────────────── Camera direction ─────────────────────────
  const tmpPos = new THREE.Vector3(), tmpLook = new THREE.Vector3();
  const prevPos = new THREE.Vector3(), prevLook = new THREE.Vector3();
  const targetPos = new THREE.Vector3().copy(camera.position), targetLook = new THREE.Vector3(-5.5, 0.2, 0);
  const curLook = targetLook.clone();
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const shotOut = { activeTheme: 0 };
  let fov = 55;
  let time = 0;
  const right = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);

  function resolveShot(chapters, index, p) {
    const ch = chapters[index];
    SHOTS[ch.shot](p, tmpPos, tmpLook, shotOut);
    // blend in from the previous chapter's final frame for a seamless cut
    if (index > 0) {
      const blend = Math.min(1, p / 0.35);
      if (blend < 1) {
        SHOTS[chapters[index - 1].shot](1, prevPos, prevLook, {});
        const b = blend * blend * (3 - 2 * blend);
        tmpPos.lerpVectors(prevPos, tmpPos, b);
        tmpLook.lerpVectors(prevLook, tmpLook, b);
      }
    }
  }

  function setSize(w, h) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (composer) {
      composer.setSize(w, h);
      bloom.resolution.set(w / 2, h / 2);
    }
  }

  return {
    get activeTheme() { return shotOut.activeTheme; },
    setPointer(x, y) { pointer.x = x; pointer.y = y; },
    resize: setSize,
    /**
     * story = { chapters, index, progress (local 0..1), global (0..1), velocity (px/s) }
     */
    update(story, dt) {
      time += dt;
      uniforms.uTime.value = time;
      resolveShot(story.chapters, story.index, story.progress);
      targetPos.copy(tmpPos);
      targetLook.copy(tmpLook);

      // pointer parallax
      const pk = reducedMotion ? 0 : 1;
      pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 3);
      pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 3);
      right.subVectors(targetLook, targetPos).cross(up).normalize();
      targetPos.addScaledVector(right, pointer.sx * 0.9 * pk).addScaledVector(up, -pointer.sy * 0.5 * pk);

      const k = 1 - Math.exp(-dt * (reducedMotion ? 12 : 4.2));
      camera.position.lerp(targetPos, k);
      curLook.lerp(targetLook, k);
      camera.lookAt(curLook);

      const speed = Math.min(Math.abs(story.velocity), 4000);
      const targetFov = (camera.aspect < 0.8 ? 68 : 55) + (reducedMotion ? 0 : speed / 400);
      fov += (targetFov - fov) * Math.min(1, dt * 3);
      camera.fov = fov;
      camera.updateProjectionMatrix();

      // story-wide state: the world heals as the story advances
      const g = story.global;
      uniforms.uCorruption.value = 1 - Math.min(1, Math.max(0, (g - 0.08) / 0.82));
      const shot = story.chapters[story.index].shot;
      const cityTarget = shot === 'orbit' ? 0 : shot === 'descent' ? Math.max(0, (story.progress - 0.35) / 0.65) : 1;
      uniforms.uCity.value += (cityTarget - uniforms.uCity.value) * Math.min(1, dt * 3);
      cityMesh.visible = uniforms.uCity.value > 0.01;
      uniforms.uDawn.value = story.chapters[story.index].shot === 'dawn' ? story.progress : story.chapters[story.index].shot === 'horizon' ? story.progress * 0.25 : 0;

      // object animation
      stars.position.copy(camera.position);
      planet.rotation.y = time * 0.03 + g * 2.2;
      planet.userData.belt.rotation.y = time * 0.05;
      const s = sentinel.userData;
      s.eye.lookAt(camera.position);
      s.shell.rotation.y = time * 0.15;
      s.shell.rotation.x = time * 0.07;
      s.rings.forEach((r, i) => { r.rotation.z = time * (0.25 + i * 0.12) * (i % 2 ? -1 : 1); });
      s.beam.rotation.z = Math.sin(time * 0.4) * 0.25;

      const active = story.chapters[story.index].shot === 'monoliths' ? shotOut.activeTheme : -1;
      monoliths.forEach((m, i) => {
        const target = i === active ? 1 : 0;
        m.userData.glow += (target - m.userData.glow) * Math.min(1, dt * 4);
        m.userData.lineMat.opacity = 0.35 + m.userData.glow * 0.65;
        m.userData.stripMat.opacity = 0.25 + m.userData.glow * 0.75;
        m.position.y = GROUND_Y + m.userData.glow * 0.8 + Math.sin(time + i) * 0.08;
      });

      tunnel.children.forEach((c, i) => { if (c.isLine) c.rotation.z = i * 0.06 + time * 0.1 * (i % 2 ? 1 : -1); });
      tunnel.userData.streaks.material.uniforms.uFlow.value = time * 6 + (story.chapters[story.index].shot === 'tunnel' ? story.progress * 220 : 0);

      const cd = core.userData;
      const coreEnergy = story.chapters[story.index].shot === 'core' ? story.progress : story.chapters[story.index].shot === 'coreOrbit' ? 1 : 0.2;
      core.rotation.y = time * (0.2 + coreEnergy * 0.5);
      cd.inner.scale.setScalar(0.8 + coreEnergy * 0.6 + Math.sin(time * 4) * 0.05);
      cd.rings.forEach((r, i) => { r.rotation.z += dt * (0.3 + i * 0.2) * (i % 2 ? -1 : 1); });
      cd.halo.rotation.y = -time * 0.05;

      constellation.rotation.y = Math.sin(time * 0.1) * 0.1;

      if (composer) composer.render(dt);
      else renderer.render(scene, camera);
    },
    dispose() {
      disposables.forEach((d) => d.dispose && d.dispose());
      composer && composer.dispose();
      renderer.dispose();
    },
  };
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}
