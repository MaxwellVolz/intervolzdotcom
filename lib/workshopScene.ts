// The print bed on /workshop/: a small three.js scene driven by setters, so the
// React side only holds the controls. Everything is in mm. The models are Z up
// and three.js is Y up, so `world` is tipped over once and the rest is Z up.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BED_MM, bedScale, type Model } from './workshop.ts';

const PRINT_SECONDS = 9;
const TANGLE_SECONDS = 3.2;
const FAIL_AT = 0.38;
const DONE = 1e6;

export type SceneEvents = {
  /** 0 to 1 while printing or scrubbing. */
  onProgress: (p: number) => void;
  onDone: () => void;
  onFailed: () => void;
};

// A soft round falloff, drawn once: cheaper than a bloom pass and enough here.
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,0.9)');
  r.addColorStop(0.18, 'rgba(255,255,255,0.35)');
  r.addColorStop(0.5, 'rgba(255,255,255,0.08)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createScene(host: HTMLElement, events: SceneEvents) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.style.display = 'block';
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 4000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enableZoom = false; // the wheel belongs to the page
  controls.enablePan = false;
  controls.maxPolarAngle = Math.PI / 2 - 0.02;
  // Sideways drags turn the model, up and down still scrolls a phone.
  renderer.domElement.style.touchAction = 'pan-y';

  const sky = new THREE.HemisphereLight('#ffffff', '#3b3b46', 1.5);
  const key = new THREE.DirectionalLight('#fff4e4', 2.4);
  key.position.set(-160, 320, 240);
  const rim = new THREE.DirectionalLight('#7ef0c8', 0.9);
  rim.position.set(240, 90, -220);
  scene.add(sky, key, rim);

  const world = new THREE.Group();
  world.rotation.x = -Math.PI / 2;
  scene.add(world);

  /* ---------------------------------------------------------------- bed */
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(BED_MM, BED_MM, 3),
    new THREE.MeshStandardMaterial({ color: '#1f1f25', roughness: 0.85 })
  );
  plate.position.z = -1.7;
  const grid = new THREE.GridHelper(BED_MM, 22, '#34d399', '#3f3f46');
  grid.rotation.x = Math.PI / 2;
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.45;
  world.add(plate, grid);

  /* ------------------------------------------------------------- nozzle */
  const head = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({
    color: '#d6a24a',
    metalness: 0.6,
    roughness: 0.35,
  });
  const tip = new THREE.Mesh(new THREE.ConeGeometry(3.4, 7, 20), metal);
  tip.rotation.x = -Math.PI / 2;
  tip.position.z = 3.6;
  const block = new THREE.Mesh(
    new THREE.BoxGeometry(15, 13, 13),
    new THREE.MeshStandardMaterial({ color: '#52525b', roughness: 0.6 })
  );
  block.position.z = 13.5;
  head.add(tip, block);
  const rail = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 1.6, BED_MM + 24, 12),
    new THREE.MeshStandardMaterial({ color: '#8b8b95', roughness: 0.4 })
  );
  rail.rotation.z = Math.PI / 2;
  world.add(head, rail);

  /* -------------------------------------------------------------- light */
  // The LED in the ornaments. Coit Tower is open from the base to the arcade,
  // so its lamp sits behind the windows and casts their real shadows on the
  // bed; the shadow map is only redrawn when something moves.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const lamp = new THREE.PointLight('#ffb45e', 0, 0, 1);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  lamp.shadow.camera.near = 2;
  lamp.shadow.camera.far = 420;
  lamp.shadow.bias = -0.004;
  lamp.shadow.radius = 3;
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0,
    })
  );
  world.add(lamp, halo);
  plate.receiveShadow = true;

  /* -------------------------------------------------------------- model */
  // One pair of uniforms for every part: the height printed so far, and how
  // brightly the newest layer glows.
  const cut = { value: DONE };
  const glow = { value: 0 };
  // How lit the plastic is, in what colour, from what height, fading over how far.
  const lit = { value: 0 };
  const tint = { value: new THREE.Color('#ffb45e') };
  const lens = { value: new THREE.Vector2(0, 1) };

  function plastic(color: string, ghost = false) {
    const m = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.62,
      side: THREE.DoubleSide,
      transparent: ghost,
      opacity: ghost ? 0.07 : 1,
      depthWrite: !ghost,
    });
    m.onBeforeCompile = (s) => {
      s.uniforms.uCut = cut;
      s.uniforms.uGlow = glow;
      s.uniforms.uLit = lit;
      s.uniforms.uTint = tint;
      s.uniforms.uLens = lens;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vH;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvH = (modelMatrix * vec4(position, 1.0)).y;'
        );
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying float vH;\nuniform float uCut;\nuniform float uGlow;\nuniform float uLit;\nuniform vec3 uTint;\nuniform vec2 uLens;'
        )
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>\nif (vH ${ghost ? '<' : '>'} uCut) discard;`
        )
        .replace(
          '#include <emissivemap_fragment>',
          ghost
            ? '#include <emissivemap_fragment>'
            : '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.42, 0.08) * uGlow * smoothstep(uCut - 1.6, uCut, vH);\ntotalEmissiveRadiance += uTint * uLit * exp(-abs(vH - uLens.x) / uLens.y);'
        );
    };
    m.customProgramCacheKey = () => (ghost ? 'ghost' : 'plastic');
    return m;
  }
  const ghostMaterial = plastic('#a7f3d0', true);

  type Placed = {
    mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
    ghost: THREE.Mesh;
    color: string;
    led: boolean;
    move: THREE.Vector3;
  };
  let group: THREE.Group | null = null;
  let placed: Placed[] = [];
  let height = 1;
  let radius = 100;
  let headSize = 1;
  let sink = 0; // how far the lowest part drops, so the rest can lift instead
  let rise = 0; // how far the highest part lifts when pulled apart
  let swayAt = 0;
  // Points on the model sorted by height, for the nozzle to chase.
  let trail: Float32Array = new Float32Array(0);
  let tangle: THREE.Mesh | null = null;
  let filament: string | null = null;
  let spread = 0;
  let fixture: { lens: number; reach: number; windows?: number } | null = null;
  let wanted = true; // the switch
  let power = 0; // 0 to 1, chasing the switch
  let party = false;
  let modelScale = 1;

  let mode: 'idle' | 'printing' | 'tangling' = 'idle';
  let progress = 1;
  let failing = false;
  let tangleAt = 0;

  function clearTangle() {
    if (!tangle) return;
    world.remove(tangle);
    tangle.geometry.dispose();
    (tangle.material as THREE.Material).dispose();
    tangle = null;
  }

  function clearModel() {
    clearTangle();
    for (const p of placed) {
      p.mesh.geometry.dispose();
      p.mesh.material.dispose();
    }
    placed = [];
    if (group) world.remove(group);
    group = null;
  }

  function show(model: Model, bin: ArrayBuffer) {
    clearModel();
    const scale = bedScale(model.size);
    const points: number[][] = [];
    group = new THREE.Group();
    group.scale.setScalar(scale);
    modelScale = scale;
    fixture = model.light ?? null;
    power = 0;
    for (const p of model.parts) {
      const q = new Uint16Array(bin, p.v, p.vn * 3);
      const xyz = new Float32Array(q.length);
      for (let i = 0; i < q.length; i++) {
        xyz[i] = model.lo[i % 3] + q[i] * model.step;
      }
      const stride = Math.max(1, Math.floor(p.vn / 400));
      for (let i = 0; i < p.vn; i += stride) {
        points.push([xyz[i * 3], xyz[i * 3 + 1], xyz[i * 3 + 2]]);
      }
      const raw = new THREE.BufferGeometry();
      raw.setAttribute('position', new THREE.BufferAttribute(xyz, 3));
      raw.setIndex(
        new THREE.BufferAttribute(new Uint16Array(bin, p.f, p.fn * 3), 1)
      );
      const geometry = toCreasedNormals(raw, 0.66);
      raw.dispose();
      const mesh = new THREE.Mesh(
        geometry,
        plastic((!p.led && filament) || p.color)
      );
      const ghost = new THREE.Mesh(geometry, ghostMaterial);
      mesh.castShadow = !p.led; // the lens would shade its own light
      mesh.receiveShadow = true;
      group.add(mesh, ghost);
      placed.push({
        mesh,
        ghost,
        color: p.color,
        led: !!p.led,
        move: new THREE.Vector3(...(p.explode ?? [0, 0, 0])),
      });
    }
    world.add(group);
    points.sort((a, b) => a[2] - b[2]);
    trail = new Float32Array(points.flat().map((x) => x * scale));
    height = model.size[2] * scale;
    const drops = placed.map((p) => p.move.z);
    sink = Math.max(0, -Math.min(...drops)) * scale;
    rise = Math.max(0, ...drops) * scale + sink;

    const [w, d] = [model.size[0] * scale, model.size[1] * scale];
    const flat = height < 0.2 * Math.max(w, d);
    controls.target.set(0, height * 0.46, 0);
    const el = flat ? 0.86 : 0.36;
    radius = Math.max(Math.hypot(w, d) / 2, 30);
    // A full-size printhead would hide a fridge magnet.
    headSize = THREE.MathUtils.clamp(radius / 70, 0.4, 1);
    head.scale.setScalar(headSize);
    rail.scale.set(headSize, 1, headSize);
    swayAt = 0;
    camera.position
      .set(Math.cos(el) * 0.42, Math.sin(el), Math.cos(el) * 0.9)
      .normalize()
      .multiplyScalar(distance())
      .add(controls.target);
    controls.update();
    setSpread(spread);
    finish();
  }

  // Far enough back that the whole model fits, on a wide screen or a phone,
  // with room for the parts to move when it is pulled apart.
  function distance() {
    const tall = height * 0.5 + radius * 0.55;
    const wide = radius / camera.aspect;
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    return (Math.max(tall, wide) * 1.12) / half + radius * 0.4;
  }

  function reframe() {
    camera.position.sub(controls.target);
    controls.target.y = height * 0.46 + spread * rise * 0.45;
    camera.position
      .setLength(distance() + spread * (radius * 0.6 + rise * 2.1))
      .add(controls.target);
  }

  function setSpread(t: number) {
    spread = t;
    if (group) group.position.z = t * sink;
    renderer.shadowMap.needsUpdate = true;
    reframe();
    for (const p of placed) {
      p.mesh.position.copy(p.move).multiplyScalar(t);
      p.ghost.position.copy(p.mesh.position);
    }
  }

  function setFilament(color: string | null) {
    filament = color;
    for (const p of placed) {
      if (!p.led) p.mesh.material.color.set(color ?? p.color);
    }
  }

  function setProgress(p: number) {
    progress = THREE.MathUtils.clamp(p, 0, 1);
    const whole = progress >= 1;
    cut.value = whole ? DONE : Math.max(0.02, progress * height);
    for (const x of placed) x.ghost.visible = !whole;
    head.visible = rail.visible = !whole;
    if (!whole) aim(performance.now() / 1000);
  }

  // The nozzle hops between real points of the model near the current height,
  // in order of angle, which reads as tracing the outline.
  function aim(t: number) {
    const n = trail.length / 3;
    if (!n) return;
    const z = progress * height;
    let lo = 0;
    let hi = n;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (trail[mid * 3 + 2] < z) lo = mid + 1;
      else hi = mid;
    }
    const from = Math.max(0, Math.min(lo - 12, n - 24));
    const near = [];
    for (let i = from; i < Math.min(n, from + 24); i++) {
      near.push([trail[i * 3], trail[i * 3 + 1]]);
    }
    near.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
    const at = (t * 26) % near.length;
    const a = near[Math.floor(at)];
    const b = near[(Math.floor(at) + 1) % near.length];
    const k = at % 1;
    head.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, z);
    rail.position.set(0, head.position.y, z + 13.5 * headSize);
  }

  function finish() {
    mode = 'idle';
    failing = false;
    glow.value = 0;
    setProgress(1);
  }

  function print(fail = false) {
    clearTangle();
    setSpread(0);
    failing = fail;
    mode = 'printing';
    glow.value = 1.6;
    setProgress(0);
  }

  function scrub(p: number) {
    clearTangle();
    mode = 'idle';
    failing = false;
    glow.value = p < 1 ? 0.8 : 0;
    setProgress(p);
  }

  function setLight(on: boolean, color: string) {
    wanted = on;
    party = color === 'party';
    if (!party) tint.value.set(color);
  }

  // The room dims as the lamp comes up. Pulled apart, the LED leaves the tower
  // and lights only itself and what is next to it.
  function shine(dt: number, t: number) {
    const on = fixture && wanted && mode === 'idle' && progress >= 1 ? 1 : 0;
    power += (on - power) * Math.min(1, dt * (on ? 2.6 : 6));
    if (Math.abs(on - power) < 0.002) power = on;
    if (party) tint.value.setHSL((t * 0.12) % 1, 0.85, 0.6);
    // A loose battery contact, just for the first moment.
    const flicker =
      !still && on && power < 0.75 && Math.sin(t * 61) > 0.35 ? 0.25 : 1;
    const p = power * flicker;
    const inside = 1 - Math.min(1, spread * 4);
    sky.intensity = 1.5 - 1.32 * power;
    key.intensity = 2.4 - 2.2 * power;
    rim.intensity = 0.9 - 0.6 * power;
    lamp.visible = halo.visible = p > 0;
    if (!fixture) return;
    const led = placed.find((x) => x.led)!;
    led.mesh.material.emissive.copy(tint.value).multiplyScalar(p * 1.6);
    const loose = (fixture.lens + led.move.z * spread) * modelScale;
    const home = (fixture.windows ?? fixture.lens) * modelScale;
    const z = loose + (home - loose) * inside + spread * sink;
    lens.value.set(fixture.lens * modelScale, fixture.reach * modelScale);
    lit.value = p * inside * 0.55;
    lamp.position.set(0, 0, z);
    lamp.color.copy(tint.value);
    lamp.intensity = p * (fixture.windows ? 260 : 90);
    halo.position.set(0, 0, z);
    halo.scale.setScalar(height * (fixture.windows ? 1.25 : 0.95));
    halo.material.color.copy(tint.value);
    halo.material.opacity = p * 0.42;
  }

  // What happens when the first layer lets go.
  function spaghetti() {
    const pts: THREE.Vector3[] = [];
    const p = head.position.clone();
    let heading = Math.random() * 7;
    let turn = 0;
    for (let i = 0; i < 420; i++) {
      turn = turn * 0.9 + (Math.random() - 0.5) * 0.5;
      heading += turn;
      const pull = Math.hypot(p.x, p.y) > 55 ? 0.12 : 0;
      p.x += Math.cos(heading) * 5 - p.x * pull;
      p.y += Math.sin(heading) * 5 - p.y * pull;
      const pile = (i / 420) * 34 * Math.exp(-Math.hypot(p.x, p.y) / 60);
      p.z += (1.2 + pile + Math.random() * 9 - p.z) * 0.22;
      pts.push(p.clone());
    }
    const geometry = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts),
      1600,
      0.85,
      5
    );
    geometry.setDrawRange(0, 0);
    tangle = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        color: placed[0]?.mesh.material.color ?? '#ff7a45',
        roughness: 0.55,
      })
    );
    tangle.userData.path = pts;
    world.add(tangle);
    mode = 'tangling';
    tangleAt = 0;
  }

  /* --------------------------------------------------------------- loop */
  let last = 0;
  let raf = 0;
  let running = false;

  function frame(ms: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (ms - last) / 1000);
    last = ms;
    if (mode === 'printing') {
      setProgress(progress + dt / PRINT_SECONDS);
      if (failing && progress >= FAIL_AT) {
        failing = false;
        glow.value = 0;
        spaghetti();
      } else if (progress >= 1) {
        finish();
        events.onProgress(1);
        events.onDone();
      } else {
        events.onProgress(progress);
      }
    } else if (mode === 'tangling' && tangle) {
      tangleAt = Math.min(1, tangleAt + dt / TANGLE_SECONDS);
      const g = tangle.geometry;
      g.setDrawRange(0, Math.floor((g.index!.count / 3) * tangleAt) * 3);
      const path = tangle.userData.path as THREE.Vector3[];
      const at =
        path[Math.min(path.length - 1, Math.floor(tangleAt * path.length))];
      head.position.set(at.x, at.y, Math.max(at.z, progress * height));
      rail.position.set(0, at.y, head.position.z + 13.5 * headSize);
      if (tangleAt >= 1) {
        mode = 'idle';
        events.onFailed();
      }
    }
    shine(dt, ms / 1000);
    // Sway instead of spinning: a row of dolls seen end-on is one doll.
    if (controls.autoRotate) {
      swayAt += dt;
      controls.autoRotateSpeed = 2.2 * Math.cos(swayAt * 0.45);
    }
    controls.update();
    renderer.render(scene, camera);
  }

  function run(on: boolean) {
    if (on === running) return;
    running = on;
    if (on) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else {
      cancelAnimationFrame(raf);
    }
  }

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    reframe();
  });
  resize.observe(host);

  // Off screen or in a background tab: stop drawing.
  const seen = new IntersectionObserver(([e]) => run(e.isIntersecting));
  seen.observe(host);

  controls.autoRotate = !still;
  const stopSpin = () => {
    controls.autoRotate = false;
  };
  controls.addEventListener('start', stopSpin);

  head.visible = rail.visible = false;

  return {
    show,
    print,
    scrub,
    setFilament,
    setSpread,
    setLight,
    dispose() {
      run(false);
      seen.disconnect();
      resize.disconnect();
      controls.dispose();
      clearModel();
      ghostMaterial.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        if (m.material) (m.material as THREE.Material).dispose();
      });
      halo.material.map?.dispose();
      halo.material.dispose();
      lamp.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

export type WorkshopScene = ReturnType<typeof createScene>;
