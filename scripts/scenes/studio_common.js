import * as THREE from '/three/build/three.module.js';
import { RoomEnvironment } from '/three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from '/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from '/three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '/three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '/three/examples/jsm/postprocessing/OutputPass.js';

export { THREE, RoundedBoxGeometry };

/**
 * Compute tangent-space NormalMap CanvasTexture from a grayscale height array [0..1].
 */
export function heightArrayToNormalTexture(heights, w, h, strength = 2.0, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    const ym = (y - 1 + h) % h;
    const yp = (y + 1) % h;
    for (let x = 0; x < w; x++) {
      const xm = (x - 1 + w) % w;
      const xp = (x + 1) % w;
      const dx = (heights[y * w + xp] - heights[y * w + xm]) * strength;
      const dy = (heights[yp * w + x] - heights[ym * w + x]) * strength;
      const len = Math.hypot(-dx, -dy, 1.0);
      const idx = (y * w + x) * 4;
      d[idx]     = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round(((1.0 / len) * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

/**
 * Paired PBR TextureMaps for precision machined / lathe brushed metals:
 * returns { normalMap, roughnessMap, metalnessMap }.
 */
export function makeMachinedMetalMaps(w = 512, h = 512, vertical = false, baseRough = 0.24, contrast = 0.14, normalStrength = 2.2) {
  const heights = new Float32Array(w * h);
  const rc = document.createElement('canvas');
  rc.width = w; rc.height = h;
  const rctx = rc.getContext('2d');
  const rImg = rctx.createImageData(w, h);

  const mc = document.createElement('canvas');
  mc.width = w; mc.height = h;
  const mctx = mc.getContext('2d');
  const mImg = mctx.createImageData(w, h);

  // Deterministic pseudo-random streaks + fine machining grooves
  const lineVals = new Float32Array(vertical ? w : h);
  for (let i = 0; i < lineVals.length; i++) {
    const groove = Math.sin(i * 0.42) * 0.18 + Math.sin(i * 1.13) * 0.10;
    lineVals[i] = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 0.7 + groove * 0.3;
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const axis = vertical ? x : y;
      const ortho = vertical ? y : x;
      const jitter = ((Math.sin(axis * 17.3 + ortho * 0.23) * 43758.5453) % 1 + 1) % 1;
      const hVal = Math.max(0, Math.min(1, lineVals[axis] * 0.78 + jitter * 0.22));
      heights[idx] = hVal;

      const rByte = Math.round(Math.max(15, Math.min(245, (baseRough + (hVal - 0.5) * contrast) * 255)));
      const mByte = Math.round(Math.max(210, Math.min(255, 240 + (hVal - 0.5) * 28)));
      const p4 = idx * 4;
      rImg.data[p4] = rImg.data[p4 + 1] = rImg.data[p4 + 2] = rByte;
      rImg.data[p4 + 3] = 255;
      mImg.data[p4] = mImg.data[p4 + 1] = mImg.data[p4 + 2] = mByte;
      mImg.data[p4 + 3] = 255;
    }
  }
  rctx.putImageData(rImg, 0, 0);
  mctx.putImageData(mImg, 0, 0);

  const roughnessMap = new THREE.CanvasTexture(rc);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  const metalnessMap = new THREE.CanvasTexture(mc);
  metalnessMap.colorSpace = THREE.NoColorSpace;
  metalnessMap.wrapS = metalnessMap.wrapT = THREE.RepeatWrapping;

  const normalMap = heightArrayToNormalTexture(heights, w, h, normalStrength);
  return { normalMap, roughnessMap, metalnessMap };
}

/**
 * Paired multi-channel micro-grain / bead-blasted / organic PBR maps:
 * returns { map, normalMap, roughnessMap }.
 */
export function makeMicroGrainMaps(w = 256, h = 256, c1 = [20, 24, 32], c2 = [42, 48, 60], roughMin = 0.28, roughMax = 0.52, normalStrength = 2.4) {
  const heights = new Float32Array(w * h);
  const dc = document.createElement('canvas');
  dc.width = w; dc.height = h;
  const dctx = dc.getContext('2d');
  const dImg = dctx.createImageData(w, h);

  const rc = document.createElement('canvas');
  rc.width = w; rc.height = h;
  const rctx = rc.getContext('2d');
  const rImg = rctx.createImageData(w, h);

  // Smooth periodic hash for organic multi-octave Value Noise (no sine-grid stripes)
  const gridVal = (gx, gy, seed, size) => {
    const px = ((gx % size) + size) % size;
    const py = ((gy % size) + size) % size;
    const v = Math.sin(px * 127.1 + py * 311.7 + seed * 74.7) * 43758.5453123;
    return v - Math.floor(v);
  };
  const vnoise = (u, v, res, seed) => {
    const fx = u * res, fy = v * res;
    const ix = Math.floor(fx), iy = Math.floor(fy);
    const tx = fx - ix, ty = fy - iy;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const a = gridVal(ix, iy, seed, res);
    const b = gridVal(ix + 1, iy, seed, res);
    const c = gridVal(ix, iy + 1, seed, res);
    const d = gridVal(ix + 1, iy + 1, seed, res);
    return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
  };

  for (let y = 0; y < h; y++) {
    const vv = y / h;
    for (let x = 0; x < w; x++) {
      const uu = x / w;
      const i = y * w + x;
      const fbm =
        0.50 * vnoise(uu, vv, 8, 1.0) +
        0.28 * vnoise(uu, vv, 20, 3.7) +
        0.14 * vnoise(uu, vv, 48, 7.3) +
        0.08 * gridVal(x, y, 11.1, w);
      heights[i] = fbm;

      const p4 = i * 4;
      dImg.data[p4]     = Math.round(c1[0] + (c2[0] - c1[0]) * fbm);
      dImg.data[p4 + 1] = Math.round(c1[1] + (c2[1] - c1[1]) * fbm);
      dImg.data[p4 + 2] = Math.round(c1[2] + (c2[2] - c1[2]) * fbm);
      dImg.data[p4 + 3] = 255;

      const rb = Math.round((roughMin + (roughMax - roughMin) * (1 - fbm * 0.72)) * 255);
      rImg.data[p4] = rImg.data[p4 + 1] = rImg.data[p4 + 2] = rb;
      rImg.data[p4 + 3] = 255;
    }
  }
  dctx.putImageData(dImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const map = new THREE.CanvasTexture(dc);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(rc);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  const normalMap = heightArrayToNormalTexture(heights, w, h, normalStrength);
  return { map, normalMap, roughnessMap };
}

/**
 * Legacy-compatible helpers kept intact and upgraded for internal/external callers.
 */
export function makeBrushedMetalTexture(w = 512, h = 512, vertical = false, base = 185, contrast = 32) {
  return makeMachinedMetalMaps(w, h, vertical, base / 255, contrast / 255, 1.8).roughnessMap;
}

export function makeNoiseTexture(w = 256, h = 256, c1 = [20, 24, 32], c2 = [38, 44, 56]) {
  return makeMicroGrainMaps(w, h, c1, c2).map;
}

export function makeGlowSpriteTexture(hexColor = '#58a6ff') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.20, hexColor);
  g.addColorStop(0.50, hexColor + '55');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Physical PBR material factories using MeshPhysicalMaterial with clearcoat, anisotropy, sheen & IOR.
 */
export function createMachinedSteelMaterial(color = 0x9aa6b4, vertical = false, repeatX = 2, repeatY = 1, anisotropy = 0.72) {
  const maps = makeMachinedMetalMaps(512, 512, vertical, 0.28, 0.18, 2.2);
  maps.normalMap.repeat.set(repeatX, repeatY);
  maps.roughnessMap.repeat.set(repeatX, repeatY);
  maps.metalnessMap.repeat.set(repeatX, repeatY);
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.94,
    roughness: 0.28,
    roughnessMap: maps.roughnessMap,
    metalnessMap: maps.metalnessMap,
    normalMap: maps.normalMap,
    normalScale: new THREE.Vector2(0.50, 0.50),
    anisotropy,
    clearcoat: 0.10,
    clearcoatRoughness: 0.26,
    envMapIntensity: 0.95,
  });
}

export function createAnodizedMaterial(color = 0x181d26, roughMin = 0.30, roughMax = 0.48) {
  const maps = makeMicroGrainMaps(256, 256, [22, 26, 35], [44, 52, 66], roughMin, roughMax, 2.6);
  maps.normalMap.repeat.set(2, 2);
  maps.roughnessMap.repeat.set(2, 2);
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.82,
    roughness: 0.38,
    roughnessMap: maps.roughnessMap,
    normalMap: maps.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    clearcoat: 0.32,
    clearcoatRoughness: 0.36,
    envMapIntensity: 1.05,
  });
}

