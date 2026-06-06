/**
 * PyEvren — Three.js Uzay Sahnesi
 */
import * as THREE from 'three';

let renderer = null;
let scene = null;
let camera = null;
let animationId = null;
let clock = null;
let resizeObserver = null;
let activeContainer = null;
let planets = [];
let stars = null;
let nebula = null;
let mode = 'hero';

const PLANET_DATA = [
  { color: 0x6366f1, size: 0.35, orbit: 2.2, speed: 0.4 },
  { color: 0x8b5cf6, size: 0.28, orbit: 3.0, speed: 0.28 },
  { color: 0x06b6d4, size: 0.22, orbit: 3.8, speed: 0.22 },
  { color: 0xf59e0b, size: 0.18, orbit: 4.5, speed: 0.18 },
  { color: 0x10b981, size: 0.15, orbit: 5.2, speed: 0.14 }
];

function isMobileDevice() {
  return window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
}

function disposeObject(object) {
  if (!object) return;
  object.traverse((child) => {
    if (child.geometry) {
      child.geometry.dispose();
    }
    if (child.material) {
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((m) => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
    }
  });
}

export function initScene(container, options = {}) {
  if (!container) return destroyScene();

  mode = options.mode || 'hero';
  activeContainer = container;

  destroyScene();

  const width = container.clientWidth;
  const height = container.clientHeight || 400;

  scene = new THREE.Scene();
  clock = new THREE.Clock();

  camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
  camera.position.set(0, 1.5, mode === 'hero' ? 7 : 9);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({
    antialias: !isMobileDevice(),
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobileDevice() ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);
  renderer.domElement.classList.add('three-canvas');

  createStarfield();
  createNebula();
  createSun();
  createPlanets(options.chapters || []);
  addLights();

  resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);

  animate();
}

function createStarfield() {
  const mobile = isMobileDevice();
  const count = mobile ? 1200 : (mode === 'hero' ? 4000 : 2500);
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 80;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 80;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 80;

    const brightness = 0.5 + Math.random() * 0.5;
    colors[i * 3] = brightness;
    colors[i * 3 + 1] = brightness;
    colors[i * 3 + 2] = 0.8 + Math.random() * 0.2;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: mobile ? 0.05 : (mode === 'hero' ? 0.04 : 0.03),
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true
  });

  stars = new THREE.Points(geometry, material);
  scene.add(stars);
}

function createNebula() {
  const mobile = isMobileDevice();
  const count = mobile ? 300 : 800;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const palette = [
    [0.39, 0.4, 0.95],
    [0.55, 0.36, 0.96],
    [0.02, 0.71, 0.83]
  ];

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 2 + Math.random() * 6;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 2;
    positions[i * 3 + 2] = Math.sin(angle) * radius;

    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3] = c[0];
    colors[i * 3 + 1] = c[1];
    colors[i * 3 + 2] = c[2];
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.12,
    vertexColors: true,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  nebula = new THREE.Points(geometry, material);
  scene.add(nebula);
}

function createSun() {
  const segments = isMobileDevice() ? 16 : 32;
  const geometry = new THREE.SphereGeometry(0.6, segments, segments);
  const material = new THREE.MeshBasicMaterial({
    color: 0xffd166,
    transparent: true,
    opacity: 0.95
  });
  scene.add(new THREE.Mesh(geometry, material));

  const glowGeo = new THREE.SphereGeometry(0.85, segments, segments);
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x6366f1,
    transparent: true,
    opacity: 0.15
  });
  scene.add(new THREE.Mesh(glowGeo, glowMat));
}

