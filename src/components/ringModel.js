import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import playerUrl from '../assets/ring/awadalla.webp';
import teamUrl from '../assets/ring/champions.jpg';
import faceUrl from '../assets/ring/face.jpg';

// Cross-section from the KnicksIQ scene: height, outer radius, half-depth in photo pixels.
const PROFILE = [
  [-1, 0, 70], [-0.97, 0.23, 74], [-0.8, 0.57, 84], [-0.55, 0.76, 108],
  [-0.3, 0.87, 145], [0, 0.95, 167], [0.28, 1, 170], [0.4, 1, 170],
  [0.47, 0.97, 164], [0.53, 0.9, 137], [0.86, 0.84, 137], [0.93, 0.79, 139], [1, 0.67, 137],
];

function sample(height, column) {
  const i = PROFILE.findIndex(([y]) => y >= height);
  if (i < 0) return PROFILE[PROFILE.length - 1][column];
  if (!i) return PROFILE[0][column];
  const a = PROFILE[i - 1];
  const b = PROFILE[i];
  return THREE.MathUtils.lerp(a[column], b[column], (height - a[0]) / (b[0] - a[0]));
}

// Sample the same perimeter for the sides, rims, inner band and gemstone settings.
const perimeter = Array.from({ length: 360 }, (_, degree) => {
  const t = THREE.MathUtils.degToRad(degree);
  const x = Math.cos(t);
  const y = Math.sin(t);
  let low = 0;
  let high = 1.65;
  for (let i = 0; i < 18; i++) {
    const r = (low + high) / 2;
    if (Math.abs(y * r) > 1 || Math.abs(x * r) > sample(y * r, 1)) high = r;
    else low = r;
  }
  return { x: x * low, y: y * low, depth: sample(y * low, 2) / 245, innerX: 0.66 * x, innerY: 0.66 * y - 0.14 };
});

function buildRing([player, team, face]) {
  const ring = new THREE.Group();
  const metal = (color, metalness, roughness) => new THREE.MeshStandardMaterial({
    color, metalness, roughness, side: THREE.DoubleSide,
  });
  const platinum = metal(0xc6d1e3, 0.89, 0.23);
  const ice = metal(0xf4f7ff, 0.55, 0.16);
  const navy = metal(0x092054, 0.67, 0.26);
  const gold = metal(0xffc35b, 0.94, 0.27);

  function surface(material, columns, rows, point) {
    const geometry = new THREE.PlaneGeometry(1, 1, columns, rows);
    const { position, uv } = geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      const col = i % (columns + 1);
      const v = Math.floor(i / (columns + 1)) / rows;
      const [x, y, z, s, t] = point(col, v);
      position.setXYZ(i, x, y, z);
      if (s !== undefined) uv.setXY(i, s, t);
    }
    geometry.computeVertexNormals();
    ring.add(new THREE.Mesh(geometry, material));
  }

  const stone = new THREE.OctahedronGeometry();
  const setting = new THREE.Object3D();
  function stones(material, count, place) {
    const gems = new THREE.InstancedMesh(stone, material, count);
    for (let i = 0; i < count; i++) {
      place(setting, i);
      setting.updateMatrix();
      gems.setMatrixAt(i, setting.matrix);
    }
    ring.add(gems);
  }

  // Keep the photos on the engraved panels. Projecting the last row of pixels
  // across the crown and underside would stretch the lettering into streaks.
  const lower = perimeter.findIndex(({ y }, i) => i >= 270 && y >= -0.8) - 360;
  const upper = perimeter.findIndex(({ y }) => y >= 0.93);
  const panelPoint = (angle, v) => {
    const { x, y, depth } = perimeter[(angle + 360) % 360];
    const z = depth * (2 * v - 1);
    // The side textures are 1080 x 1320 crops of square 1920px photos.
    const s = (309 - 237.65 * z) * 1920 / 620;
    const t = (312 - 231 * y) * 1920 / 620;
    return [x, y, z, (s - 420) / 1080, 1 - (t - 276) / 1320];
  };
  surface(platinum, 180 + 2 * lower, 1, (i, v) => panelPoint(180 - lower + i, v));
  surface(platinum, 180 - 2 * upper, 1, (i, v) => panelPoint(upper + i, v));
  for (const sign of [1, -1]) {
    surface(sign === 1 ? player : team, upper - lower, 1, (i, v) => {
      const [x, y, z, s, t] = panelPoint(lower + i, v);
      return [x * sign, y, z * sign, s, t];
    });
    surface(platinum, 360, 8, (i, v) => {
      const { x, y, depth, innerX, innerY } = perimeter[i % 360];
      return [innerX + (x - innerX) * v, innerY + (y - innerY) * v, sign * (depth + 0.026 * Math.sin(v * Math.PI))];
    });
    stones(ice, 72, (gem, i) => {
      const { x, y, depth, innerX, innerY } = perimeter[i * 5];
      gem.position.set(innerX * 0.52 + x * 0.48, innerY * 0.52 + y * 0.48, sign * (depth + 0.028));
      gem.scale.set(0.054, 0.06, 0.05);
      gem.rotation.set(0, i * 0.7, i * Math.PI / 36);
    });
    for (const [y, width, material] of [[0.57, 0.91, navy], [0.69, 0.84, gold], [0.86, 0.83, platinum], [0.97, 0.72, ice]]) {
      const depth = sample(y, 2) / 245;
      const rail = new THREE.Mesh(new THREE.BoxGeometry(width * 2, 0.09, 0.055), material);
      rail.position.set(0, y, sign * depth);
      ring.add(rail);
      stones(material, 25, (gem, i) => {
        gem.position.set((i - 12) * width / 12, y, sign * (depth + 0.034));
        gem.scale.set(width / 24, material === gold ? 0.084 : 0.044, 0.044);
        gem.rotation.set(0, i, 0);
      });
    }
  }
  surface(platinum, 360, 1, (i, v) => {
    const { innerX, innerY, depth } = perimeter[i % 360];
    return [innerX, innerY, depth * (2 * v - 1)];
  });
  // A raised bezel connects the oval crest to the square shoulders.
  surface(navy, 128, 4, (i, v) => {
    const t = i * Math.PI / 64;
    const x = Math.cos(t);
    const z = Math.sin(t);
    const outer = 1 / Math.pow(x ** 8 + z ** 8, 1 / 8);
    const radius = 0.95 + v * (outer - 0.95);
    return [0.68 * x * radius, 1.032 - 0.032 * v, 0.555 * z * radius];
  });
  stones(ice, 80, (gem, i) => {
    const t = i * Math.PI / 40;
    const x = Math.cos(t);
    const z = Math.sin(t);
    const radius = 1 / Math.pow(x ** 8 + z ** 8, 1 / 8);
    gem.position.set(0.676 * x * radius, 1.02, 0.55 * z * radius);
    gem.scale.setScalar(0.035);
    gem.rotation.set(0.3, t, 0.6);
  });
  surface(face, 128, 16, (i, v) => {
    const x = Math.cos(i * Math.PI / 64) * v;
    const y = Math.sin(i * Math.PI / 64) * v;
    const s = (282 + 148 * y - 29 * x) * 1920 / 620;
    const t = (168 + 153 * x + 8 * y) * 1282 / 414;
    return [0.665 * x, 1.035 + 0.075 * (1 - v * v), -0.555 * y,
      (s - 360) / 1024, 1 - (t - 12) / 1024];
  });
  return ring;
}