export function createGoldMaterial(color = 0xe3b341, vertical = false) {
  const maps = makeMachinedMetalMaps(256, 256, vertical, 0.24, 0.15, 2.0);
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.94,
    roughness: 0.24,
    roughnessMap: maps.roughnessMap,
    metalnessMap: maps.metalnessMap,
    normalMap: maps.normalMap,
    normalScale: new THREE.Vector2(0.4, 0.4),
    anisotropy: 0,
    clearcoat: 0.14,
    clearcoatRoughness: 0.24,
    envMapIntensity: 0.95,
  });
}

export function createLeatherMaterial(color = 0x241a2b, sheenColor = 0x4b3363) {
  const maps = makeMicroGrainMaps(256, 256, [22, 16, 28], [52, 38, 64], 0.58, 0.84, 3.0);
  maps.normalMap.repeat.set(3, 3);
  maps.roughnessMap.repeat.set(3, 3);
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.74,
    metalness: 0.08,
    roughnessMap: maps.roughnessMap,
    normalMap: maps.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    sheen: 0.72,
    sheenRoughness: 0.52,
    sheenColor: new THREE.Color(sheenColor),
  });
}

export function createBotanicalMaterial(color = 0x2ea043) {
  const maps = makeMicroGrainMaps(128, 128, [30, 60, 30], [70, 120, 60], 0.42, 0.68, 1.4);
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.52,
    metalness: 0.02,
    normalMap: maps.normalMap,
    normalScale: new THREE.Vector2(0.2, 0.2),
    sheen: 0.55,
    sheenRoughness: 0.48,
    sheenColor: new THREE.Color(0x9be9a8),
    clearcoat: 0.34,
    clearcoatRoughness: 0.26,
    side: THREE.DoubleSide,
  });
}

