import * as THREE from '/three/build/three.module.js';
import { RoomEnvironment } from '/three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from '/three/examples/jsm/geometries/RoundedBoxGeometry.js';

export { THREE, RoundedBoxGeometry };

export function createStudio(width = 684, height = 328, accentHex = 0x58a6ff) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d1117);
  scene.fog = new THREE.FogExp2(0x0d1117, 0.045);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  camera.position.set(4.6, 2.5, 5.2);
  camera.lookAt(0, 0.2, 0);

  // 3-Point Studio Lighting
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
  keyLight.position.set(5, 8, 5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 25;
  const d = 4.5;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xc9d1d9, 0.9);
  fillLight.position.set(-6, 3, 4);
  scene.add(fillLight);

  const rimLight = new THREE.SpotLight(accentHex, 18, 20, Math.PI / 4, 0.6, 1.2);
  rimLight.position.set(-3.5, 4.5, -5.5);
  scene.add(rimLight);

  // Studio floor using ShadowMaterial so contact shadows render cleanly over pure #0d1117 void (zero harsh horizon)
  const floorGeo = new THREE.PlaneGeometry(30, 30);
  const floorMat = new THREE.ShadowMaterial({
    color: 0x000000,
    opacity: 0.65,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.95;
  floor.receiveShadow = true;
  scene.add(floor);

  // Subtle radial-faded specular floor sheen that melts invisibly into #0d1117 (zero harsh disk boundary)
  const radCanvas = document.createElement('canvas');
  radCanvas.width = 256;
  radCanvas.height = 256;
  const rctx = radCanvas.getContext('2d');
  const radGrad = rctx.createRadialGradient(128, 128, 10, 128, 128, 126);
  radGrad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  radGrad.addColorStop(0.45, 'rgba(180,180,180,0.45)');
  radGrad.addColorStop(0.85, 'rgba(30,30,30,0.05)');
  radGrad.addColorStop(1.0, 'rgba(0,0,0,0.0)');
  rctx.fillStyle = radGrad;
  rctx.fillRect(0, 0, 256, 256);
  const floorAlphaTex = new THREE.CanvasTexture(radCanvas);

  const diskGeo = new THREE.PlaneGeometry(7.2, 7.2);
  const diskMat = new THREE.MeshStandardMaterial({
    color: 0x151b26,
    roughness: 0.48,
    metalness: 0.35,
    transparent: true,
    opacity: 0.42,
    alphaMap: floorAlphaTex,
    depthWrite: false,
  });
  const disk = new THREE.Mesh(diskGeo, diskMat);
  disk.rotation.x = -Math.PI / 2;
  disk.position.y = -0.952;
  disk.receiveShadow = true;
  scene.add(disk);

  return { renderer, scene, camera, keyLight, fillLight, rimLight, floor };
}

export function makeBrushedMetalTexture(w = 512, h = 512, vertical = false, base = 185, contrast = 32) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = `rgb(${base},${base},${base})`;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 3200; i++) {
    const v = Math.max(0, Math.min(255, base + (Math.random() - 0.5) * contrast * 2));
    ctx.fillStyle = `rgba(${v|0},${v|0},${v|0},0.35)`;
    if (vertical) {
      ctx.fillRect(Math.random() * w, 0, 1 + Math.random() * 1.5, h);
    } else {
      ctx.fillRect(0, Math.random() * h, w, 1 + Math.random() * 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function makeNoiseTexture(w = 256, h = 256, c1 = [20, 24, 32], c2 = [38, 44, 56]) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const t = Math.random();
    img.data[i] = c1[0] + (c2[0] - c1[0]) * t;
    img.data[i + 1] = c1[1] + (c2[1] - c1[1]) * t;
    img.data[i + 2] = c1[2] + (c2[2] - c1[2]) * t;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function makeGlowSpriteTexture(hexColor = '#58a6ff') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.22, hexColor);
  g.addColorStop(0.55, hexColor + '55');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
