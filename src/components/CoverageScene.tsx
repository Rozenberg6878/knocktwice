'use client';

import { useEffect, useRef, useState } from 'react';
import { PackageScene } from './PackageScenes';

/**
 * A small 3D model of a home with its cameras' fields of view, built from
 * simple shapes in the brand palette (no photos, no outside files). three.js
 * is bundled and self-hosted, and only downloads when the visitor scrolls
 * near the model. Visitors who prefer reduced motion get a still frame;
 * without JavaScript or WebGL the line drawing stays in place.
 */

const C = {
  ink: 0x1d1b19,
  ink2: 0x282522,
  ink3: 0x3a3631,
  ivory: 0xf2ebdf,
  paper: 0xe6dccb,
  brass: 0xa8894f,
  brassLight: 0xd2b77f,
  glass: 0x15130f,
};

export function CoverageScene({ className = '', label }: { className?: string; label: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;

    const start = async () => {
      const probe = document.createElement('canvas');
      if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return;
      const THREE = await import('three');
      if (cancelled) return;
      cleanup = build(THREE, el, () => setReady(true));
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          start();
        }
      },
      { rootMargin: '300px' },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      cleanup?.();
    };
  }, []);

  return (
    <div ref={host} className={`relative ${className}`} role="img" aria-label={label}>
      <div className={`absolute inset-0 flex items-center justify-center p-6 text-ivory transition-opacity duration-700 ${ready ? 'opacity-0' : 'opacity-100'}`} aria-hidden="true">
        <PackageScene id="whole-home" className="h-auto w-full max-w-[30rem] opacity-80" />
      </div>
    </div>
  );
}

type Three = typeof import('three');

