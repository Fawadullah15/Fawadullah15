import {
  THREE,
  RoundedBoxGeometry,
  createStudio,
  createMachinedSteelMaterial,
  createAnodizedMaterial,
} from './studio_common.js';

export function initScene(width, height) {
  const studio = createStudio(width, height, 0x58a6ff, 0.16);
  const { renderer, scene, camera, rimLight, render } = studio;
  camera.position.set(3.55, 1.85, 4.25);
  camera.lookAt(0, 0.02, 0);

  // /pbr-materials + /Texturemap (anisotropic brushed lathe maps & bead-blasted anodized coat)
  const steelMat = createMachinedSteelMaterial(0xa4b0be, false, 3, 1);
  const anodizedMat = createAnodizedMaterial(0x1b212b, 0.30, 0.46);
  const bronzeMat = new THREE.MeshPhysicalMaterial({
    color: 0xc28b42,
    metalness: 0.92,
    roughness: 0.26,
    clearcoat: 0.25,
    anisotropy: 0.6,
  });
  const boltMat = new THREE.MeshPhysicalMaterial({
    color: 0xa6b2c2,
    metalness: 0.96,
    roughness: 0.18,
    clearcoat: 0.20,
  });

  // 1. Rotating AISI 4140 Stepped Shaft Assembly with Chamfers, Retaining Rings, Splines & Threaded End Collar
  const shaftGroup = new THREE.Group();
  shaftGroup.position.y = 0.05;
  scene.add(shaftGroup);

  const pts = [
    new THREE.Vector2(0.0, -2.38),
    new THREE.Vector2(0.24, -2.38),
    new THREE.Vector2(0.28, -2.34),
    new THREE.Vector2(0.28, -2.18),
    new THREE.Vector2(0.32, -2.14),
    new THREE.Vector2(0.32, -1.36),
    new THREE.Vector2(0.42, -1.31),
    new THREE.Vector2(0.42, -0.78),
    new THREE.Vector2(0.54, -0.73),
    new THREE.Vector2(0.54, -0.52),
    new THREE.Vector2(0.50, -0.52),
    new THREE.Vector2(0.50, -0.46),
    new THREE.Vector2(0.54, -0.46),
    new THREE.Vector2(0.54, 0.46),
    new THREE.Vector2(0.50, 0.46),
    new THREE.Vector2(0.50, 0.52),
    new THREE.Vector2(0.54, 0.52),
    new THREE.Vector2(0.54, 0.73),
    new THREE.Vector2(0.42, 0.78),
    new THREE.Vector2(0.42, 1.31),
    new THREE.Vector2(0.32, 1.36),
    new THREE.Vector2(0.32, 2.28),
    new THREE.Vector2(0.27, 2.34),
    new THREE.Vector2(0.0, 2.34),
  ];
  const shaftGeo = new THREE.LatheGeometry(pts, 72);
  shaftGeo.rotateZ(-Math.PI / 2);
  const shaftMesh = new THREE.Mesh(shaftGeo, steelMat);
  shaftMesh.castShadow = true;
  shaftMesh.receiveShadow = true;
  shaftGroup.add(shaftMesh);

  // Keyway slot & precision machined hardened steel feather key
  const keyMesh = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.08, 0.11, 2, 0.015), boltMat);
  keyMesh.position.set(1.86, 0.31, 0);
  keyMesh.castShadow = true;
  shaftGroup.add(keyMesh);

  // /mesh-details: Threaded locknut & knurled circlips on shaft shoulders
  const lockNut = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.14, 6), bronzeMat);
  lockNut.rotation.z = Math.PI / 2;
  lockNut.position.set(-1.46, 0, 0);
  shaftGroup.add(lockNut);
  for (const cx of [-1.33, 1.33]) {
    const circlip = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.022, 10, 36), bronzeMat);
    circlip.rotation.y = Math.PI / 2;
    circlip.position.set(cx, 0, 0);
    shaftGroup.add(circlip);
  }
  for (let tr = 0; tr < 6; tr++) {
    const threadRing = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.008, 8, 32), steelMat);
    threadRing.rotation.y = Math.PI / 2;
    threadRing.position.set(-2.30 + tr * 0.028, 0, 0);
    shaftGroup.add(threadRing);
  }

  // /gpu-instanse: 12 radial involute spline ribs around central collar in 1 InstancedMesh draw call
  const dummy = new THREE.Object3D();
  const splineCount = 12;
  const splineGeo = new THREE.BoxGeometry(0.76, 0.032, 0.042);
  const splineInst = new THREE.InstancedMesh(splineGeo, anodizedMat, splineCount);
  splineInst.castShadow = true;
  for (let i = 0; i < splineCount; i++) {
    const ang = (i / splineCount) * Math.PI * 2;
    dummy.position.set(0, Math.cos(ang) * 0.545, Math.sin(ang) * 0.545);
    dummy.rotation.set(ang, 0, 0);
    dummy.updateMatrix();
    splineInst.setMatrixAt(i, dummy.matrix);
  }
  splineInst.instanceMatrix.needsUpdate = true;
  shaftGroup.add(splineInst);

  // 2. Stationary Split Pillow-Block Housings with Hardware Micro-Details & Instanced Balls
  const bearingBallInsts = [];
  for (const bx of [-1.05, 1.05]) {
    const block = new THREE.Group();
    block.position.set(bx, 0.05, 0);
    scene.add(block);

    const baseFoot = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.24, 1.82, 4, 0.03), anodizedMat);
    baseFoot.position.set(0, -0.88, 0);
    baseFoot.castShadow = true;
    baseFoot.receiveShadow = true;
    block.add(baseFoot);

    const hShape = new THREE.Shape();
    hShape.moveTo(-0.62, -0.78);
    hShape.lineTo(0.62, -0.78);
    hShape.lineTo(0.62, 0.38);
    hShape.lineTo(0.36, 0.66);
    hShape.lineTo(-0.36, 0.66);
    hShape.lineTo(-0.62, 0.38);
    hShape.closePath();
    const hGeo = new THREE.ExtrudeGeometry(hShape, {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.028,
      bevelSegments: 4,
    });
    hGeo.translate(0, 0, -0.22);
    hGeo.rotateY(Math.PI / 2);
    const outerCyl = new THREE.Mesh(hGeo, anodizedMat);
    outerCyl.castShadow = true;
    outerCyl.receiveShadow = true;
    block.add(outerCyl);

    // Split seam shim + engraved brass nameplate + brass grease zerk fitting
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.012, 1.30), steelMat);
    block.add(seam);

    const nameplate = new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.14, 0.44, 2, 0.005), steelMat);
    nameplate.position.set(0.255, -0.56, 0);
    block.add(nameplate);

    const zerkBase = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.06, 6), bronzeMat);
    zerkBase.position.set(0, 0.71, 0);
    block.add(zerkBase);
    const zerkTip = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), bronzeMat);
    zerkTip.position.set(0, 0.75, 0);
    block.add(zerkTip);

    // Flanged socket bolts + hardened washers via InstancedMesh (4 upper + 4 foot bolts)
    const blockBoltInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.056, 0.056, 0.10, 6), boltMat, 4);
    const boltCoords = [
      [0, 0.56, -0.46], [0, 0.56, 0.46],
      [0, -0.74, -0.74], [0, -0.74, 0.74],
    ];
    boltCoords.forEach((pt, idx) => {
      dummy.position.set(pt[0], pt[1], pt[2]);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      blockBoltInst.setMatrixAt(idx, dummy.matrix);
    });
    blockBoltInst.instanceMatrix.needsUpdate = true;
    blockBoltInst.castShadow = true;
    block.add(blockBoltInst);

    // Outer race + internal bronze retainer cage
    for (const side of [-0.245, 0.245]) {
      const race = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.045, 16, 44), steelMat);
      race.rotation.y = Math.PI / 2;
      race.position.set(side, 0, 0);
      block.add(race);

      const cage = new THREE.Mesh(new THREE.TorusGeometry(0.475, 0.014, 10, 36), bronzeMat);
      cage.rotation.y = Math.PI / 2;
      cage.position.set(side * 0.92, 0, 0);
      block.add(cage);
    }

    // /gpu-instanse: 24 precision steel bearing balls (12 front + 12 back) in 1 InstancedMesh draw call
    const ballInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.044, 16, 16), boltMat, 24);
    let bi = 0;
    for (const side of [-0.225, 0.225]) {
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        dummy.position.set(side, Math.cos(a) * 0.475, Math.sin(a) * 0.475);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        ballInst.setMatrixAt(bi++, dummy.matrix);
      }
    }
    ballInst.instanceMatrix.needsUpdate = true;
    block.add(ballInst);
    bearingBallInsts.push(ballInst);
  }

  // 3. HDR Blooming Blue Precision Laser Inspection Scanner + Instanced Metrology Point Cloud
  const scanMat = new THREE.MeshBasicMaterial({
    color: 0x58a6ff,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const scanPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.028, 1.8), scanMat);
  scanPlane.rotation.y = Math.PI / 2;
  scanPlane.position.set(0, 0.15, 0.72);
  scene.add(scanPlane);

  const scanRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.59, 0.013, 12, 56),
    new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x58a6ff, emissiveIntensity: 4.2 })
  );
  scanRing.rotation.y = Math.PI / 2;
  scanRing.position.set(0, 0.05, 0);
  scene.add(scanRing);

  // /light-falloff: inverse-square PointLight (decay = 2.0) calibrated for steel speculars
  const scanLight = new THREE.PointLight(0x58a6ff, 1.1, 3.0, 2.0);
  scanLight.position.set(0, 0.45, 0.72);
  scene.add(scanLight);

  // /gpu-instanse: 32 glowing 3D laser sample beads orbiting scan perimeter
  const sampleCount = 32;
  const sampleInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.019, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x58a6ff, emissiveIntensity: 3.8 }),
    sampleCount
  );
  for (let i = 0; i < sampleCount; i++) {
    const a = (i / sampleCount) * Math.PI * 2;
    dummy.position.set(0, Math.cos(a) * 0.62 + 0.05, Math.sin(a) * 0.62);
    dummy.updateMatrix();
    sampleInst.setMatrixAt(i, dummy.matrix);
  }
  sampleInst.instanceMatrix.needsUpdate = true;
  scene.add(sampleInst);

  const baseCamPos = new THREE.Vector3(3.55, 1.85, 4.25);

  return {
    renderer,
    render,
    scene,
    camera,
    update(t) {
      const tau = Math.PI * 2;
      shaftGroup.rotation.x = t * tau;
      for (const bi of bearingBallInsts) {
        bi.rotation.x = t * tau * 0.5;
      }

      const sweepX = Math.sin(t * tau) * 1.85;
      scanPlane.position.x = sweepX;
      scanRing.position.x = sweepX;
      sampleInst.position.x = sweepX;
      sampleInst.rotation.x = -t * tau;
      scanLight.position.x = sweepX;

      const r = Math.abs(sweepX) < 0.72 ? 0.57 : Math.abs(sweepX) < 1.32 ? 0.45 : 0.35;
      scanRing.scale.set(r / 0.59, r / 0.59, 1);
      sampleInst.scale.set(1, (r + 0.04) / 0.62, (r + 0.04) / 0.62);

      const angle = Math.sin(t * tau) * 0.11;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      camera.position.set(
        baseCamPos.x * cosA - baseCamPos.z * sinA,
        baseCamPos.y + Math.sin(t * tau) * 0.08,
        baseCamPos.x * sinA + baseCamPos.z * cosA
      );
      camera.lookAt(0, 0.02, 0);
      rimLight.intensity = 68 + Math.sin(t * tau) * 16;
    },
  };
}
