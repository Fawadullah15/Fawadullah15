import { THREE, RoundedBoxGeometry, createStudio, makeBrushedMetalTexture, makeNoiseTexture } from './studio_common.js';

export function initScene(width, height) {
  const { renderer, scene, camera } = createStudio(width, height, 0x56d364);
  camera.position.set(3.25, 2.05, 3.65);
  camera.lookAt(0, 0.08, 0);

  // Rich procedural topsoil texture with damp irrigation furrows & organic loam
  const soilCanvas = document.createElement('canvas');
  soilCanvas.width = 512;
  soilCanvas.height = 512;
  const sctx = soilCanvas.getContext('2d');
  sctx.fillStyle = '#3b2618';
  sctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const shade = 28 + Math.random() * 44;
    sctx.fillStyle = `rgb(${(shade * 1.35) | 0}, ${shade | 0}, ${(shade * 0.65) | 0})`;
    sctx.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }
  // Darker damp furrow strips aligned with irrigation tubes
  for (const fx of [100, 256, 412]) {
    const g = sctx.createLinearGradient(fx - 45, 0, fx + 45, 0);
    g.addColorStop(0, 'rgba(18, 12, 8, 0)');
    g.addColorStop(0.5, 'rgba(14, 22, 16, 0.65)');
    g.addColorStop(1, 'rgba(18, 12, 8, 0)');
    sctx.fillStyle = g;
    sctx.fillRect(fx - 45, 0, 90, 512);
  }
  const soilTex = new THREE.CanvasTexture(soilCanvas);
  const bumpSoil = makeNoiseTexture(256, 256, [25, 20, 15], [140, 110, 85]);

  const loamMat = new THREE.MeshStandardMaterial({
    color: 0x73523c,
    map: soilTex,
    roughness: 0.94,
    bumpMap: bumpSoil,
    bumpScale: 0.055,
  });
  const clayMat = new THREE.MeshStandardMaterial({
    color: 0x7c4628,
    roughness: 0.90,
    bumpMap: makeNoiseTexture(256, 256, [85, 48, 28], [145, 88, 52]),
    bumpScale: 0.045,
  });
  const subsoilMat = new THREE.MeshStandardMaterial({
    color: 0x4c433a,
    roughness: 0.96,
    bumpMap: makeNoiseTexture(256, 256, [52, 46, 40], [118, 106, 90]),
    bumpScale: 0.06,
  });

  const block = new THREE.Group();
  block.position.y = -0.18;
  scene.add(block);

  // 1. 3-Strata Agricultural Soil Cutaway Block
  const s1 = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.36, 2.4, 2, 0.02), loamMat);
  s1.position.y = 0.34;
  s1.castShadow = true;
  s1.receiveShadow = true;
  block.add(s1);

  const s2 = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.28, 2.4, 2, 0.015), clayMat);
  s2.position.y = 0.03;
  s2.castShadow = true;
  block.add(s2);

  const s3 = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.28, 2.4, 2, 0.02), subsoilMat);
  s3.position.y = -0.25;
  s3.castShadow = true;
  block.add(s3);

  // 2. Sculpted Drip Irrigation Pipework & Moving Glistening Water Packets
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x1c2430, roughness: 0.35, metalness: 0.55 });
  const headerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 2.4, 12), pipeMat);
  headerPipe.rotation.z = Math.PI / 2;
  headerPipe.position.set(0, 0.535, -1.08);
  block.add(headerPipe);

  for (const px of [-0.95, 0.02, 0.96]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.18, 12), pipeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(px, 0.525, 0.0);
    block.add(pipe);
  }

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.1,
    roughness: 0.08,
    clearcoat: 1.0,
  });
  const waterDrops = [];
  for (let i = 0; i < 12; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), waterMat);
    d.scale.set(0.85, 0.75, 1.35);
    block.add(d);
    waterDrops.push({ mesh: d, row: [-0.95, 0.02, 0.96][i % 3], phase: i / 12 });
  }

  // 3. Organic Sculpted Crops: Golden Curved Wheat, Bowed-Leaf Maize, Layered Trifoliate Legumes
  const wheatMat = new THREE.MeshStandardMaterial({ color: 0xe3b341, roughness: 0.62 });
  const maizeMat = new THREE.MeshStandardMaterial({ color: 0x2ea043, roughness: 0.52, side: THREE.DoubleSide });
  const legumeMat = new THREE.MeshStandardMaterial({ color: 0x56d364, roughness: 0.45 });
  const swayPlants = [];

  // Reusable curved maize leaf blade geometry
  const leafCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.14, 0.09, 0),
    new THREE.Vector3(0.28, 0.04, 0.03),
    new THREE.Vector3(0.38, -0.09, 0.05),
  ]);
  const curvedLeafGeo = new THREE.TubeGeometry(leafCurve, 12, 0.022, 6, false);
  curvedLeafGeo.scale(1, 0.35, 1.9);

  for (let idx = 0; idx < 6; idx++) {
    const rz = -0.84 + idx * 0.33;

    // Row 1: Golden Wheat Clusters (multi-culm natural tufts + segmented grain heads)
    for (const dx of [-0.08, 0.06]) {
      const wGrp = new THREE.Group();
      wGrp.position.set(-1.08 + dx, 0.50, rz + (dx > 0 ? 0.06 : -0.04));
      const stalkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(dx * 0.15, 0.28, 0),
        new THREE.Vector3(dx * 0.4, 0.54, 0.02),
      ]);
      const stalk = new THREE.Mesh(new THREE.TubeGeometry(stalkCurve, 8, 0.011, 6, false), wheatMat);
      stalk.castShadow = true;
      wGrp.add(stalk);

      // Bristled grain head made of overlapping kernels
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

    // Row 2: Tall Sculpted Maize Plants with Tassel & Arched Leaves
    const mGrp = new THREE.Group();
    mGrp.position.set(0.0, 0.50, rz);
    const mStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.78, 8), maizeMat);
    mStalk.position.y = 0.39;
    mStalk.castShadow = true;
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

    // Row 3: Lush Bushy Legumes (trifoliate nitrogen-fixing canopy)
    const lGrp = new THREE.Group();
    lGrp.position.set(0.96, 0.50, rz);
    const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.020, 0.26, 6), maizeMat);
    lStem.position.y = 0.13;
    lGrp.add(lStem);
    const leafDirs = [[0.09, 0.05], [-0.09, 0.04], [0.02, -0.09], [0, 0.10], [-0.06, -0.06]];
    for (let j = 0; j < leafDirs.length; j++) {
      const [lx, lz] = leafDirs[j];
      const lf = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), legumeMat);
      lf.scale.set(1.25, 0.32, 0.92);
      lf.position.set(lx, 0.22 + (j % 2) * 0.06, lz);
      lf.rotation.set(lz * 2, j * 0.8, -lx * 2);
      lf.castShadow = true;
      lGrp.add(lf);
    }
    block.add(lGrp);
    swayPlants.push({ grp: lGrp, phase: rz * 2.5 + 1.5, amp: 0.075 });
  }

  // 4. Sculpted Branching Curved Root Networks along Cutaway Wall
  const rootMat = new THREE.MeshStandardMaterial({ color: 0xe2d5be, roughness: 0.82 });
  const rootSystems = [];
  for (const rx of [-1.05, -0.02, 0.96]) {
    for (const branch of [-1, 0, 1]) {
      const rc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(rx, 0.50, 1.208),
        new THREE.Vector3(rx + branch * 0.10, 0.28, 1.212),
        new THREE.Vector3(rx + branch * 0.22, 0.04, 1.212),
        new THREE.Vector3(rx + branch * 0.30, -0.18, 1.208),
      ]);
      const rm = new THREE.Mesh(new THREE.TubeGeometry(rc, 12, 0.014, 6, false), rootMat);
      block.add(rm);
      rootSystems.push(rc);
    }
  }

  // 5. Brushed Titanium Soil Telemetry Probe & Traveling Root-Zone Moisture Wavefront
  const sensorMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.92, roughness: 0.20, roughnessMap: makeBrushedMetalTexture() });
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x56d364, emissive: 0x56d364, emissiveIntensity: 2.2 });
  for (const [sx, sz] of [[-0.54, 0.62], [0.48, 0.52], [-0.45, -0.52]]) {
    const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.42, 12), sensorMat);
    probe.position.set(sx, 0.68, sz);
    probe.castShadow = true;
    block.add(probe);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.012, 8, 24), ledMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(sx, 0.84, sz);
    block.add(collar);
  }

  // Glowing Moisture Signal Wave + Root Tracer Beads descending from Probe into Roots
  const mWaveMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
  const mSignal = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), mWaveMat);
  block.add(mSignal);

  const rootPulseBeads = [3, 4, 5].map((rIdx) => {
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x56d364, transparent: true, opacity: 0.9 })
    );
    block.add(b);
    return { mesh: b, curve: rootSystems[rIdx] };
  });

  const baseCam = new THREE.Vector3(3.25, 2.05, 3.65);

  return {
    renderer,
    scene,
    camera,
    update(t) {
      const tau = Math.PI * 2;
      // Layer 1: Natural phase-delayed crop breeze swaying wheat, maize, and legume canopies
      for (const p of swayPlants) {
        p.grp.rotation.z = Math.sin(t * tau + p.phase) * p.amp;
        p.grp.rotation.x = Math.cos(t * tau + p.phase * 0.7) * (p.amp * 0.45);
      }

      // Layer 2: Irrigation flow + sensor moisture signal penetrating clay/loam root zones
      for (const d of waterDrops) {
        const u = (t * 2 + d.phase) % 1.0;
        d.mesh.position.set(d.row, 0.525, -1.04 + u * 2.08);
      }

      // Moisture pulse drops down front cutaway & illuminates branching roots
      mSignal.position.set(-0.02, 0.72 - t * 0.86, 1.22);
      mSignal.scale.setScalar(0.75 + 0.55 * Math.sin(t * Math.PI));
      mWaveMat.opacity = Math.sin(t * Math.PI);

      for (const rp of rootPulseBeads) {
        const u = (t * 2) % 1.0;
        rp.mesh.position.copy(rp.curve.getPoint(u));
      }

      ledMat.emissiveIntensity = 1.4 + 1.4 * Math.sin(t * tau * 2);

      // Layer 3: Gentle orbital parallax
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
