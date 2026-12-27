import { THREE, RoundedBoxGeometry, createStudio, makeBrushedMetalTexture, makeNoiseTexture } from './studio_common.js';

export function initScene(width, height) {
  const { renderer, scene, camera, rimLight } = createStudio(width, height, 0x58a6ff);
  camera.position.set(3.8, 2.05, 4.4);
  camera.lookAt(0, 0.05, 0);

  const brushedTex = makeBrushedMetalTexture(512, 512, false, 195, 45);
  brushedTex.repeat.set(3, 1);
  const darkAnodizedTex = makeNoiseTexture(256, 256, [24, 28, 36], [36, 42, 52]);
  darkAnodizedTex.repeat.set(2, 2);

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd0d7de,
    metalness: 0.94,
    roughness: 0.24,
    roughnessMap: brushedTex,
    bumpMap: brushedTex,
    bumpScale: 0.008,
  });

  const anodizedMat = new THREE.MeshStandardMaterial({
    color: 0x1e242e,
    metalness: 0.82,
    roughness: 0.36,
    roughnessMap: darkAnodizedTex,
  });

  const boltMat = new THREE.MeshStandardMaterial({
    color: 0x9aa4b2,
    metalness: 0.95,
    roughness: 0.22,
  });

  // 1. Rotating AISI 4140 Stepped Shaft Assembly (around X axis)
  const shaftGroup = new THREE.Group();
  shaftGroup.position.y = 0.05;
  scene.add(shaftGroup);

  // Lathe profile along Y, then rotate Z by PI/2 so axis is X
  const pts = [
    new THREE.Vector2(0.0, -2.35),
    new THREE.Vector2(0.28, -2.35),
    new THREE.Vector2(0.32, -2.30),
    new THREE.Vector2(0.32, -1.35),
    new THREE.Vector2(0.42, -1.30),
    new THREE.Vector2(0.42, -0.78),
    new THREE.Vector2(0.54, -0.73),
    new THREE.Vector2(0.54, -0.52),
    new THREE.Vector2(0.50, -0.52), // groove 1
    new THREE.Vector2(0.50, -0.46),
    new THREE.Vector2(0.54, -0.46),
    new THREE.Vector2(0.54, 0.46),
    new THREE.Vector2(0.50, 0.46), // groove 2
    new THREE.Vector2(0.50, 0.52),
    new THREE.Vector2(0.54, 0.52),
    new THREE.Vector2(0.54, 0.73),
    new THREE.Vector2(0.42, 0.78),
    new THREE.Vector2(0.42, 1.30),
    new THREE.Vector2(0.32, 1.35),
    new THREE.Vector2(0.32, 2.30),
    new THREE.Vector2(0.28, 2.35),
    new THREE.Vector2(0.0, 2.35),
  ];
  const shaftGeo = new THREE.LatheGeometry(pts, 64);
  shaftGeo.rotateZ(-Math.PI / 2);
  const shaftMesh = new THREE.Mesh(shaftGeo, steelMat);
  shaftMesh.castShadow = true;
  shaftMesh.receiveShadow = true;
  shaftGroup.add(shaftMesh);

  // Keyway slot & precision machined steel key on right shaft journal + spline teeth on center
  const keyGeo = new THREE.BoxGeometry(0.68, 0.08, 0.11);
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.7, roughness: 0.25, emissive: 0x0b2545 });
  const keyMesh = new THREE.Mesh(keyGeo, boltMat);
  keyMesh.position.set(1.88, 0.31, 0);
  shaftGroup.add(keyMesh);

  // Radial laser-etched calibration ticks / splines on central collar so shaft rotation is unmistakably clear
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.035, 0.045), darkAnodizedTex ? anodizedMat : steelMat);
    rib.position.set(0, Math.cos(ang) * 0.545, Math.sin(ang) * 0.545);
    rib.rotation.x = ang;
    shaftGroup.add(rib);
  }

  // 2. Two Stationary Split Pillow-Block Bearing Housings
  const bearingBallGroups = [];
  for (const bx of [-1.05, 1.05]) {
    const block = new THREE.Group();
    block.position.set(bx, 0.05, 0);
    scene.add(block);

    // Base mounting foot
    const baseFoot = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.24, 1.78, 4, 0.03), anodizedMat);
    baseFoot.position.set(0, -0.88, 0);
    baseFoot.castShadow = true;
    baseFoot.receiveShadow = true;
    block.add(baseFoot);

    // Chamfered octagonal pillow-block housing via ExtrudeGeometry
    const hShape = new THREE.Shape();
    hShape.moveTo(-0.62, -0.78);
    hShape.lineTo(0.62, -0.78);
    hShape.lineTo(0.62, 0.38);
    hShape.lineTo(0.36, 0.66);
    hShape.lineTo(-0.36, 0.66);
    hShape.lineTo(-0.62, 0.38);
    hShape.closePath();
    const hGeo = new THREE.ExtrudeGeometry(hShape, { depth: 0.44, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 3 });
    hGeo.translate(0, 0, -0.22);
    hGeo.rotateY(Math.PI / 2);
    const outerCyl = new THREE.Mesh(hGeo, anodizedMat);
    outerCyl.castShadow = true;
    outerCyl.receiveShadow = true;
    block.add(outerCyl);

    // Split seam line + 4 hex socket cap screws
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.012, 1.30), steelMat);
    block.add(seam);

    for (const bz of [-0.46, 0.46]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 6), boltMat);
      bolt.position.set(0, 0.56, bz);
      bolt.castShadow = true;
      block.add(bolt);
      const fbolt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.09, 6), boltMat);
      fbolt.position.set(0, -0.74, bz * 1.62);
      block.add(fbolt);
    }

    // Outer bearing race ring visible on front/back faces
    for (const side of [-0.245, 0.245]) {
      const race = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.045, 16, 40), steelMat);
      race.rotation.y = Math.PI / 2;
      race.position.set(side, 0, 0);
      block.add(race);
    }

    // Individual steel ball bearings inside race (orbit at half shaft speed)
    const balls = new THREE.Group();
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      for (const side of [-0.22, 0.22]) {
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 14), boltMat);
        ball.position.set(side, Math.cos(a) * 0.48, Math.sin(a) * 0.48);
        balls.add(ball);
      }
    }
    block.add(balls);
    bearingBallGroups.push(balls);
  }

  // 3. Blue Precision Laser Inspection Scanner
  const scanMat = new THREE.MeshBasicMaterial({
    color: 0x58a6ff,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
  });
  const scanPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 1.8), scanMat);
  scanPlane.rotation.y = Math.PI / 2;
  scanPlane.position.set(0, 0.15, 0.72);
  scene.add(scanPlane);

  const scanRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.59, 0.012, 12, 48),
    new THREE.MeshBasicMaterial({ color: 0x58a6ff, transparent: true, opacity: 0.85 })
  );
  scanRing.rotation.y = Math.PI / 2;
  scanRing.position.set(0, 0.05, 0);
  scene.add(scanRing);

  const scanLight = new THREE.PointLight(0x58a6ff, 4.5, 2.5);
  scanLight.position.set(0, 0.55, 0.7);
  scene.add(scanLight);

  // Subtle inspection particles around scan ring
  const partGeo = new THREE.BufferGeometry();
  const pCount = 24;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const a = (i / pCount) * Math.PI * 2;
    pPos[i * 3] = 0;
    pPos[i * 3 + 1] = Math.cos(a) * 0.63 + 0.05;
    pPos[i * 3 + 2] = Math.sin(a) * 0.63;
  }
  partGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(
    partGeo,
    new THREE.PointsMaterial({ color: 0x79c0ff, size: 0.045, transparent: true, opacity: 0.85 })
  );
  scene.add(particles);

  const baseCamPos = new THREE.Vector3(3.55, 1.85, 4.25);

  return {
    renderer,
    scene,
    camera,
    update(t) {
      const tau = Math.PI * 2;
      // Seamless 1 full shaft rotation per 6s cycle; bearings orbit at 0.5x -> 0.5? Wait: for seamless 1-turn loop with 12 symmetric balls, 0.5 turn = 6 balls shifted = IDENTICAL!
      shaftGroup.rotation.x = t * tau;
      for (const bg of bearingBallGroups) {
        bg.rotation.x = t * tau * 0.5;
      }

      // Laser inspection sweep smoothly crosses shaft and returns symmetrically
      const sweepX = Math.sin(t * tau) * 1.85;
      scanPlane.position.x = sweepX;
      scanRing.position.x = sweepX;
      particles.position.x = sweepX;
      particles.rotation.x = -t * tau;
      scanLight.position.x = sweepX;
      // Dynamic ring radius matches stepped shaft diameter at sweepX
      const r = Math.abs(sweepX) < 0.72 ? 0.57 : Math.abs(sweepX) < 1.32 ? 0.45 : 0.35;
      scanRing.scale.set(r / 0.59, r / 0.59, 1);

      // Slow 3-quarter cinematic orbit (~6 degrees smooth periodic)
      const angle = Math.sin(t * tau) * 0.11;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      camera.position.set(
        baseCamPos.x * cosA - baseCamPos.z * sinA,
        baseCamPos.y + Math.sin(t * tau) * 0.08,
        baseCamPos.x * sinA + baseCamPos.z * cosA
      );
      camera.lookAt(0, 0.02, 0);
      rimLight.intensity = 16 + Math.sin(t * tau) * 3;
    },
  };
}
