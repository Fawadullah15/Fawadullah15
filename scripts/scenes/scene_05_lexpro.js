import { THREE, RoundedBoxGeometry, createStudio, makeBrushedMetalTexture, makeNoiseTexture } from './studio_common.js';

export function initScene(width, height) {
  const { renderer, scene, camera } = createStudio(width, height, 0xd2a8ff);
  camera.position.set(2.85, 2.22, 3.45);
  camera.lookAt(0.08, 0.05, 0);

  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x241a2b,
    roughness: 0.68,
    metalness: 0.14,
    bumpMap: makeNoiseTexture(256, 256, [24, 18, 30], [56, 42, 66]),
    bumpScale: 0.03,
  });

  const goldBrassMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    metalness: 0.90,
    roughness: 0.22,
  });

  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee9,
    metalness: 0.95,
    roughness: 0.18,
    roughnessMap: makeBrushedMetalTexture(256, 256, false, 190, 28),
  });

  // Printable high-DPI cotton-bond legal contract sheet texture
  const docCanvas = document.createElement('canvas');
  docCanvas.width = 384;
  docCanvas.height = 512;
  const dctx = docCanvas.getContext('2d');
  dctx.fillStyle = '#ede8dc';
  dctx.fillRect(0, 0, 384, 512);
  dctx.strokeStyle = '#c8bfb0';
  dctx.lineWidth = 3;
  dctx.strokeRect(18, 18, 348, 476);
  dctx.fillStyle = '#2d1e3e';
  dctx.font = 'bold 18px serif';
  dctx.fillText('LEXPRO COUNSEL BRIEF', 42, 58);
  dctx.fillStyle = '#7c3aed';
  dctx.fillRect(42, 68, 290, 2.5);
  dctx.fillStyle = '#3f3b36';
  for (let y = 96; y < 370; y += 22) {
    const w = (y % 66 === 0) ? 210 : 288;
    dctx.fillRect(42, y, w, 5);
  }
  dctx.fillStyle = '#1e293b';
  dctx.font = 'bold 13px monospace';
  dctx.fillText('CASE REF #LX-2026-84A', 42, 425);
  dctx.strokeStyle = '#6d28d9';
  dctx.beginPath();
  dctx.moveTo(42, 456);
  dctx.bezierCurveTo(95, 435, 130, 470, 195, 444);
  dctx.stroke();

  const printedPageMat = new THREE.MeshStandardMaterial({
    map: new THREE.CanvasTexture(docCanvas),
    roughness: 0.85,
    metalness: 0.02,
  });
  const plainPaperMat = new THREE.MeshStandardMaterial({ color: 0xe6e1d6, roughness: 0.88 });

  // 1. Leather Legal Portfolio & Cotton-Bond Contract Stack
  const portfolio = new THREE.Group();
  portfolio.position.set(-0.74, -0.82, 0.14);
  portfolio.rotation.y = 0.24;
  scene.add(portfolio);

  const backCover = new THREE.Mesh(new RoundedBoxGeometry(1.76, 0.09, 2.26, 3, 0.03), leatherMat);
  backCover.castShadow = true;
  backCover.receiveShadow = true;
  portfolio.add(backCover);

  // Brass corner clasp accents on leather portfolio
  for (const cz of [-1.06, 1.06]) {
    const clasp = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.10, 0.12, 2, 0.015), goldBrassMat);
    clasp.position.set(-0.82, 0.01, cz);
    portfolio.add(clasp);
  }

  // Stacked documents
  const stack = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.16, 2.08), plainPaperMat);
  stack.position.set(0.03, 0.125, 0);
  stack.castShadow = true;
  portfolio.add(stack);

  // Animated Turning Top Page with Printed Typography + Embossed Authentication Seal
  const pagePivot = new THREE.Group();
  pagePivot.position.set(-0.74, 0.215, 0);
  portfolio.add(pagePivot);

  const topPage = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.016, 2.06), printedPageMat);
  topPage.position.set(0.77, 0, 0);
  topPage.castShadow = true;
  pagePivot.add(topPage);

  const sealMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee9,
    metalness: 0.90,
    roughness: 0.18,
    emissive: 0x2e1065,
    emissiveIntensity: 0.35,
  });
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.022, 28), sealMat);
  seal.position.set(1.22, 0.016, 0.62);
  pagePivot.add(seal);

  const sealRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.165, 0.012, 10, 32),
    new THREE.MeshBasicMaterial({ color: 0xd2a8ff, transparent: true, opacity: 0.75 })
  );
  sealRing.rotation.x = Math.PI / 2;
  sealRing.position.set(1.22, 0.018, 0.62);
  pagePivot.add(sealRing);

  // 2. Vertical Laser Verification Scanner & Floating Frosted AI Verification HUD
  const scanBeamMat = new THREE.MeshBasicMaterial({
    color: 0xd2a8ff,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
  });
  const scanBeam = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.032, 0.04), scanBeamMat);
  scanBeam.position.set(0.03, 0.25, 0);
  portfolio.add(scanBeam);

  // Frosted Glass AI Authentication Overlay Panel floating cleanly beside folio edge
  const hudCanvas = document.createElement('canvas');
  hudCanvas.width = 256;
  hudCanvas.height = 148;
  const hctx = hudCanvas.getContext('2d');
  const hudTex = new THREE.CanvasTexture(hudCanvas);

  function drawLegalHud(verified) {
    hctx.clearRect(0, 0, 256, 148);
    hctx.fillStyle = 'rgba(20, 16, 30, 0.86)';
    hctx.fillRect(0, 0, 256, 148);
    hctx.strokeStyle = verified ? '#56d364' : '#d2a8ff';
    hctx.lineWidth = 4;
    hctx.strokeRect(2, 2, 252, 144);
    hctx.fillStyle = '#d2a8ff';
    hctx.font = 'bold 13px monospace';
    hctx.fillText('LEXPRO AI VERIFIER', 16, 28);
    hctx.fillStyle = '#f8fafc';
    hctx.font = 'bold 17px sans-serif';
    hctx.fillText(verified ? 'DOCUMENT VERIFIED ✓' : 'SCANNING CLAUSES...', 16, 68);
    hctx.fillStyle = verified ? '#56d364' : '#a78bfa';
    hctx.font = 'bold 13px monospace';
    hctx.fillText(verified ? 'SHA-256 SEAL VALID' : 'CHECKING PRECEDENT', 16, 108);
    hudTex.needsUpdate = true;
  }

  const glassPanel = new THREE.Mesh(
    new RoundedBoxGeometry(1.12, 0.64, 0.024, 3, 0.015),
    new THREE.MeshStandardMaterial({ map: hudTex, transparent: true, opacity: 0.92, roughness: 0.2 })
  );
  glassPanel.position.set(0.10, 0.88, -0.58);
  glassPanel.rotation.x = -0.18;
  portfolio.add(glassPanel);

  // 3. Precision Brushed Silver Scales of Justice (exact apex-to-rim suspension geometry)
  const scales = new THREE.Group();
  scales.position.set(1.06, -0.84, -0.22);
  scene.add(scales);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.48, 0.16, 8), silverMat);
  base.position.y = 0.08;
  base.castShadow = true;
  scales.add(base);

  const baseTrim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.018, 10, 32), goldBrassMat);
  baseTrim.rotation.x = Math.PI / 2;
  baseTrim.position.y = 0.16;
  scales.add(baseTrim);

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.082, 1.66, 16), silverMat);
  pillar.position.y = 0.91;
  pillar.castShadow = true;
  scales.add(pillar);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), silverMat);
  finial.position.y = 1.76;
  scales.add(finial);

  const beamPivot = new THREE.Group();
  beamPivot.position.y = 1.68;
  scales.add(beamPivot);

  const beam = new THREE.Mesh(new RoundedBoxGeometry(1.44, 0.055, 0.055, 2, 0.015), silverMat);
  beam.castShadow = true;
  beamPivot.add(beam);

  const pans = [];
  for (const sx of [-0.66, 0.66]) {
    const hook = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), goldBrassMat);
    hook.position.set(sx, 0, 0);
    beamPivot.add(hook);

    const panGroup = new THREE.Group();
    panGroup.position.set(sx, 0, 0);
    beamPivot.add(panGroup);

    // Exact 3D point-to-point suspension struts from hook (0,0,0) to pan rim at y = -0.66
    const rimRadius = 0.22;
    const dropY = -0.66;
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      const lineCurve = new THREE.LineCurve3(
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.cos(a) * rimRadius, dropY, Math.sin(a) * rimRadius)
      );
      const cord = new THREE.Mesh(new THREE.TubeGeometry(lineCurve, 2, 0.009, 6, false), silverMat);
      panGroup.add(cord);
    }

    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.055, 24), silverMat);
    pan.position.y = dropY - 0.025;
    pan.castShadow = true;
    panGroup.add(pan);

    const panRim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.012, 8, 24), goldBrassMat);
    panRim.rotation.x = Math.PI / 2;
    panRim.position.y = dropY;
    panGroup.add(panRim);

    pans.push(panGroup);
  }

  const baseCam = new THREE.Vector3(2.85, 2.22, 3.45);

  return {
    renderer,
    scene,
    camera,
    update(t) {
      const tau = Math.PI * 2;
      // Layer 1: Document sheet turns smoothly up & settles; Scales rock smoothly with counter-balanced pans
      pagePivot.rotation.z = 0.14 - 0.14 * Math.cos(t * tau);

      const tilt = Math.sin(t * tau) * 0.11;
      beamPivot.rotation.z = tilt;
      for (const p of pans) {
        p.rotation.z = -tilt;
      }

      // Layer 2: Vertical OCR verification beam scans across contract and locks Verified state at seal
      const scanPos = -0.92 + ((t * 1.15) % 1.0) * 1.84;
      scanBeam.position.z = t < 0.72 ? -0.92 + (t / 0.72) * 1.84 : 0.92 - ((t - 0.72) / 0.28) * 1.84;
      const verified = t >= 0.56 && t <= 0.88;
      sealMat.emissive.setHex(verified ? 0xd2a8ff : 0x2e1065);
      sealMat.emissiveIntensity = verified ? 2.2 : 0.35;
      sealRing.scale.setScalar(verified ? 1.15 + 0.12 * Math.sin(t * tau * 4) : 1.0);
      drawLegalHud(verified);

      glassPanel.position.y = 0.88 + Math.sin(t * tau) * 0.04;

      // Layer 3: Subtle judicial camera push-in
      const dolly = Math.sin(t * tau) * 0.20;
      camera.position.set(baseCam.x - dolly * 0.45, baseCam.y + Math.cos(t * tau) * 0.06, baseCam.z - dolly * 0.85);
      camera.lookAt(0.08, 0.08, 0);
    },
  };
}
