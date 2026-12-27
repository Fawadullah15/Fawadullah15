import { THREE, RoundedBoxGeometry, createStudio, makeBrushedMetalTexture, makeNoiseTexture, makeGlowSpriteTexture } from './studio_common.js';

export function initScene(width, height) {
  const { renderer, scene, camera, rimLight } = createStudio(width, height, 0x79c0ff);
  camera.position.set(3.55, 1.62, 3.95);
  camera.lookAt(0, 0.35, 0);

  const brushedTex = makeBrushedMetalTexture(512, 512, false, 185, 38);
  const darkTex = makeNoiseTexture(256, 256, [18, 22, 30], [32, 38, 50]);

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xaab6c4,
    metalness: 0.94,
    roughness: 0.22,
    roughnessMap: brushedTex,
    bumpMap: brushedTex,
    bumpScale: 0.005,
  });

  const blackAnodizedMat = new THREE.MeshStandardMaterial({
    color: 0x161b24,
    metalness: 0.85,
    roughness: 0.30,
    roughnessMap: darkTex,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.98,
    roughness: 0.12,
  });

  const cyanGlowMat = new THREE.MeshStandardMaterial({
    color: 0x79c0ff,
    emissive: 0x38bdf8,
    emissiveIntensity: 2.0,
    roughness: 0.15,
  });

  // 1. Machined Y-Fork Instrument Pedestal (anchored cleanly at studio floor y = -0.95)
  const pedestal = new THREE.Group();
  scene.add(pedestal);

  const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.16, 48), blackAnodizedMat);
  basePlinth.position.y = -0.87;
  basePlinth.castShadow = true;
  basePlinth.receiveShadow = true;
  pedestal.add(basePlinth);

  const stepRing = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.02, 0.10, 48), titaniumMat);
  stepRing.position.y = -0.74;
  stepRing.castShadow = true;
  pedestal.add(stepRing);

  const glowingCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.93, 0.015, 16, 64),
    cyanGlowMat
  );
  glowingCollar.rotation.x = Math.PI / 2;
  glowingCollar.position.y = -0.69;
  pedestal.add(glowingCollar);

  // 8 precision base flange fasteners
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 6), chromeMat);
    bolt.position.set(Math.cos(a) * 1.10, -0.78, Math.sin(a) * 1.10);
    pedestal.add(bolt);
  }

  // Twin curved machined trunnion cradle arms holding outer gimbal along X axis at y = 0.48
  for (const sx of [-1, 1]) {
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.44, -0.70, 0),
      new THREE.Vector3(sx * 1.24, -0.40, 0),
      new THREE.Vector3(sx * 1.32, 0.14, 0),
      new THREE.Vector3(sx * 1.18, 0.48, 0),
    ]);
    const armGeo = new THREE.TubeGeometry(armCurve, 28, 0.068, 16, false);
    const arm = new THREE.Mesh(armGeo, blackAnodizedMat);
    arm.castShadow = true;
    pedestal.add(arm);

    // Metallic bearing hub at trunnion tip
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 24), titaniumMat);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(sx * 1.18, 0.48, 0);
    hub.castShadow = true;
    pedestal.add(hub);

    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.24, 16), chromeMat);
    pin.rotation.z = Math.PI / 2;
    pin.position.set(sx * 1.12, 0.48, 0);
    pedestal.add(pin);
  }

  // Helper to build precision milled chamfered gimbal ring
  function buildGimbalRing(radius, tubeR, radialSegments, matMain, matTrim, withTicks = true) {
    const group = new THREE.Group();
    const ringGeo = new THREE.TorusGeometry(radius, tubeR, 20, radialSegments);
    const ring = new THREE.Mesh(ringGeo, matMain);
    ring.castShadow = true;
    ring.receiveShadow = true;
    group.add(ring);

    // Outer stepped metallic trim bezel
    const trimGeo = new THREE.TorusGeometry(radius + tubeR * 0.55, tubeR * 0.28, 12, radialSegments);
    const trim = new THREE.Mesh(trimGeo, matTrim);
    group.add(trim);

    if (withTicks) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const tick = new THREE.Mesh(
          new THREE.BoxGeometry(0.025, 0.025, tubeR * 2.15),
          i % 4 === 0 ? cyanGlowMat : chromeMat
        );
        tick.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
        tick.rotation.z = a;
        group.add(tick);
      }
    }
    return group;
  }

  // 2. Three-Axis Concentric Mechanical Gimbal
  const gimbalCenter = new THREE.Group();
  gimbalCenter.position.set(0, 0.48, 0);
  scene.add(gimbalCenter);

  // Outer Ring lies in XY plane and tumbles boldly on X axis between cradle trunnions
  const outerRingGroup = new THREE.Group();
  gimbalCenter.add(outerRingGroup);
  const outerMesh = buildGimbalRing(1.06, 0.052, 72, blackAnodizedMat, titaniumMat, true);
  outerRingGroup.add(outerMesh);

  // Trunnion pins linking Outer -> Middle along Y axis
  for (const sy of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.20, 16), chromeMat);
    p.position.set(0, sy * 0.96, 0);
    outerRingGroup.add(p);
  }

  // Middle Ring pivots on local Y axis inside Outer Ring
  const midRingGroup = new THREE.Group();
  outerRingGroup.add(midRingGroup);
  const midMesh = buildGimbalRing(0.84, 0.042, 64, titaniumMat, blackAnodizedMat, true);
  midRingGroup.add(midMesh);

  // Trunnion pins linking Middle -> Inner along X axis
  for (const sx of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.18, 14), chromeMat);
    p.rotation.z = Math.PI / 2;
    p.position.set(sx * 0.74, 0, 0);
    midRingGroup.add(p);
  }

  // Inner Ring pivots on local X axis inside Middle Ring
  const innerRingGroup = new THREE.Group();
  midRingGroup.add(innerRingGroup);
  const innerMesh = buildGimbalRing(0.62, 0.032, 56, blackAnodizedMat, chromeMat, false);
  innerMesh.rotation.x = Math.PI / 2;
  innerRingGroup.add(innerMesh);

  // Subtle glowing inner ring rim
  const innerGlow = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.008, 12, 56), cyanGlowMat);
  innerGlow.rotation.x = Math.PI / 2;
  innerRingGroup.add(innerGlow);

  // 3. Faceted Optical Crystal Core + Internal Quantum Lattice
  const crystalGroup = new THREE.Group();
  gimbalCenter.add(crystalGroup);

  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    transmission: 0.90,
    opacity: 1.0,
    transparent: true,
    roughness: 0.04,
    metalness: 0.0,
    ior: 1.82,
    thickness: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    attenuationColor: new THREE.Color(0x38bdf8),
    attenuationDistance: 0.85,
    envMapIntensity: 2.3,
  });

  // Elongated double-terminated crystal prism (stretched octahedron)
  const crystalGeo = new THREE.OctahedronGeometry(0.40, 0);
  crystalGeo.scale(0.86, 1.32, 0.86);
  const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
  crystalMesh.castShadow = true;
  crystalGroup.add(crystalMesh);

  // Faceted fine wireframe edge highlights on crystal
  const edgesGeo = new THREE.EdgesGeometry(crystalGeo);
  const edgesMat = new THREE.LineBasicMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.55 });
  crystalGroup.add(new THREE.LineSegments(edgesGeo, edgesMat));

  // Internal quantum node core & struts inside glass
  const coreHeart = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.11, 1),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x79c0ff, emissiveIntensity: 3.2, roughness: 0.1 })
  );
  crystalGroup.add(coreHeart);

  const internalLattice = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.22, 0),
    new THREE.MeshBasicMaterial({ color: 0x79c0ff, wireframe: true, transparent: true, opacity: 0.65 })
  );
  crystalGroup.add(internalLattice);

  const nodeOffsets = [
    [0.18, 0.08, 0.06], [-0.16, -0.09, 0.08], [0.05, 0.24, -0.06],
    [-0.07, -0.22, -0.05], [0.06, -0.05, 0.18], [-0.08, 0.09, -0.17],
  ];
  const subNodes = nodeOffsets.map((pos) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), cyanGlowMat);
    m.position.set(pos[0], pos[1], pos[2]);
    crystalGroup.add(m);
    return m;
  });

  // 4. Orbiting Data Particles along 2 Inclined Orbital Tracks
  const orbitTracks = [
    { rx: 0.35, rz: 0.20, rad: 1.38, speed: 2, count: 10 },
    { rx: -0.45, rz: -0.35, rad: 1.48, speed: -2, count: 10 },
  ];
  const particles = [];
  const particleGeo = new THREE.SphereGeometry(0.024, 10, 10);
  const particleMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x79c0ff,
    emissiveIntensity: 2.5,
  });

  for (const tr of orbitTracks) {
    const trackGroup = new THREE.Group();
    trackGroup.rotation.set(tr.rx, 0, tr.rz);
    gimbalCenter.add(trackGroup);

    // Whisper-thin precision reference hairline
    const hair = new THREE.Mesh(
      new THREE.TorusGeometry(tr.rad, 0.0035, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0x58a6ff, transparent: true, opacity: 0.22 })
    );
    hair.rotation.x = Math.PI / 2;
    trackGroup.add(hair);

    for (let i = 0; i < tr.count; i++) {
      const pMesh = new THREE.Mesh(particleGeo, particleMat);
      trackGroup.add(pMesh);
      particles.push({ mesh: pMesh, rad: tr.rad, speed: tr.speed, phase: (i / tr.count) * Math.PI * 2 });
    }
  }

  // 5. Moving Catch-Light Source & Volumetric Core Glow Sprite
  const catchLight = new THREE.PointLight(0x79c0ff, 5.5, 5.5, 1.5);
  gimbalCenter.add(catchLight);

  const glowSpriteMat = new THREE.SpriteMaterial({
    map: makeGlowSpriteTexture('#79c0ff'),
    color: 0x79c0ff,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coreGlow = new THREE.Sprite(glowSpriteMat);
  coreGlow.scale.set(1.45, 1.45, 1);
  gimbalCenter.add(coreGlow);

  return {
    renderer,
    scene,
    camera,
    update(t) {
      const tau = t * Math.PI * 2;

      // Layer 1: Independent continuous 3-axis mechanical gimbal rotation (integer turns = seamless loop!)
      outerRingGroup.rotation.x = tau * 1;
      midRingGroup.rotation.y = tau * 2;
      innerRingGroup.rotation.x = -tau * 2;

      // Crystal core slow majestic counter-rotation + gentle tilt oscillation
      crystalGroup.rotation.y = -tau * 1;
      crystalGroup.rotation.z = Math.sin(tau) * 0.14;
      internalLattice.rotation.y = tau * 2;
      internalLattice.rotation.x = Math.sin(tau) * 0.3;

      const corePulse = 1.0 + 0.14 * Math.sin(tau * 3);
      coreHeart.scale.setScalar(corePulse);
      for (let i = 0; i < subNodes.length; i++) {
        const s = 0.85 + 0.35 * Math.sin(tau * 2 + i * 1.1);
        subNodes[i].scale.setScalar(s);
      }

      // Layer 2: Moving catch-light refracting through the crystal + orbiting data packets
      catchLight.position.set(Math.cos(tau) * 1.45, Math.sin(tau * 2) * 0.65, Math.sin(tau) * 1.45);
      // Special bright refractive surge when catch-light aligns toward front-right (around t ~ 0.45)
      const surge = 0.5 + 0.5 * Math.sin(tau - 0.6);
      catchLight.intensity = 4.0 + surge * 5.5;
      glowSpriteMat.opacity = 0.32 + surge * 0.25;
      rimLight.position.x = -3.2 + Math.sin(tau) * 1.6;

      for (const p of particles) {
        const ang = tau * p.speed + p.phase;
        p.mesh.position.set(Math.cos(ang) * p.rad, 0, Math.sin(ang) * p.rad);
      }

      // Layer 3: Subtle smooth 3D parallax camera orbit
      camera.position.x = 3.55 + Math.sin(tau) * 0.30;
      camera.position.y = 1.62 + Math.cos(tau) * 0.12;
      camera.position.z = 3.95 + Math.cos(tau) * 0.22;
      camera.lookAt(0, 0.38, 0);
    }
  };
}