function build(THREE: Three, el: HTMLDivElement, onReady: () => void) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .8s ease';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  // light: warm low evening sun + soft sky
  scene.add(new THREE.HemisphereLight(0xfff3df, 0x2a2622, 1.25));
  const sun = new THREE.DirectionalLight(0xffe2b8, 2.4);
  sun.position.set(6, 9, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -8;
  sun.shadow.camera.right = 8;
  sun.shadow.camera.top = 8;
  sun.shadow.camera.bottom = -8;
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0015;
  scene.add(sun);

  const mat = (color: number, extra: Partial<import('three').MeshStandardMaterialParameters> = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...extra });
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
  };

  const shadowy = <T extends import('three').Object3D>(o: T) => {
    o.traverse((c) => {
      if ((c as import('three').Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    return o;
  };
  const box = (w: number, h: number, d: number, material: import('three').Material, x = 0, y = 0, z = 0) => {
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

  // ground: a round plinth with lawn and a driveway
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.4, 0.3, 64), m.ground);
  plinth.position.y = -0.15;
  plinth.receiveShadow = true;
  world.add(plinth);
  const lawn = new THREE.Mesh(new THREE.CircleGeometry(6.9, 64), m.lawn);
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = 0.005;
  lawn.receiveShadow = true;
  world.add(lawn);
  const drive = box(2.6, 0.02, 4.2, m.drive, 3.3, 0.02, 3.6);
  drive.castShadow = false;
  world.add(drive);
  const path = box(0.9, 0.02, 3.2, m.drive, -0.6, 0.02, 3.9);
  path.castShadow = false;
  world.add(path);

  // the house: two storeys, gable roof, chimney
  const house = new THREE.Group();
  house.add(box(5, 3.4, 3.6, m.wall, -0.6, 1.7, 0));
  const roof = gable(5, 1.6, 3.6);
  roof.position.set(-0.6, 3.4, 0);
  house.add(roof);
  house.add(box(0.5, 1.2, 0.5, m.wall, 0.8, 4.3, -0.6));
  house.add(box(5.4, 0.08, 4.0, m.trim, -0.6, 3.42, 0)); // eave line
  // garage
  house.add(box(2.6, 2, 3.2, m.wall, 3.3, 1, -0.2));
  const groof = gable(2.6, 0.7, 3.2, 0.15);
  groof.position.set(3.3, 2, -0.2);
  house.add(groof);
  house.add(box(2.1, 1.6, 0.05, m.trim, 3.3, 0.8, 1.42));
  for (let i = 1; i < 4; i++) house.add(box(2.1, 0.02, 0.07, m.wall, 3.3, i * 0.4, 1.45));

  // windows and door (front faces +z)
  const front = 1.81;
  const win = (x: number, y: number, lit: boolean, w = 0.8, h = 0.9) => {
    house.add(box(w + 0.14, h + 0.14, 0.04, m.trim, x, y, front));
    house.add(box(w, h, 0.05, lit ? m.lit : m.window, x, y, front + 0.01));
  };
  win(-2.3, 2.55, false);
  win(-0.6, 2.55, true);
  win(1.1, 2.55, false);
  win(-2.3, 1.05, true, 1.1);
  win(1.1, 1.05, false, 1.1);
  house.add(box(0.9, 1.75, 0.06, m.trim, -0.6, 0.88, front + 0.01));
  house.add(box(0.06, 0.06, 0.06, m.brass, -0.33, 0.9, front + 0.06));
  house.add(box(1.4, 0.12, 0.6, m.drive, -0.6, 0.06, 2.1));
  world.add(house);

  // video doorbell with a gentle pulse ring
  const bell = new THREE.Group();
  bell.add(box(0.14, 0.32, 0.06, m.trim));
  const bellRing = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 24), new THREE.MeshStandardMaterial({ color: C.brassLight, emissive: C.brassLight, emissiveIntensity: 1 }));
  bellRing.position.set(0, -0.06, 0.035);
  bell.add(bellRing);
  bell.position.set(0.02, 1.1, front + 0.03);
  world.add(bell);
  const pulseMat = new THREE.MeshBasicMaterial({ color: C.brassLight, transparent: true, opacity: 0, depthWrite: false });
  const pulse = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.24, 48), pulseMat);
  pulse.position.set(0.02, 1.1, front + 0.08);
  world.add(pulse);

  // outdoor cameras with their fields of view
  const coneMat = new THREE.MeshBasicMaterial({ color: C.brassLight, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide });
  const edgeMat = new THREE.LineBasicMaterial({ color: C.brassLight, transparent: true, opacity: 0.22 });
  type Cam = { pivot: import('three').Group; base: number; phase: number };
  const cams: Cam[] = [];
  const addCam = (x: number, y: number, z: number, yaw: number, pitch: number, reach = 4.2) => {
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
    // view cone: apex at the lens, opening forwards
    const cone = new THREE.ConeGeometry(reach * 0.55, reach, 32, 1, true);
    cone.translate(0, -reach / 2, 0);
    cone.rotateX(-Math.PI / 2);
    const coneMesh = new THREE.Mesh(cone, coneMat);
    coneMesh.position.z = 0.44;
    coneMesh.scale.set(1, 0.55, 1);
    pivot.add(coneMesh);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(reach * 0.55, reach, 4, 1, true).translate(0, -reach / 2, 0).rotateX(-Math.PI / 2)), edgeMat);
    edges.position.z = 0.44;
    edges.scale.set(1, 0.55, 1);
    edges.rotation.z = Math.PI / 4;
    pivot.add(edges);
    world.add(mount);
    cams.push({ pivot, base: yaw, phase: cams.length * 1.7 });
    return mount;
  };
  addCam(-3.05, 3.2, 1.75, -0.55, 0.6, 3.8); // front left, upper
  addCam(1.85, 3.2, 1.75, 0.1, 0.62, 3.8); // front right, over the drive
  addCam(4.55, 1.85, 1.35, 0.35, 0.42, 3.2); // garage corner, the driveway
  addCam(-3.05, 3.2, -1.75, -2.4, 0.6, 3.8); // back left

  // a car on the driveway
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

  // low-poly trees and shrubs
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
  const shrub = (x: number, z: number) => {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), m.tree);
    s.position.set(x, 0.22, z);
    s.scale.y = 0.75;
    world.add(shadowy(s));
  };
  [-2.4, -1.6, 0.4, 1.2].forEach((x) => shrub(x, 2.25));

  // sizing
  const resize = () => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // pull back on narrow screens so the whole plinth fits
    const dist = w / h < 1 ? 30 : w < 640 ? 21.5 : 23.5;
    camera.position.setLength(dist);
    camera.updateProjectionMatrix();
  };
  camera.position.set(9, 8.5, 13);
  camera.lookAt(0.2, 0.8, 0.4);
  const ro = new ResizeObserver(resize);
  ro.observe(el);
  resize();

  // pointer parallax (desktop)
  let px = 0;
  let py = 0;
  const onMove = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width - 0.5) * 2;
    py = ((e.clientY - r.top) / r.height - 0.5) * 2;
  };
  el.addEventListener('pointermove', onMove);

  const clock = new THREE.Clock();
  let running = false;
  let raf = 0;
  const frame = () => {
    const t = clock.getElapsedTime();
    if (!reduced) {
      world.rotation.y = -0.35 + Math.sin(t * 0.25) * 0.55 + px * 0.08;
      world.rotation.x = py * 0.03;
      for (const c of cams) c.pivot.parent!.rotation.y = c.base + Math.sin(t * 0.6 + c.phase) * 0.16;
      const p = (t % 2.4) / 2.4;
      pulse.scale.setScalar(1 + p * 3);
      pulseMat.opacity = 0.55 * (1 - p);
      bellRing.material.emissiveIntensity = 0.7 + Math.sin(t * 4) * 0.3;
    } else {
      world.rotation.y = -0.35;
    }
    camera.lookAt(0.2, 0.8, 0.4);
    renderer.render(scene, camera);
  };
  const loop = () => {
    frame();
    if (running) raf = requestAnimationFrame(loop);
  };

  frame();
  requestAnimationFrame(() => {
    renderer.domElement.style.opacity = '1';
    onReady();
  });

  // only animate while on screen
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

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    el.removeEventListener('pointermove', onMove);
    scene.traverse((o) => {
      const mesh = o as import('three').Mesh;
      mesh.geometry?.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
      mats.forEach((mm) => mm.dispose());
    });
    renderer.dispose();
    renderer.domElement.remove();
  };
}
