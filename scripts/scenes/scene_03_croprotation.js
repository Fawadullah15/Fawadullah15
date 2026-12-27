import {
  THREE,
  RoundedBoxGeometry,
  createStudio,
  createMachinedSteelMaterial,
  createAnodizedMaterial,
  createGoldMaterial,
  createBotanicalMaterial,
  makeMicroGrainMaps,
} from './studio_common.js';

export function initScene(width, height) {
  const studio = createStudio(width, height, 0x56d364, 0.14);
  const { renderer, scene, camera, render } = studio;
  camera.position.set(3.25, 2.05, 3.65);
  camera.lookAt(0, 0.08, 0);

  // /Texturemap: Multi-channel organic topsoil + clay + subsoil PBR maps
  const loamMaps = makeMicroGrainMaps(512, 512, [48, 32, 22], [88, 60, 40], 0.80, 0.96, 3.2);
  const clayMaps = makeMicroGrainMaps(256, 256, [108, 58, 34], [156, 94, 58], 0.82, 0.95, 2.6);
  const subsoilMaps = makeMicroGrainMaps(256, 256, [66, 58, 48], [116, 102, 86], 0.88, 0.98, 3.0);

  const loamMat = new THREE.MeshPhysicalMaterial({
    map: loamMaps.map,
    normalMap: loamMaps.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: loamMaps.roughnessMap,
    roughness: 0.92,
  });
  const clayMat = new THREE.MeshPhysicalMaterial({
    map: clayMaps.map,
    normalMap: clayMaps.normalMap,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughnessMap: clayMaps.roughnessMap,
    roughness: 0.90,
  });
  const subsoilMat = new THREE.MeshPhysicalMaterial({
    map: subsoilMaps.map,
    normalMap: subsoilMaps.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: subsoilMaps.roughnessMap,
    roughness: 0.94,
  });

  const block = new THREE.Group();
  block.position.y = -0.18;
  scene.add(block);

  // 1. 3-Strata Soil Cutaway Block + /mesh-details Anodized Steel Core Containment Frame
  const s1 = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.36, 2.4, 2, 0.02), loamMat);
  s1.position.y = 0.34; s1.castShadow = true; s1.receiveShadow = true;
  block.add(s1);

  const s2 = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.28, 2.4, 2, 0.015), clayMat);
  s2.position.y = 0.03; s2.castShadow = true;
  block.add(s2);

  const s3 = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.28, 2.4, 2, 0.02), subsoilMat);
  s3.position.y = -0.25; s3.castShadow = true;
  block.add(s3);

  const trayMat = createAnodizedMaterial(0x161b22);
  const tray = new THREE.Mesh(new RoundedBoxGeometry(3.28, 0.08, 2.48, 2, 0.015), trayMat);
  tray.position.y = -0.42;
  tray.castShadow = true;
  block.add(tray);

  // 2. Drip Irrigation Pipework, Machined Brass Emitters & Instanced Water Drops
  const pipeMat = createAnodizedMaterial(0x1c2430, 0.32, 0.45);
  const brassMat = createGoldMaterial(0xd4af37);
  const titaniumMat = createMachinedSteelMaterial(0xc0ccd8);

  const headerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 2.4, 12), pipeMat);
  headerPipe.rotation.z = Math.PI / 2;
  headerPipe.position.set(0, 0.535, -1.08);
  block.add(headerPipe);

  const dummy = new THREE.Object3D();
  const nozzlePos = [];
  for (const px of [-0.95, 0.02, 0.96]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.18, 12), pipeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(px, 0.525, 0.0);
    block.add(pipe);
    for (let nz = -0.84; nz <= 0.84; nz += 0.42) {
      nozzlePos.push([px, 0.525, nz]);
    }
  }

  // /gpu-instanse: Brass drip emitters along pipes
  const nozzleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.032, 0.032, 0.035, 8), brassMat, nozzlePos.length);
  nozzlePos.forEach((p, idx) => {
    dummy.position.set(p[0], p[1], p[2]);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    nozzleInst.setMatrixAt(idx, dummy.matrix);
  });
  nozzleInst.instanceMatrix.needsUpdate = true;
  block.add(nozzleInst);

  // /gpu-instanse: 18 glistening dynamic water droplets
  const dropCount = 18;
  const waterInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.036, 10, 10),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 3.4, roughness: 0.05, clearcoat: 1.0 }),
    dropCount
  );
  const waterDrops = [];
  for (let i = 0; i < dropCount; i++) {
    waterDrops.push({ row: [-0.95, 0.02, 0.96][i % 3], phase: i / dropCount });
  }
  block.add(waterInst);

  // 3. Waxy PBR Botanical Foliage: 2x Wheat Tufts, Maize with Tapered Tassels, Legumes
  const wheatMat = createBotanicalMaterial(0xe3b341);
  const maizeMat = createBotanicalMaterial(0x2ea043);
  const legumeMat = createBotanicalMaterial(0x56d364);
  const swayPlants = [];

  const leafCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.14, 0.09, 0),
    new THREE.Vector3(0.28, 0.04, 0.03),
    new THREE.Vector3(0.38, -0.09, 0.05),
  ]);
  const curvedLeafGeo = new THREE.TubeGeometry(leafCurve, 12, 0.022, 6, false);
  curvedLeafGeo.scale(1, 0.35, 1.9);

  for (let idx = 0; idx < 7; idx++) {
    const rz = -0.88 + idx * 0.29;

    for (const dx of [-0.08, 0.06]) {
      const wGrp = new THREE.Group();
      wGrp.position.set(-1.08 + dx, 0.50, rz + (dx > 0 ? 0.05 : -0.04));
      const stalkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(dx * 0.15, 0.28, 0),
        new THREE.Vector3(dx * 0.4, 0.54, 0.02),
      ]);
      const stalk = new THREE.Mesh(new THREE.TubeGeometry(stalkCurve, 8, 0.011, 6, false), wheatMat);
      stalk.castShadow = true;
      wGrp.add(stalk);

      for (let k = 0; k < 4; k++) {
        const ker = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), wheatMat);
        ker.scale.set(0.85, 1.75, 0.85);
        ker.position.set(dx * 0.42 + (k % 2 === 0 ? 0.012 : -0.012), 0.48 + k * 0.042, 0.02);
        ker.rotation.z = k % 2 === 0 ? -0.25 : 0.25;
        wGrp.add(ker);
      }
      block.add(wGrp);
      swayPlants.push({ grp: wGrp, phase: rz * 2.2 + dx * 4, amp: 0.10 });
    }

    const mGrp = new THREE.Group();
    mGrp.position.set(0.0, 0.50, rz);
    const mStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.78, 8), maizeMat);
    mStalk.position.y = 0.39; mStalk.castShadow = true;
    mGrp.add(mStalk);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 6), wheatMat);
    tassel.position.y = 0.83;
    mGrp.add(tassel);

    for (let li = 0; li < 4; li++) {
      const lf = new THREE.Mesh(curvedLeafGeo, maizeMat);
      lf.position.y = 0.22 + li * 0.13;
      lf.rotation.y = li * 1.65 + idx * 0.4;
      lf.castShadow = true;
      mGrp.add(lf);
    }
    block.add(mGrp);
    swayPlants.push({ grp: mGrp, phase: rz * 1.8 + 0.8, amp: 0.085 });

    const lGrp = new THREE.Group();
    lGrp.position.set(0.96, 0.50, rz);
    const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.020, 0.26, 6), maizeMat);
    lStem.position.y = 0.13;
    lGrp.add(lStem);
    for (const [lx, lz] of [[0.09, 0.05], [-0.09, 0.04], [0.02, -0.09], [0, 0.10], [-0.06, -0.06]]) {
      const lf = new THREE.Mesh(new THREE.SphereGeometry(0.076, 10, 8), legumeMat);
      lf.scale.set(1.25, 0.32, 0.92);
      lf.position.set(lx, 0.24, lz);
      lf.castShadow = true;
      lGrp.add(lf);
    }
    block.add(lGrp);
    swayPlants.push({ grp: lGrp, phase: rz * 2.5 + 1.5, amp: 0.075 });
  }

  // 4. Sculpted Branching Root Networks along Cutaway Wall
  const rootMat = new THREE.MeshPhysicalMaterial({ color: 0xe6dac3, roughness: 0.78, sheen: 0.35 });
  const rootSystems = [];
  for (const rx of [-1.05, -0.02, 0.96]) {
    for (const branch of [-1, 0, 1]) {
      const rc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(rx, 0.50, 1.208),
        new THREE.Vector3(rx + branch * 0.10, 0.28, 1.212),
        new THREE.Vector3(rx + branch * 0.22, 0.04, 1.212),
        new THREE.Vector3(rx + branch * 0.30, -0.18, 1.208),
      ]);
      block.add(new THREE.Mesh(new THREE.TubeGeometry(rc, 12, 0.014, 6, false), rootMat));
      rootSystems.push(rc);
    }
  }

  // 5. Soil Probe Towers with LoRa Telemetry Antennas & HDR LED Collars
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x56d364, emissive: 0x56d364, emissiveIntensity: 4.6 });
  for (const [sx, sz] of [[-0.54, 0.62], [0.48, 0.52], [-0.45, -0.52]]) {
    const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.42, 12), titaniumMat);
    probe.position.set(sx, 0.68, sz); probe.castShadow = true;
    block.add(probe);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.010, 0.18, 8), trayMat);
    ant.position.set(sx + 0.015, 0.96, sz);
    block.add(ant);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.012, 8, 24), ledMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(sx, 0.84, sz);
    block.add(collar);
  }

  // /light-falloff: inverse-square moisture PointLight + traveling root beads
  const moistureLight = new THREE.PointLight(0x38bdf8, 2.8, 2.6, 2.0);
  block.add(moistureLight);
  const mWaveMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 4.6, transparent: true, opacity: 0.92 });
  const mSignal = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 14), mWaveMat);
  block.add(mSignal);

  const rootPulseBeads = [3, 4, 5].map((rIdx) => {
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x56d364, emissive: 0x56d364, emissiveIntensity: 4.4 })
    );
    block.add(b);
    return { mesh: b, curve: rootSystems[rIdx] };
  });

  const baseCam = new THREE.Vector3(3.25, 2.05, 3.65);

  return {
    renderer,
    render,
    scene,
    camera,
    update(t) {
      const tau = Math.PI * 2;
      for (const p of swayPlants) {
        p.grp.rotation.z = Math.sin(t * tau + p.phase) * p.amp;
        p.grp.rotation.x = Math.cos(t * tau + p.phase * 0.7) * (p.amp * 0.45);
      }

      for (let i = 0; i < dropCount; i++) {
        const d = waterDrops[i];
        const u = (t * 2 + d.phase) % 1.0;
        dummy.position.set(d.row, 0.525, -1.04 + u * 2.08);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.85, 0.75, 1.35);
        dummy.updateMatrix();
        waterInst.setMatrixAt(i, dummy.matrix);
      }
      waterInst.instanceMatrix.needsUpdate = true;

      mSignal.position.set(-0.02, 0.72 - t * 0.86, 1.22);
      moistureLight.position.copy(mSignal.position);
      moistureLight.intensity = 2.6 * Math.sin(t * Math.PI);
      mSignal.scale.setScalar(0.75 + 0.55 * Math.sin(t * Math.PI));
      mWaveMat.opacity = Math.sin(t * Math.PI);

      for (const rp of rootPulseBeads) {
        const u = (t * 2) % 1.0;
        rp.mesh.position.copy(rp.curve.getPoint(u));
      }

      ledMat.emissiveIntensity = 3.2 + 2.2 * Math.sin(t * tau * 2);

      const ang = Math.sin(t * tau) * 0.085;
      camera.position.set(
        baseCam.x * Math.cos(ang) - baseCam.z * Math.sin(ang),
        baseCam.y + Math.sin(t * tau) * 0.055,
        baseCam.x * Math.sin(ang) + baseCam.z * Math.cos(ang)
      );
      camera.lookAt(0, 0.12, 0);
    },
  };
}