export function createStudio(width = 608, height = 292, accentHex = 0x58a6ff, bloomStrength = 0.13) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  // Match GitHub #0d1117 cleanly after ACESFilmic + OutputPass
  const bgCol = new THREE.Color().setRGB(0.010, 0.014, 0.022);
  scene.background = bgCol;
  scene.fog = new THREE.FogExp2(bgCol.getHex(), 0.040);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.58;

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  camera.position.set(4.6, 2.5, 5.2);
  camera.lookAt(0, 0.2, 0);

  // Photometric Three-Point + Inverse-Square Light-Falloff Studio Rig (decay = 2.0)
  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0b0f17, 0.45);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.65);
  keyLight.position.set(4.8, 7.8, 4.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 22;
  const d = 4.4;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.018;
  scene.add(keyLight);

  // Inverse-square physical softbox fill light (decay = 2.0)
  const fillLight = new THREE.SpotLight(0xdbeafe, 32, 18, Math.PI / 2.8, 0.85, 2.0);
  fillLight.position.set(-5.2, 3.4, 4.2);
  scene.add(fillLight);

  // Inverse-square accent rim light (decay = 2.0, tight studio softbox penumbra falloff)
  const rimLight = new THREE.SpotLight(accentHex, 68, 16, Math.PI / 4.2, 0.72, 2.0);
  rimLight.position.set(-3.4, 4.2, -5.0);
  scene.add(rimLight);

  // Seamless Shadow-Receiving Floor + Inverse-Square Radial Ground Spill
  const floorGeo = new THREE.PlaneGeometry(30, 30);
  const floorMat = new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.70 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.95;
  floor.receiveShadow = true;
  scene.add(floor);

  const radCanvas = document.createElement('canvas');
  radCanvas.width = 256; radCanvas.height = 256;
  const rctx = radCanvas.getContext('2d');
  const radGrad = rctx.createRadialGradient(128, 128, 8, 128, 128, 126);
  radGrad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  radGrad.addColorStop(0.38, 'rgba(180,180,180,0.42)');
  radGrad.addColorStop(0.78, 'rgba(35,35,35,0.06)');
  radGrad.addColorStop(1.0, 'rgba(0,0,0,0.0)');
  rctx.fillStyle = radGrad;
  rctx.fillRect(0, 0, 256, 256);
  const floorAlphaTex = new THREE.CanvasTexture(radCanvas);

  const diskGeo = new THREE.PlaneGeometry(6.8, 6.8);
  const diskMat = new THREE.MeshPhysicalMaterial({
    color: 0x161c28,
    roughness: 0.40,
    metalness: 0.45,
    clearcoat: 0.35,
    clearcoatRoughness: 0.38,
    transparent: true,
    opacity: 0.48,
    alphaMap: floorAlphaTex,
    depthWrite: false,
  });
  const disk = new THREE.Mesh(diskGeo, diskMat);
  disk.rotation.x = -Math.PI / 2;
  disk.position.y = -0.952;
  disk.receiveShadow = true;
  scene.add(disk);

  // HDR Multisampled EffectComposer Pipeline (MSAA 4x + Subtle Optical Bloom + ACES OutputPass)
  const renderTarget = new THREE.WebGLRenderTarget(width, height, {
    type: THREE.HalfFloatType,
    samples: 4,
  });
  const composer = new EffectComposer(renderer, renderTarget);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(width, height),
    bloomStrength,
    0.22,
    4.8
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  return {
    renderer,
    composer,
    scene,
    camera,
    keyLight,
    fillLight,
    rimLight,
    hemiLight,
    floor,
    render: () => composer.render(),
  };
}
