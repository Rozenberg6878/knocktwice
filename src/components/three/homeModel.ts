/**
 * A small 3D model of a home whose equipment can change live: cameras,
 * floodlights, doorbells, solar panels and an alarm appear and disappear as
 * quantities change. Built only from simple shapes in the brand palette.
 *
 * Framework-free: the React wrapper (HomeModel3D.tsx) imports three.js lazily
 * and passes it in, so three.js only downloads when a model is near view.
 */
import type * as T from 'three';

type Three = typeof import('three');

export type ModelQty = {
  outdoorCamera?: number;
  indoorCamera?: number;
  floodlightCamera?: number;
  doorbell?: number;
  chime?: number;
  solarPanel?: number;
  alarmKit?: number;
  contactSensor?: number;
  motionSensor?: number;
  keypad?: number;
};

export type Framing = 'house' | 'door' | 'driveway';

export type HomeModel = {
  setQty: (q: ModelQty) => void;
  dispose: () => void;
};

const C = {
  ink: 0x1d1b19,
  ink2: 0x282522,
  ink3: 0x3a3631,
  ivory: 0xf2ebdf,
  brass: 0xa8894f,
  brassLight: 0xd2b77f,
  glass: 0x15130f,
};

/** How many of each item the model can show; the rest are listed in text. */
export const SHOWN = { outdoorCamera: 8, indoorCamera: 3, floodlightCamera: 2, doorbell: 3, solarPanel: 8, windows: 8 } as const;

/** target is in model space; it follows the model as it turns. sway = how far it turns. */
const FRAMES: Record<Framing, { target: [number, number, number]; dist: number; narrowDist: number; dir: [number, number, number]; base: number; sway: number }> = {
  house: { target: [0.2, 0.8, 0.4], dist: 23.5, narrowDist: 21.5, dir: [9, 8.5, 13], base: -0.35, sway: 0.55 },
  door: { target: [-0.25, 1.25, 1.8], dist: 10.5, narrowDist: 11, dir: [4, 3, 13], base: -0.2, sway: 0.3 },
  driveway: { target: [1.8, 1.4, 1.6], dist: 19.5, narrowDist: 19, dir: [8, 7, 13], base: -0.15, sway: 0.35 },
};

