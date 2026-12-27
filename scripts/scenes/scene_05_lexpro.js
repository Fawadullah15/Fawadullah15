import {
  THREE,
  RoundedBoxGeometry,
  createStudio,
  createMachinedSteelMaterial,
  createGoldMaterial,
  createLeatherMaterial,
  makeMicroGrainMaps,
} from './studio_common.js';

export function initScene(width, height) {
  const studio = createStudio(width, height, 0xd2a8ff, 0.14);
  const { renderer, scene, camera, render } = studio;
  camera.position.set(2.85, 2.22, 3.45);
  camera.lookAt(0.08, 0.05, 0);

  // /pbr-materials + /Texturemap: Pebbled sheen leather, brushed silver, brass, cotton-bond paper normal tooth
  const leatherMat = createLeatherMaterial(0x241a2b, 0x6b4694);
  const goldBrassMat = createGoldMaterial(0xd4af37);
  const silverMat = createMachinedSteelMaterial(0xcbd5e1, false, 2, 1, 0);
  const paperTooth = makeMicroGrainMaps(256, 256, [224, 218, 206], [238, 232, 222], 0.80, 0.94, 1.4);

  const docCanvas = document.createElement('canvas');
  docCanvas.width = 384; docCanvas.height = 512;
  const dctx = docCanvas.getContext('2d');
  dctx.fillStyle = '#ede8dc'; dctx.fillRect(0, 0, 384, 512);
  dctx.strokeStyle = '#c8bfb0'; dctx.lineWidth = 3; dctx.strokeRect(18, 18, 348, 476);
  dctx.fillStyle = '#2d1e3e'; dctx.font = 'bold 18px serif'; dctx.fillText('LEXPRO COUNSEL BRIEF', 42, 58);
  dctx.fillStyle = '#7c3aed'; dctx.fillRect(42, 68, 290, 2.5);
  dctx.fillStyle = '#3f3b36';
  for (let y = 96; y < 370; y += 22) dctx.fillRect(42, y, (y % 66 === 0) ? 210 : 288, 5);
  dctx.fillStyle = '#1e293b'; dctx.font = 'bold 13px monospace'; dctx.fillText('CASE REF #LX-2026-84A', 42, 425);
  dctx.strokeStyle = '#6d28d9'; dctx.beginPath(); dctx.moveTo(42, 456); dctx.bezierCurveTo(95, 435, 130, 470, 195, 444); dctx.stroke();

  const docTex = new THREE.CanvasTexture(docCanvas);
  docTex.colorSpace = THREE.SRGBColorSpace;
  const printedPageMat = new THREE.MeshPhysicalMaterial({
    map: docTex,
    normalMap: paperTooth.normalMap,
    normalScale: new THREE.Vector2(0.18, 0.18),
    roughness: 0.86,
    sheen: 0.25,
  });
  const plainPaperMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6e1d6,
    normalMap: paperTooth.normalMap,
    normalScale: new THREE.Vector2(0.22, 0.22),
    roughness: 0.88,
  });

  // 1. Pebbled Leather Portfolio + /gpu-instanse Perimeter Saddle Stitching + Silk Bookmark Ribbon
  const portfolio = new THREE.Group();
  portfolio.position.set(-0.74, -0.82, 0.14);
  portfolio.rotation.y = 0.24;
  scene.add(portfolio);

  const backCover = new THREE.Mesh(new RoundedBoxGeometry(1.76, 0.09, 2.26, 3, 0.03), leatherMat);
  backCover.castShadow = true; backCover.receiveShadow = true;
  portfolio.add(backCover);

  // /gpu-instanse: 44 perimeter saddle stitches bordering all 4 edges of the leather portfolio
  const dummy = new THREE.Object3D();
  const stitchCoords = [];
  for (let x = -0.82; x <= 0.82; x += 0.15) { stitchCoords.push([x, 0.047, -1.07], [x, 0.047, 1.07]); }
  for (let z = -0.94; z <= 0.94; z += 0.15) { stitchCoords.push([-0.82, 0.047, z], [0.82, 0.047, z]); }
  const stitchInst = new THREE.InstancedMesh(new RoundedBoxGeometry(0.055, 0.008, 0.018, 1, 0.002), goldBrassMat, stitchCoords.length);
  stitchCoords.forEach((p, idx) => {
    dummy.position.set(p[0], p[1], p[2]);
    dummy.rotation.set(0, Math.abs(p[0]) > 0.81 ? Math.PI / 2 : 0, 0);
    dummy.updateMatrix();
    stitchInst.setMatrixAt(idx, dummy.matrix);
  });
  stitchInst.instanceMatrix.needsUpdate = true;
  portfolio.add(stitchInst);

  for (const cz of [-1.06, 1.06]) {
    const clasp = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.10, 0.12, 2, 0.015), goldBrassMat);
    clasp.position.set(-0.82, 0.01, cz);
    portfolio.add(clasp);
  }

  // /mesh-details: Deep violet silk ribbon emerging from stack spine
  const ribbonMat = new THREE.MeshPhysicalMaterial({ color: 0x7c3aed, roughness: 0.45, sheen: 0.85, sheenColor: new THREE.Color(0xd8b4fe) });
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.012, 0.45), ribbonMat);
  ribbon.position.set(0.32, 0.06, 1.24);
  portfolio.add(ribbon);

  const stack = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.16, 2.08), plainPaperMat);
  stack.position.set(0.03, 0.125, 0); stack.castShadow = true;
  portfolio.add(stack);

  const pagePivot = new THREE.Group();
  pagePivot.position.set(-0.74, 0.215, 0);
  portfolio.add(pagePivot);

  const topPage = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.016, 2.06), printedPageMat);
  topPage.position.set(0.77, 0, 0); topPage.castShadow = true;
  pagePivot.add(topPage);

  const sealMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8dee9, metalness: 0.92, roughness: 0.18,
    emissive: 0x2e1065, emissiveIntensity: 0.4,
  });
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.022, 28), sealMat);
  seal.position.set(1.22, 0.016, 0.62);
  pagePivot.add(seal);

  const sealRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.165, 0.012, 10, 32),
    new THREE.MeshStandardMaterial({ color: 0xd2a8ff, emissive: 0xc084fc, emissiveIntensity: 4.4 })
  );
  sealRing.rotation.x = Math.PI / 2; sealRing.position.set(1.22, 0.018, 0.62);
  pagePivot.add(sealRing);

  // 2. Vertical Laser Verification Scanner + Inverse-Square Light Falloff + Instanced OCR Beads
  const scanBeamMat = new THREE.MeshStandardMaterial({ color: 0xe9d5ff, emissive: 0xc084fc, emissiveIntensity: 4.8 });
  const scanBeam = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.030, 0.036), scanBeamMat);
  scanBeam.position.set(0.03, 0.25, 0);
  portfolio.add(scanBeam);

  // /light-falloff: inverse-square PointLight moving across cotton paper surface
  const scanLight = new THREE.PointLight(0xd2a8ff, 1.6, 2.8, 2.0);
  scanLight.position.set(0.03, 0.42, 0);
  portfolio.add(scanLight);

  // /gpu-instanse: 18 sparkling optical verification beads riding the laser line
  const ocrInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.016, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xf5d0fe, emissive: 0xd2a8ff, emissiveIntensity: 4.5 }),
    18
  );
  for (let i = 0; i < 18; i++) {
    dummy.position.set(-0.68 + i * 0.08, 0.28, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    ocrInst.setMatrixAt(i, dummy.matrix);
  }
  ocrInst.instanceMatrix.needsUpdate = true;
  portfolio.add(ocrInst);

  const hudCanvas = document.createElement('canvas');
  hudCanvas.width = 256; hudCanvas.height = 148;
  const hctx = hudCanvas.getContext('2d');
  const hudTex = new THREE.CanvasTexture(hudCanvas);
  hudTex.colorSpace = THREE.SRGBColorSpace;

  function drawLegalHud(verified) {
    hctx.clearRect(0, 0, 256, 148);
    hctx.fillStyle = 'rgba(20, 16, 30, 0.88)'; hctx.fillRect(0, 0, 256, 148);
    hctx.strokeStyle = verified ? '#56d364' : '#d2a8ff'; hctx.lineWidth = 4; hctx.strokeRect(2, 2, 252, 144);
    hctx.fillStyle = '#d2a8ff'; hctx.font = 'bold 13px monospace'; hctx.fillText('LEXPRO AI VERIFIER', 16, 28);
    hctx.fillStyle = '#f8fafc'; hctx.font = 'bold 17px sans-serif'; hctx.fillText(verified ? 'DOCUMENT VERIFIED ✓' : 'SCANNING CLAUSES...', 16, 68);
    hctx.fillStyle = verified ? '#56d364' : '#a78bfa'; hctx.font = 'bold 13px monospace'; hctx.fillText(verified ? 'SHA-256 SEAL VALID' : 'CHECKING PRECEDENT', 16, 108);
    hudTex.needsUpdate = true;
  }

  const glassPanel = new THREE.Mesh(
    new RoundedBoxGeometry(1.12, 0.64, 0.024, 3, 0.015),
    new THREE.MeshPhysicalMaterial({ map: hudTex, transparent: true, opacity: 0.94, roughness: 0.14, clearcoat: 1.0 })
  );
  glassPanel.position.set(0.10, 0.88, -0.58); glassPanel.rotation.x = -0.18;
  portfolio.add(glassPanel);

  // 3. Precision Brushed Silver Scales of Justice + /mesh-details Fulcrum Needle & Calibrated Weights
  const scales = new THREE.Group();
  scales.position.set(1.06, -0.84, -0.22);
  scene.add(scales);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.48, 0.16, 8), silverMat);
  base.position.y = 0.08; base.castShadow = true;
  scales.add(base);

  const baseTrim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.018, 10, 32), goldBrassMat);
  baseTrim.rotation.x = Math.PI / 2; baseTrim.position.y = 0.16;
  scales.add(baseTrim);

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.082, 1.66, 16), silverMat);
  pillar.position.y = 0.91; pillar.castShadow = true;
  scales.add(pillar);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), goldBrassMat);
  finial.position.y = 1.76;
  scales.add(finial);

  const beamPivot = new THREE.Group();
  beamPivot.position.y = 1.68;
  scales.add(beamPivot);

  const beam = new THREE.Mesh(new RoundedBoxGeometry(1.44, 0.055, 0.055, 2, 0.015), silverMat);
  beam.castShadow = true;
  beamPivot.add(beam);

  // Center fulcrum pointer needle pointing upward from beam
  const pointer = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.24, 4), goldBrassMat);
  pointer.position.y = 0.12;
  beamPivot.add(pointer);

  const pans = [];
  for (const sx of [-0.66, 0.66]) {
    const hook = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), goldBrassMat);
    hook.position.set(sx, 0, 0); beamPivot.add(hook);

    const panGroup = new THREE.Group(); panGroup.position.set(sx, 0, 0);
    beamPivot.add(panGroup);

    const rimRadius = 0.22, dropY = -0.66;
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      const lineCurve = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * rimRadius, dropY, Math.sin(a) * rimRadius));
      panGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lineCurve, 2, 0.009, 6, false), silverMat));
    }

    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.055, 24), silverMat);
    pan.position.y = dropY - 0.025; pan.castShadow = true;
    panGroup.add(pan);

    const panRim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.012, 8, 24), goldBrassMat);
    panRim.rotation.x = Math.PI / 2; panRim.position.y = dropY;
    panGroup.add(panRim);

    // Calibrated brass weight cylinder sitting inside right pan
    if (sx > 0) {
      const wt = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.11, 16), goldBrassMat);
      wt.position.y = dropY + 0.05;
      panGroup.add(wt);
    }
    pans.push(panGroup);
  }

  const baseCam = new THREE.Vector3(2.85, 2.22, 3.45);

  return {
    renderer,
    render,
    scene,
    camera,
    update(t) {
      const tau = Math.PI * 2;
      pagePivot.rotation.z = 0.14 - 0.14 * Math.cos(t * tau);

      const tilt = Math.sin(t * tau) * 0.11;
      beamPivot.rotation.z = tilt;
      for (const p of pans) p.rotation.z = -tilt;

      const scanZ = t < 0.72 ? -0.92 + (t / 0.72) * 1.84 : 0.92 - ((t - 0.72) / 0.28) * 1.84;
      scanBeam.position.z = scanZ;
      scanLight.position.z = scanZ;
      ocrInst.position.z = scanZ;

      const verified = t >= 0.56 && t <= 0.88;
      sealMat.emissive.setHex(verified ? 0xd2a8ff : 0x2e1065);
      sealMat.emissiveIntensity = verified ? 4.4 : 0.4;
      sealRing.scale.setScalar(verified ? 1.15 + 0.12 * Math.sin(t * tau * 4) : 1.0);
      drawLegalHud(verified);

      glassPanel.position.y = 0.88 + Math.sin(t * tau) * 0.04;

      const dolly = Math.sin(t * tau) * 0.20;
      camera.position.set(baseCam.x - dolly * 0.45, baseCam.y + Math.cos(t * tau) * 0.06, baseCam.z - dolly * 0.85);
      camera.lookAt(0.08, 0.08, 0);
    },
  };
}