function createPlanets(chapters) {
  planets = [];
  const raw = chapters.length
    ? chapters.map((ch, i) => ({
        color: parseInt(ch.color.replace('#', ''), 16),
        size: 0.1 + (i % 4) * 0.03,
        orbit: 2.2 + (i % 5) * 0.5 + Math.floor(i / 5) * 0.25,
        speed: 0.32 - (i % 5) * 0.03,
        completed: ch.completed
      }))
    : PLANET_DATA;

  const data = mode === 'map' && raw.length > 8 ? raw.slice(0, 8) : raw;

  data.forEach((d, i) => {
    const segments = isMobileDevice() ? 12 : 24;
    const geometry = new THREE.SphereGeometry(d.size, segments, segments);
    const material = new THREE.MeshStandardMaterial({
      color: d.color,
      emissive: d.color,
      emissiveIntensity: d.completed ? 0.6 : 0.25,
      roughness: 0.4,
      metalness: 0.3
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData = { orbit: d.orbit, speed: d.speed, angle: (i / data.length) * Math.PI * 2 };

    const ringGeo = new THREE.RingGeometry(d.size * 1.4, d.size * 1.7, segments);
    const ringMat = new THREE.MeshBasicMaterial({
      color: d.color,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.5;
    mesh.add(ring);

    scene.add(mesh);
    planets.push(mesh);
  });
}

function addLights() {
  scene.add(new THREE.AmbientLight(0x404060, 0.6));
  const point = new THREE.PointLight(0xffd166, 2, 50);
  point.position.set(0, 0, 0);
  scene.add(point);
  const fill = new THREE.PointLight(0x6366f1, 0.8, 50);
  fill.position.set(-5, 3, 5);
  scene.add(fill);
}

function animate() {
  animationId = requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();

  if (stars) {
    stars.rotation.y = elapsed * 0.008;
    stars.rotation.x = elapsed * 0.003;
  }

  if (nebula) {
    nebula.rotation.y = elapsed * 0.015;
  }

  planets.forEach((planet) => {
    const { orbit, speed, angle } = planet.userData;
    const a = angle + elapsed * speed * 0.3;
    planet.position.x = Math.cos(a) * orbit;
    planet.position.z = Math.sin(a) * orbit;
    planet.position.y = Math.sin(a * 2) * 0.15;
    planet.rotation.y = elapsed * 0.5;
  });

  if (camera) {
    camera.position.x = Math.sin(elapsed * 0.12) * 0.5;
    camera.position.y = 1.5 + Math.sin(elapsed * 0.08) * 0.2;
    camera.lookAt(0, 0, 0);
  }

  if (renderer && scene && camera) {
    renderer.render(scene, camera);
  }
}

function handleResize() {
  if (!activeContainer || !renderer || !camera) return;
  const w = activeContainer.clientWidth;
  const h = activeContainer.clientHeight || 400;
  if (w === 0 || h === 0) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

export function destroyScene() {
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
  if (scene) {
    disposeObject(scene);
  }
  if (renderer) {
    renderer.dispose();
    if (renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
    renderer = null;
  }
  scene = null;
  camera = null;
  clock = null;
  planets = [];
  stars = null;
  nebula = null;
  activeContainer = null;
}

export function pulsePlanet(index = 0) {
  const planet = planets[index];
  if (!planet) return;
  const startScale = planet.scale.x;
  let t = 0;
  const pulse = () => {
    t += 0.08;
    const s = startScale + Math.sin(t) * 0.15;
    planet.scale.set(s, s, s);
    if (t < Math.PI * 2) requestAnimationFrame(pulse);
    else planet.scale.set(startScale, startScale, startScale);
  };
  pulse();
}

export function triggerSignalWave() {
  if (!scene) return;
  const geometry = new THREE.RingGeometry(0.5, 0.55, 32);
  const material = new THREE.MeshBasicMaterial({
    color: 0x6366f1,
    transparent: true,
    opacity: 0.8,
    side: THREE.DoubleSide
  });
  const ring = new THREE.Mesh(geometry, material);
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);

  let scale = 1;
  const expand = () => {
    scale += 0.08;
    ring.scale.set(scale, scale, scale);
    material.opacity = Math.max(0, 0.8 - scale * 0.08);
    if (material.opacity > 0) {
      requestAnimationFrame(expand);
    } else {
      scene.remove(ring);
      geometry.dispose();
      material.dispose();
    }
  };
  expand();
}