export function createHomeModel(
  THREE: Three,
  el: HTMLElement,
  opts: { framing?: Framing; interactive?: boolean; onReady?: () => void } = {},
): HomeModel {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = FRAMES[opts.framing ?? 'house'];

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .8s ease;touch-action:pan-y';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight(0xfff3df, 0x2a2622, 1.25));
  const sun = new THREE.DirectionalLight(0xffe2b8, 2.4);
  sun.position.set(6, 9, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  sun.shadow.bias = -0.0015;
  scene.add(sun);

  const mat = (color: number, extra: T.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...extra });
  const m = {
    wall: mat(C.ivory),
    roof: mat(C.ink3, { roughness: 0.7 }),
    trim: mat(C.ink),
    ground: mat(C.ink2, { roughness: 1 }),
    lawn: mat(0x2f2c27, { roughness: 1 }),
    drive: mat(0x46413a, { roughness: 0.95 }),
    window: mat(C.glass, { roughness: 0.25, metalness: 0.2 }),
    lit: new THREE.MeshStandardMaterial({ color: 0x3b2f1c, emissive: C.brassLight, emissiveIntensity: 0.55, roughness: 0.4 }),
    camBody: mat(0xf7f3ec, { roughness: 0.4 }),
    lens: mat(C.ink, { roughness: 0.15, metalness: 0.4 }),
    brass: mat(C.brass, { roughness: 0.35, metalness: 0.6 }),
    car: mat(0x8c857a, { roughness: 0.3, metalness: 0.35 }),
    tree: mat(0x4a4a3a, { roughness: 1, flatShading: true }),
    solar: mat(0x1c2230, { roughness: 0.2, metalness: 0.5 }),
    glow: new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffe6b8, emissiveIntensity: 1.2 }),
  };

  const shadowy = <O extends T.Object3D>(o: O) => {
    o.traverse((c) => {
      if ((c as T.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    return o;
  };
  const box = (w: number, h: number, d: number, material: T.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    return shadowy(mesh);
  };
  const gable = (w: number, h: number, d: number, overhang = 0.25) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 - overhang, 0);
    s.lineTo(0, h);
    s.lineTo(w / 2 + overhang, 0);
    s.lineTo(-w / 2 - overhang, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: d + overhang * 2, bevelEnabled: false });
    g.translate(0, 0, -(d + overhang * 2) / 2);
    return shadowy(new THREE.Mesh(g, m.roof));
  };

  const world = new THREE.Group();
  scene.add(world);

  // ground ------------------------------------------------------------------
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.4, 0.3, 64), m.ground);
  plinth.position.y = -0.15;
  plinth.receiveShadow = true;
  world.add(plinth);
  const lawn = new THREE.Mesh(new THREE.CircleGeometry(6.9, 64), m.lawn);
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = 0.005;
  lawn.receiveShadow = true;
  world.add(lawn);
  for (const [w, d, x, z] of [
    [2.6, 4.2, 3.3, 3.6],
    [0.9, 3.2, -0.6, 3.9],
  ] as const) {
    const p = box(w, 0.02, d, m.drive, x, 0.02, z);
    p.castShadow = false;
    world.add(p);
  }

  // house -------------------------------------------------------------------
  const house = new THREE.Group();
  house.add(box(5, 3.4, 3.6, m.wall, -0.6, 1.7, 0));
  const roof = gable(5, 1.6, 3.6);
  roof.position.set(-0.6, 3.4, 0);
  house.add(roof);
  house.add(box(0.5, 1.2, 0.5, m.wall, 0.8, 4.3, -0.6));
  house.add(box(5.4, 0.08, 4.0, m.trim, -0.6, 3.42, 0));
  house.add(box(2.6, 2, 3.2, m.wall, 3.3, 1, -0.2));
  const groof = gable(2.6, 0.7, 3.2, 0.15);
  groof.position.set(3.3, 2, -0.2);
  house.add(groof);
  house.add(box(2.1, 1.6, 0.05, m.trim, 3.3, 0.8, 1.42));
  for (let i = 1; i < 4; i++) house.add(box(2.1, 0.02, 0.07, m.wall, 3.3, i * 0.4, 1.45));

  const front = 1.81;
  type Win = { x: number; y: number; z: number; w: number; h: number; ry: number };
  const windows: Win[] = [
    { x: -2.3, y: 2.55, z: front, w: 0.8, h: 0.9, ry: 0 },
    { x: -0.6, y: 2.55, z: front, w: 0.8, h: 0.9, ry: 0 },
    { x: 1.1, y: 2.55, z: front, w: 0.8, h: 0.9, ry: 0 },
    { x: -2.3, y: 1.05, z: front, w: 1.1, h: 0.9, ry: 0 },
    { x: 1.1, y: 1.05, z: front, w: 1.1, h: 0.9, ry: 0 },
    { x: -1.6, y: 2.55, z: -front, w: 0.8, h: 0.9, ry: Math.PI },
    { x: 0.4, y: 2.55, z: -front, w: 0.8, h: 0.9, ry: Math.PI },
    { x: -1.6, y: 1.05, z: -front, w: 1.1, h: 0.9, ry: Math.PI },
  ];
  const litWindows = new Set([1, 3, 6]);
  windows.forEach((wd, i) => {
    const g = new THREE.Group();
    g.add(box(wd.w + 0.14, wd.h + 0.14, 0.04, m.trim));
    g.add(box(wd.w, wd.h, 0.05, litWindows.has(i) ? m.lit : m.window, 0, 0, 0.01));
    g.position.set(wd.x, wd.y, wd.z);
    g.rotation.y = wd.ry;
    house.add(g);
  });
  house.add(box(0.9, 1.75, 0.06, m.trim, -0.6, 0.88, front + 0.01));
  house.add(box(0.06, 0.06, 0.06, m.brass, -0.33, 0.9, front + 0.06));
  house.add(box(1.4, 0.12, 0.6, m.drive, -0.6, 0.06, 2.1));
  house.add(box(0.9, 1.75, 0.06, m.trim, 0.6, 0.88, -front - 0.01)); // back door
  world.add(house);

  // car, trees ---------------------------------------------------------------
  const car = new THREE.Group();
  car.add(box(1.5, 0.45, 2.7, m.car, 0, 0.42, 0));
  car.add(box(1.3, 0.38, 1.4, m.car, 0, 0.82, -0.15));
  car.add(box(1.32, 0.28, 1.2, m.window, 0, 0.84, -0.15));
  for (const [x, z] of [[-0.72, 0.85], [0.72, 0.85], [-0.72, -0.85], [0.72, -0.85]] as const) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 20), m.trim);
    w.rotation.z = Math.PI / 2;
    w.position.set(x, 0.24, z);
    car.add(shadowy(w));
  }
  car.add(box(0.3, 0.08, 0.02, m.brass, -0.45, 0.5, 1.36));
  car.add(box(0.3, 0.08, 0.02, m.brass, 0.45, 0.5, 1.36));
  car.position.set(3.3, 0, 3.6);
  world.add(car);

  const tree = (x: number, z: number, s = 1) => {
    const g = new THREE.Group();
    g.add(box(0.14 * s, 0.9 * s, 0.14 * s, m.trim, 0, 0.45 * s, 0));
    const top = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75 * s, 0), m.tree);
    top.position.y = 1.45 * s;
    g.add(shadowy(top));
    g.position.set(x, 0, z);
    g.rotation.y = x * 3.1;
    world.add(g);
  };
  tree(-4.6, -2.6, 1.3);
  tree(-5.2, 1.6, 1);
  tree(5.6, -2.6, 1.1);
  [-2.4, -1.6, 0.4, 1.2].forEach((x) => {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), m.tree);
    s.position.set(x, 0.22, 2.25);
    s.scale.y = 0.75;
    world.add(shadowy(s));
  });

  // equipment ----------------------------------------------------------------
  /** Everything that can appear: grows in/out towards `target`. */
  type Piece = { obj: T.Object3D; target: number; v: number; fades: T.Material[]; fadeMax: number[] };
  const pieces: Piece[] = [];
  const piece = (obj: T.Object3D, fades: T.Material[] = []): Piece => {
    obj.scale.setScalar(0.0001);
    obj.visible = false;
    const p: Piece = { obj, target: 0, v: 0, fades, fadeMax: fades.map((f) => f.opacity) };
    pieces.push(p);
    world.add(obj);
    return p;
  };

  const edgeMat = new THREE.LineBasicMaterial({ color: C.brassLight, transparent: true, opacity: 0.22 });
  const viewCone = (reach: number, color: number, opacity: number) => {
    const g = new THREE.Group();
    const cone = new THREE.ConeGeometry(reach * 0.55, reach, 32, 1, true).translate(0, -reach / 2, 0).rotateX(-Math.PI / 2);
    const coneMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(cone, coneMat);
    mesh.scale.set(1, 0.55, 1);
    g.add(mesh);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(reach * 0.55, reach, 4, 1, true).translate(0, -reach / 2, 0).rotateX(-Math.PI / 2)), edgeMat.clone());
    edges.scale.set(1, 0.55, 1);
    edges.rotation.z = Math.PI / 4;
    g.add(edges);
    return { g, mats: [coneMat, edges.material as T.Material] };
  };

  type Sweeper = { mount: T.Object3D; base: number; phase: number };
  const sweepers: Sweeper[] = [];
  const cameraUnit = (x: number, y: number, z: number, yaw: number, pitch: number, reach: number, flood = false) => {
    const mount = new THREE.Group();
    mount.position.set(x, y, z);
    mount.rotation.y = yaw;
    const pivot = new THREE.Group();
    pivot.rotation.x = pitch;
    mount.add(pivot);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.3, 6, 16), m.camBody);
    body.rotation.x = Math.PI / 2;
    body.position.z = 0.2;
    pivot.add(shadowy(body));
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20), m.lens);
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.43;
    pivot.add(lens);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.01, 8, 24), m.brass);
    ring.position.z = 0.435;
    pivot.add(ring);
    mount.add(box(0.05, 0.05, 0.18, m.trim, 0, 0, 0.06));
    if (flood) {
      // a light bar above the camera, and a wide warm wash of light
      const bar = box(0.5, 0.1, 0.12, m.trim, 0, 0.2, 0.12);
      mount.add(bar);
      mount.add(box(0.44, 0.04, 0.02, m.glow, 0, 0.18, 0.19));
    }
    const cone = flood ? viewCone(reach * 1.15, 0xfff0d0, 0.13) : viewCone(reach, C.brassLight, 0.09);
    cone.g.position.z = 0.44;
    pivot.add(cone.g);
    sweepers.push({ mount, base: yaw, phase: sweepers.length * 1.7 });
    return piece(mount, cone.mats);
  };

  // outdoor camera slots, in the order they fill up (2 = the driveway pair)
  const outdoor = [
    [1.85, 3.2, 1.75, 0.1, 0.62, 3.8],
    [4.55, 1.85, 1.35, 0.35, 0.42, 3.2],
    [-3.05, 3.2, 1.75, -0.55, 0.6, 3.8],
    [-3.05, 3.2, -1.75, -2.4, 0.6, 3.8],
    [4.55, 1.85, -1.75, 2.5, 0.45, 3.2],
    [-3.15, 2.2, 0, -1.57, 0.45, 3.4],
    [-0.6, 3.2, -1.85, Math.PI, 0.6, 3.6],
    [-1.6, 2.2, 1.85, -0.15, 0.4, 3.0],
  ].map(([x, y, z, yaw, pitch, reach]) => cameraUnit(x, y, z, yaw, pitch, reach));

  const flood = [
    [1.85, 3.0, -1.75, 2.4, 0.7, 3.6],
    [-3.05, 2.6, -0.9, -1.9, 0.6, 3.4],
  ].map(([x, y, z, yaw, pitch, reach]) => cameraUnit(x, y, z, yaw, pitch, reach, true));

  // solar panels: one beside each of the first outdoor cameras
  const solar = outdoor.map((p) => {
    const g = new THREE.Group();
    const src = p.obj;
    g.position.copy(src.position).add(new THREE.Vector3(0, 0.38, 0));
    g.rotation.y = src.rotation.y;
    const panel = box(0.42, 0.03, 0.3, m.solar);
    panel.rotation.x = -0.6;
    panel.position.z = 0.12;
    g.add(panel);
    g.add(box(0.03, 0.03, 0.14, m.trim, 0, -0.06, 0.04));
    return piece(g);
  });

  // indoor cameras sit on the sills of lit windows
  const indoor = [1, 3, 6].map((wi) => {
    const wd = windows[wi];
    const g = new THREE.Group();
    g.add(box(0.2, 0.2, 0.16, m.camBody, 0, 0.1, 0));
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 16), m.lens);
    l.rotation.x = Math.PI / 2;
    l.position.set(0, 0.11, 0.085);
    g.add(l);
    g.add(box(0.1, 0.02, 0.1, m.trim, 0, -0.01, 0));
    g.position.set(wd.x + 0.22 * (wd.ry ? -1 : 1), wd.y - wd.h / 2 + 0.02, wd.z + (wd.ry ? -0.08 : 0.08));
    g.rotation.y = wd.ry;
    return piece(g);
  });

  // doorbells: front door, garage side, back door, each with a pulse ring
  const pulses: { ring: T.Mesh; mat: T.MeshBasicMaterial; owner: Piece; phase: number }[] = [];
  const doorbell = [
    [0.02, 1.1, front + 0.03, 0],
    [2.12, 1.0, 1.43, 0],
    [1.22, 1.1, -front - 0.03, Math.PI],
  ].map(([x, y, z, ry], i) => {
    const g = new THREE.Group();
    g.add(box(0.14, 0.32, 0.06, m.trim));
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 24), new THREE.MeshStandardMaterial({ color: C.brassLight, emissive: C.brassLight, emissiveIntensity: 1 }));
    r.position.set(0, -0.06, 0.035);
    g.add(r);
    g.position.set(x, y, z);
    g.rotation.y = ry;
    const owner = piece(g);
    const pm = new THREE.MeshBasicMaterial({ color: C.brassLight, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.24, 48), pm);
    ring.position.set(x, y, z + (ry ? -0.05 : 0.05));
    ring.rotation.y = ry;
    world.add(ring);
    pulses.push({ ring, mat: pm, owner, phase: i * 0.8 });
    return owner;
  });

  // alarm: brass contact sensors on window frames, keypad glow by the door,
  // and a ring of light round the lot while it's armed
  const contacts = windows.map((wd) => {
    const g = new THREE.Group();
    g.add(box(0.05, 0.16, 0.04, m.brass, wd.w / 2 + 0.1, 0, 0.04));
    g.add(box(0.05, 0.08, 0.04, m.brass, wd.w / 2 + 0.1, 0.14, 0.04));
    g.position.set(wd.x, wd.y, wd.z);
    g.rotation.y = wd.ry;
    return piece(g);
  });
  const perimeterMat = new THREE.MeshBasicMaterial({ color: C.brassLight, transparent: true, opacity: 0.6, depthWrite: false });
  const perimeter = new THREE.Mesh(new THREE.TorusGeometry(7.05, 0.025, 6, 160), perimeterMat);
  perimeter.rotation.x = Math.PI / 2;
  perimeter.position.y = 0.04;
  const alarm = piece(perimeter, [perimeterMat]);

  const setCount = (list: Piece[], n: number) => list.forEach((p, i) => (p.target = i < n ? 1 : 0));

  const setQty = (q: ModelQty) => {
    const outdoorN = q.outdoorCamera ?? 0;
    setCount(outdoor, outdoorN);
    setCount(flood, q.floodlightCamera ?? 0);
    setCount(indoor, q.indoorCamera ?? 0);
    setCount(doorbell, q.doorbell ?? 0);
    setCount(solar, Math.min(q.solarPanel ?? 0, outdoorN));
    const alarmOn = (q.alarmKit ?? 0) > 0;
    setCount(contacts, alarmOn ? 4 + (q.contactSensor ?? 0) : 0);
    alarm.target = alarmOn ? 1 : 0;
    if (reduced || !running) snap();
  };

  const snap = () => {
    for (const p of pieces) p.v = p.target;
    applyPieces();
    draw(clock.getElapsedTime());
  };
  const applyPieces = () => {
    for (const p of pieces) {
      // ease-out-back pop for the scale, plain fade for transparent parts
      const s = p.v <= 0 ? 0.0001 : p.v >= 1 ? 1 : 1 + 2.2 * Math.pow(p.v - 1, 3) + 1.2 * Math.pow(p.v - 1, 2);
      p.obj.visible = p.v > 0.001;
      p.obj.scale.setScalar(Math.max(0.0001, s));
      p.fades.forEach((f, i) => (f.opacity = p.fadeMax[i] * Math.min(1, p.v)));
    }
  };

  // camera, sizing, interaction ----------------------------------------------
  const target = new THREE.Vector3(...frame.target);
  const dir = new THREE.Vector3(...frame.dir).normalize();
  let dist = frame.dist;
  const focus = new THREE.Vector3();
  const aim = () => {
    world.updateMatrixWorld();
    focus.copy(target).applyMatrix4(world.matrixWorld);
    camera.position.copy(focus).addScaledVector(dir, dist);
    camera.lookAt(focus);
  };
  const resize = () => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    dist = w / h < 1 ? frame.narrowDist * 1.35 : w < 640 ? frame.narrowDist : frame.dist;
    camera.updateProjectionMatrix();
    if (!running) draw(clock.getElapsedTime());
  };
  const ro = new ResizeObserver(resize);
  ro.observe(el);

  let px = 0;
  let py = 0;
  let dragYaw = 0;
  let dragging = false;
  let lastX = 0;
  let idleSince = -10;
  const onMove = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width - 0.5) * 2;
    py = ((e.clientY - r.top) / r.height - 0.5) * 2;
    if (dragging) {
      dragYaw += ((e.clientX - lastX) / r.width) * 3;
      lastX = e.clientX;
      if (!running) draw(clock.getElapsedTime());
    }
  };
  const onDown = (e: PointerEvent) => {
    if (!opts.interactive || e.pointerType === 'touch') return;
    dragging = true;
    lastX = e.clientX;
    el.setPointerCapture?.(e.pointerId);
  };
  const onUp = () => {
    dragging = false;
    idleSince = clock.getElapsedTime();
  };
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', onUp);

  const clock = new THREE.Clock();
  let swayT = 0;
  let last = 0;
  const draw = (t: number) => {
    const dt = Math.min(0.05, t - last);
    last = t;
    if (!reduced) {
      // the auto sway pauses while dragging and for a few seconds after
      if (!dragging && t - idleSince > 3) swayT += dt;
      world.rotation.y = frame.base + Math.sin(swayT * 0.25) * frame.sway + dragYaw + px * 0.08;
      world.rotation.x = py * 0.03;
      for (const s of sweepers) s.mount.rotation.y = s.base + Math.sin(t * 0.6 + s.phase) * 0.16;
      for (const p of pulses) {
        const k = ((t + p.phase) % 2.4) / 2.4;
        p.ring.scale.setScalar(1 + k * 3);
        p.mat.opacity = p.owner.v > 0.5 ? 0.55 * (1 - k) : 0;
      }
      perimeterMat.opacity = alarm.v * (0.35 + 0.25 * Math.sin(t * 2));
      for (const p of pieces) {
        if (p.v !== p.target) {
          const step = dt * 2.2;
          p.v = p.target > p.v ? Math.min(p.target, p.v + step) : Math.max(p.target, p.v - step);
        }
      }
      applyPieces();
    } else {
      world.rotation.y = frame.base + dragYaw;
    }
    aim();
    renderer.render(scene, camera);
  };

  let running = false;
  let raf = 0;
  const loop = () => {
    draw(clock.getElapsedTime());
    if (running) raf = requestAnimationFrame(loop);
  };
  const io = new IntersectionObserver(([e]) => {
    if (reduced) return;
    if (e.isIntersecting && !running) {
      running = true;
      loop();
    } else if (!e.isIntersecting) {
      running = false;
      cancelAnimationFrame(raf);
    }
  });
  io.observe(el);

  resize();
  draw(0);
  requestAnimationFrame(() => {
    renderer.domElement.style.opacity = '1';
    opts.onReady?.();
  });

  return {
    setQty,
    dispose: () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      scene.traverse((o) => {
        const mesh = o as T.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        mats.forEach((mm) => mm.dispose());
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
