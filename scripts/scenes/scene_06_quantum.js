import {
  THREE,
  RoundedBoxGeometry,
  createStudio,
  createMachinedSteelMaterial,
  createAnodizedMaterial,
  makeGlowSpriteTexture,
} from './studio_common.js';

export function initScene(width, height) {
  const studio = createStudio(width, height, 0x79c0ff, 0.18);
  const { renderer, scene, camera, rimLight, render } = studio;
  camera.position.set(3.55, 1.62, 3.95);
  camera.lookAt(0, 0.35, 0);

  // /pbr-materials + /Texturemap: Machined titanium & bead-blasted anodized gimbal housing
  const titaniumMat = createMachinedSteelMaterial(0xa4b2c2, false, 2, 1, 0);
  const blackAnodizedMat = createAnodizedMaterial(0x161b24, 0.28, 0.42);
  const chromeMat = new THREE.MeshPhysicalMaterial({ color: 0xd8e0e8, metalness: 0.96, roughness: 0.16, clearcoat: 0.18, clearcoatRoughness: 0.22 });
  const cyanGlowMat = new THREE.MeshStandardMaterial({ color: 0xa5f3fc, emissive: 0x38bdf8, emissiveIntensity: 4.8, roughness: 0.12 });

  const pedestal = new THREE.Group();
  scene.add(pedestal);

  const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.16, 56), blackAnodizedMat);
  basePlinth.position.y = -0.87; basePlinth.castShadow = true; basePlinth.receiveShadow = true;
  pedestal.add(basePlinth);

  const stepRing = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.02, 0.10, 56), titaniumMat);
  stepRing.position.y = -0.74; stepRing.castShadow = true;
  pedestal.add(stepRing);

  const glowingCollar = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.015, 16, 64), cyanGlowMat);
  glowingCollar.rotation.x = Math.PI / 2; glowingCollar.position.y = -0.69;
  pedestal.add(glowingCollar);

  const dummy = new THREE.Object3D();
  // /gpu-instanse: 8 base flange socket bolts in 1 draw call
  const flangeBolts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 6), chromeMat, 8);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 1.10, -0.78, Math.sin(a) * 1.10);
    dummy.rotation.set(0, a, 0);
    dummy.updateMatrix();
    flangeBolts.setMatrixAt(i, dummy.matrix);
  }
  flangeBolts.instanceMatrix.needsUpdate = true;
  pedestal.add(flangeBolts);

  // /mesh-details: Machined Y-fork cradle arms + split-clamp bearing trunnion pillow caps
  for (const sx of [-1, 1]) {
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.44, -0.70, 0),
      new THREE.Vector3(sx * 1.24, -0.40, 0),
      new THREE.Vector3(sx * 1.32, 0.14, 0),
      new THREE.Vector3(sx * 1.18, 0.48, 0),
    ]);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 28, 0.068, 16, false), blackAnodizedMat);
    arm.castShadow = true; pedestal.add(arm);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.16, 24), titaniumMat);
    hub.rotation.z = Math.PI / 2; hub.position.set(sx * 1.18, 0.48, 0); hub.castShadow = true;
    pedestal.add(hub);

    const clampCap = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.16, 0.25, 2, 0.02), blackAnodizedMat);
    clampCap.position.set(sx * 1.18, 0.50, 0);
    pedestal.add(clampCap);

    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.24, 16), chromeMat);
    pin.rotation.z = Math.PI / 2; pin.position.set(sx * 1.12, 0.48, 0);
    pedestal.add(pin);
  }

  function buildGimbalRing(radius, tubeR, radialSegments, matMain, matTrim, ticks = 24) {
    const group = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tubeR, 20, radialSegments), matMain);
    ring.castShadow = true; ring.receiveShadow = true;
    group.add(ring);

    const trim = new THREE.Mesh(new THREE.TorusGeometry(radius + tubeR * 0.55, tubeR * 0.26, 12, radialSegments), matTrim);
    group.add(trim);

    if (ticks > 0) {
      // /gpu-instanse: Precision angular calibration studs in 1 draw call per ring
      const tickInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.022, 0.022, tubeR * 2.15), chromeMat, ticks);
      for (let i = 0; i < ticks; i++) {
        const a = (i / ticks) * Math.PI * 2;
        dummy.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
        dummy.rotation.set(0, 0, a);
        dummy.updateMatrix();
        tickInst.setMatrixAt(i, dummy.matrix);
      }
      tickInst.instanceMatrix.needsUpdate = true;
      group.add(tickInst);
    }
    return group;
  }

  const gimbalCenter = new THREE.Group();
  gimbalCenter.position.set(0, 0.48, 0);
  scene.add(gimbalCenter);

  const outerRingGroup = new THREE.Group();
  gimbalCenter.add(outerRingGroup);
  outerRingGroup.add(buildGimbalRing(1.06, 0.052, 72, blackAnodizedMat, titaniumMat, 24));

  for (const sy of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.20, 16), chromeMat);
    p.position.set(0, sy * 0.96, 0);
    outerRingGroup.add(p);
  }

  const midRingGroup = new THREE.Group();
  outerRingGroup.add(midRingGroup);
  midRingGroup.add(buildGimbalRing(0.84, 0.042, 64, titaniumMat, blackAnodizedMat, 16));

  for (const sx of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.18, 14), chromeMat);
    p.rotation.z = Math.PI / 2; p.position.set(sx * 0.74, 0, 0);
    midRingGroup.add(p);
  }

  const innerRingGroup = new THREE.Group();
  midRingGroup.add(innerRingGroup);
  const innerMesh = buildGimbalRing(0.62, 0.032, 56, blackAnodizedMat, chromeMat, 0);
  innerMesh.rotation.x = Math.PI / 2;
  innerRingGroup.add(innerMesh);

  const innerGlow = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.008, 12, 56), cyanGlowMat);
  innerGlow.rotation.x = Math.PI / 2;
  innerRingGroup.add(innerGlow);

  // /mesh-details: Machined diamond mounting collet prongs gripping crystal apexes
  const crystalGroup = new THREE.Group();
  gimbalCenter.add(crystalGroup);
  for (const sy of [-0.52, 0.52]) {
    const collet = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 6), titaniumMat);
    collet.position.y = sy;
    collet.rotation.x = sy > 0 ? Math.PI : 0;
    crystalGroup.add(collet);
  }

  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    transmission: 0.90,
    opacity: 1.0,
    transparent: true,
    roughness: 0.04,
    ior: 1.86,
    thickness: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    iridescence: 0.35,
    iridescenceIOR: 1.5,
    attenuationColor: new THREE.Color(0x38bdf8),
    attenuationDistance: 0.85,
    envMapIntensity: 2.0,
  });

  const crystalGeo = new THREE.OctahedronGeometry(0.40, 0);
  crystalGeo.scale(0.86, 1.32, 0.86);
  const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
  crystalMesh.castShadow = true;
  crystalGroup.add(crystalMesh);
  crystalGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(crystalGeo), new THREE.LineBasicMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.6 })));

  const coreHeart = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.11, 1),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x79c0ff, emissiveIntensity: 5.2, roughness: 0.1 })
  );
  crystalGroup.add(coreHeart);

  const internalLattice = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.22, 0),
    new THREE.MeshBasicMaterial({ color: 0x79c0ff, wireframe: true, transparent: true, opacity: 0.68 })
  );
  crystalGroup.add(internalLattice);

  const subNodeInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.028, 12, 12), cyanGlowMat, 6);
  const nodeOffsets = [[0.18, 0.08, 0.06], [-0.16, -0.09, 0.08], [0.05, 0.24, -0.06], [-0.07, -0.22, -0.05], [0.06, -0.05, 0.18], [-0.08, 0.09, -0.17]];
  nodeOffsets.forEach((pos, idx) => {
    dummy.position.set(pos[0], pos[1], pos[2]);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    subNodeInst.setMatrixAt(idx, dummy.matrix);
  });
  subNodeInst.instanceMatrix.needsUpdate = true;
  crystalGroup.add(subNodeInst);

  // /gpu-instanse: All 24 orbiting data beads across 2 inclined tracks in 1 InstancedMesh draw call
  const orbitTracks = [
    { rx: 0.35, rz: 0.20, rad: 1.38, speed: 2, count: 12 },
    { rx: -0.45, rz: -0.35, rad: 1.48, speed: -2, count: 12 },
  ];
  const trackGroups = orbitTracks.map((tr) => {
    const tg = new THREE.Group();
    tg.rotation.set(tr.rx, 0, tr.rz);
    gimbalCenter.add(tg);
    const hair = new THREE.Mesh(new THREE.TorusGeometry(tr.rad, 0.0035, 8, 96), new THREE.MeshBasicMaterial({ color: 0x58a6ff, transparent: true, opacity: 0.24 }));
    hair.rotation.x = Math.PI / 2;
    tg.add(hair);
    const pInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.025, 10, 10), cyanGlowMat, tr.count);
    for (let i = 0; i < tr.count; i++) {
      const a = (i / tr.count) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * tr.rad, 0, Math.sin(a) * tr.rad);
      dummy.updateMatrix();
      pInst.setMatrixAt(i, dummy.matrix);
    }
    pInst.instanceMatrix.needsUpdate = true;
    tg.add(pInst);
    return { pInst, speed: tr.speed };
  });

  // /light-falloff: inverse-square catchLight orbiting gimbal & refracting crystal cleanly
  const catchLight = new THREE.PointLight(0x79c0ff, 5.5, 5.2, 2.0);
  gimbalCenter.add(catchLight);

  const glowSpriteMat = new THREE.SpriteMaterial({
    map: makeGlowSpriteTexture('#79c0ff'),
    color: 0x79c0ff, transparent: true, opacity: 0.42,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const coreGlow = new THREE.Sprite(glowSpriteMat);
  coreGlow.scale.set(1.45, 1.45, 1);
  gimbalCenter.add(coreGlow);

  return {
    renderer,
    render,
    scene,
    camera,
    update(t) {
      const tau = t * Math.PI * 2;
      outerRingGroup.rotation.x = tau * 1;
      midRingGroup.rotation.y = tau * 2;
      innerRingGroup.rotation.x = -tau * 2;

      crystalGroup.rotation.y = -tau * 1;
      crystalGroup.rotation.z = Math.sin(tau) * 0.14;
      internalLattice.rotation.y = tau * 2;
      internalLattice.rotation.x = Math.sin(tau) * 0.3;
      coreHeart.scale.setScalar(1.0 + 0.14 * Math.sin(tau * 3));

      for (const tg of trackGroups) {
        tg.pInst.rotation.y = tau * tg.speed;
      }

      catchLight.position.set(Math.cos(tau) * 1.45, Math.sin(tau * 2) * 0.65, Math.sin(tau) * 1.45);
      const surge = 0.5 + 0.5 * Math.sin(tau - 0.6);
      catchLight.intensity = 4.5 + surge * 4.8;
      glowSpriteMat.opacity = 0.32 + surge * 0.25;
      rimLight.position.x = -3.2 + Math.sin(tau) * 1.6;

      camera.position.x = 3.55 + Math.sin(tau) * 0.30;
      camera.position.y = 1.62 + Math.cos(tau) * 0.12;
      camera.position.z = 3.95 + Math.cos(tau) * 0.22;
      camera.lookAt(0, 0.38, 0);
    },
  };
}