export async function loadRingImages() {
  return Promise.all([playerUrl, teamUrl, faceUrl].map(async url => {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  }));
}

export function createRing(canvas, images) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const camera = new THREE.PerspectiveCamera(25, 1, 0.1, 20);
  camera.position.z = 6.85;
  const scene = new THREE.Scene();
  const room = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  const lighting = generator.fromScene(room, 0.03);
  scene.environment = lighting.texture;
  scene.environmentIntensity = 0.65;
  generator.dispose();
  room.dispose();
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(-4, 6, 4);
  const fill = new THREE.DirectionalLight(0xffffff, 2.1);
  fill.position.set(4, 1, -4);
  const ring = buildRing(images.map(image => {
    const map = new THREE.Texture(image);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    map.needsUpdate = true;
    return new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide });
  }));
  scene.add(key, fill, ring);
  const axis = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  let frame;
  function draw() {
    frame = undefined;
    renderer.render(scene, camera);
  }
  function reset() {
    cancelAnimationFrame(frame);
    ring.rotation.set(0.47125, -Math.PI / 2, 0);
    draw();
  }

  // Render only when the pose or display size changes. Oversampling tiny mobile
  // canvases by more than the screen can show causes shimmer in the engraving.
  const observer = new ResizeObserver(([entry]) => {
    const width = entry.contentRect.width;
    if (!width) return;
    const size = Math.min(1024, Math.round(width * Math.max(2, window.devicePixelRatio)));
    if (canvas.width === size) return;
    renderer.setSize(size, size, false);
    draw();
  });
  observer.observe(canvas);
  return {
    reset,
    rotate(dx, dy) {
      // Apply each delta around screen axes, even after turning the ring upside down.
      const distance = Math.hypot(dx, dy);
      if (!distance) return;
      axis.set(dy / distance, dx / distance, 0);
      ring.quaternion.premultiply(turn.setFromAxisAngle(axis, distance)).normalize();
      if (frame === undefined) frame = requestAnimationFrame(draw);
    },
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      const resources = new Set();
      for (const mesh of ring.children) {
        if (mesh.isInstancedMesh) mesh.dispose();
        resources.add(mesh.geometry);
        resources.add(mesh.material);
        if (mesh.material.map) resources.add(mesh.material.map);
      }
      resources.forEach(resource => resource.dispose());
      lighting.dispose();
      renderer.dispose();
    },
  };
}
