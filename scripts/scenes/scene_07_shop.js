import { THREE, RoundedBoxGeometry, createStudio, makeBrushedMetalTexture, makeNoiseTexture } from './studio_common.js';

export function initScene(width, height) {
  const { renderer, scene, camera } = createStudio(width, height, 0xe3b341);
  camera.position.set(2.95, 2.05, 3.65);
  camera.lookAt(0.05, -0.05, 0);

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x161920,
    metalness: 0.35,
    roughness: 0.42,
    roughnessMap: makeNoiseTexture(256, 256, [20, 23, 28], [32, 36, 44]),
  });

  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xe3b341,
    metalness: 0.92,
    roughness: 0.22,
    roughnessMap: makeBrushedMetalTexture(256, 256, false, 200, 30),
  });

  const brushedAlumMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.88,
    roughness: 0.26,
  });

  // Retail Slate Countertop anchored on floor (no Z-fighting between slate top and bottom gold apron trim)
  const counterSlab = new THREE.Mesh(
    new RoundedBoxGeometry(3.85, 0.14, 2.25, 4, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x161b26, metalness: 0.22, roughness: 0.58 })
  );
  counterSlab.position.set(0.05, -0.87, 0);
  counterSlab.receiveShadow = true;
  counterSlab.castShadow = true;
  scene.add(counterSlab);

  const counterTrim = new THREE.Mesh(new RoundedBoxGeometry(3.89, 0.04, 2.29, 2, 0.01), goldTrimMat);
  counterTrim.position.set(0.05, -0.905, 0);
  scene.add(counterTrim);

  // 1. Inventory Shelving Unit (Back-Left)
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(-1.18, -0.81, -0.52);
  scene.add(shelfGroup);

  for (const sx of [-0.42, 0.42]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.32, 12), goldTrimMat);
    post.position.set(sx, 0.66, -0.18);
    post.castShadow = true;
    shelfGroup.add(post);
    const postF = post.clone();
    postF.position.z = 0.18;
    shelfGroup.add(postF);
  }
  for (const sy of [0.18, 0.72, 1.24]) {
    const plank = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.04, 0.42, 2, 0.01), matteBlackMat);
    plank.position.y = sy;
    plank.castShadow = true;
    plank.receiveShadow = true;
    shelfGroup.add(plank);
  }

  // Stock packages on shelf + one live inventory indicator light
  const boxColors = [0xd97706, 0x3b82f6, 0x10b981, 0xe3b341, 0x64748b];
  const shelfItems = [];
  for (let i = 0; i < 6; i++) {
    const row = i < 3 ? 0 : 1;
    const col = i % 3;
    const h = 0.28 + (i % 2) * 0.06;
    const b = new THREE.Mesh(
      new RoundedBoxGeometry(0.20, h, 0.24, 2, 0.015),
      new THREE.MeshStandardMaterial({ color: boxColors[i % boxColors.length], roughness: 0.45, metalness: 0.1 })
    );
    b.position.set(-0.26 + col * 0.26, (row === 0 ? 0.20 : 0.74) + h / 2, 0);
    b.castShadow = true;
    shelfGroup.add(b);
    shelfItems.push(b);
  }
  const stockLedMat = new THREE.MeshStandardMaterial({ color: 0x3fb950, emissive: 0x3fb950, emissiveIntensity: 1.8 });
  const stockLed = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.03), stockLedMat);
  stockLed.position.set(0.26, 0.72, 0.21);
  shelfGroup.add(stockLed);

  // 2. Main All-in-One POS Terminal (Center)
  const posGroup = new THREE.Group();
  posGroup.position.set(-0.25, -0.81, 0.15);
  posGroup.rotation.y = 0.22;
  scene.add(posGroup);

  const standBase = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.05, 0.44, 3, 0.015), brushedAlumMat);
  standBase.position.y = 0.025;
  standBase.castShadow = true;
  posGroup.add(standBase);

  const standNeck = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.56, 0.12, 3, 0.02), matteBlackMat);
  standNeck.position.set(0, 0.30, -0.06);
  standNeck.rotation.x = -0.25;
  standNeck.castShadow = true;
  posGroup.add(standNeck);

  const screenHolder = new THREE.Group();
  screenHolder.position.set(0, 0.58, 0.04);
  screenHolder.rotation.x = -0.32;
  posGroup.add(screenHolder);

  const monitorBody = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.76, 0.06, 4, 0.02), matteBlackMat);
  monitorBody.castShadow = true;
  screenHolder.add(monitorBody);

  const monitorGoldRim = new THREE.Mesh(new RoundedBoxGeometry(1.20, 0.78, 0.04, 4, 0.02), goldTrimMat);
  monitorGoldRim.position.z = -0.012;
  screenHolder.add(monitorGoldRim);

  // Live Canvas UI for POS Display
  const uiCanvas = document.createElement('canvas');
  uiCanvas.width = 512;
  uiCanvas.height = 330;
  const uiCtx = uiCanvas.getContext('2d');
  const uiTex = new THREE.CanvasTexture(uiCanvas);
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.08, 0.68),
    new THREE.MeshBasicMaterial({ map: uiTex })
  );
  screenMesh.position.z = 0.032;
  screenHolder.add(screenMesh);

  function drawPosUI(scanned, paid, barBoost) {
    const ctx = uiCtx;
    ctx.fillStyle = '#0b1018';
    ctx.fillRect(0, 0, 512, 330);

    // Header
    ctx.fillStyle = '#141c29';
    ctx.fillRect(0, 0, 512, 44);
    ctx.fillStyle = '#e3b341';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('SHOPMANAGER POS v4', 18, 28);
    ctx.fillStyle = paid ? '#3fb950' : (scanned ? '#e3b341' : '#8b949e');
    ctx.font = 'bold 14px monospace';
    ctx.fillText(paid ? '● TXN COMPLETE' : (scanned ? '● ITEM SCANNED' : '● READY'), 345, 28);

    // Left panel: Itemized cart
    ctx.fillStyle = '#111824';
    ctx.fillRect(16, 58, 270, 200);
    ctx.strokeStyle = '#263244';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 58, 270, 200);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '15px monospace';
    ctx.fillText('1x Wireless Hub     $34.00', 28, 92);
    ctx.fillText('1x USB-C Dock       $14.50', 28, 122);
    if (scanned) {
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(22, 136, 258, 30);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 15px monospace';
      ctx.fillText('+1x Espresso Roast  $24.40', 28, 156);
    }

    // Total box
    ctx.fillStyle = '#0d131d';
    ctx.fillRect(16, 268, 270, 46);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('TOTAL', 28, 297);
    ctx.fillStyle = paid ? '#3fb950' : '#e3b341';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(scanned ? '$72.90' : '$48.50', 178, 299);

    // Right panel: Live Analytics Bars & DB Sync
    ctx.fillStyle = '#111824';
    ctx.fillRect(302, 58, 194, 256);
    ctx.strokeRect(302, 58, 194, 256);
    ctx.fillStyle = '#8b949e';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('LIVE REVENUE', 316, 84);

    const heights = [62, 88, 74, 105, 82 + barBoost * 48];
    for (let i = 0; i < 5; i++) {
      const bx = 320 + i * 32;
      const bh = heights[i];
      ctx.fillStyle = i === 4 ? (paid ? '#3fb950' : '#e3b341') : '#38bdf8';
      ctx.fillRect(bx, 224 - bh, 22, bh);
    }

    ctx.fillStyle = paid ? '#3fb950' : '#e3b341';
    ctx.fillRect(316, 246, 166, 48);
    ctx.fillStyle = '#090d14';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(paid ? 'PAID · PRINTED' : (scanned ? 'TAP NFC CARD' : 'SCAN PRODUCT'), 330, 276);

    uiTex.needsUpdate = true;
  }

  // 3. Barcode Scanner + Product Box (Front-Center)
  const productBox = new THREE.Mesh(
    new RoundedBoxGeometry(0.32, 0.36, 0.24, 3, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.48, metalness: 0.08 })
  );
  productBox.position.set(0.36, -0.63, 0.48);
  productBox.rotation.y = -0.35;
  productBox.castShadow = true;
  scene.add(productBox);

  // Barcode white sticker on product box
  const bcCanvas = document.createElement('canvas');
  bcCanvas.width = 128;
  bcCanvas.height = 64;
  const bctx = bcCanvas.getContext('2d');
  bctx.fillStyle = '#f8fafc';
  bctx.fillRect(0, 0, 128, 64);
  bctx.fillStyle = '#0f172a';
  for (let x = 10; x < 118; x += 6) {
    bctx.fillRect(x, 10, (x % 12 === 0 ? 4 : 2), 40);
  }
  const bcMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, 0.09),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bcCanvas) })
  );
  bcMesh.position.set(0, -0.02, 0.122);
  productBox.add(bcMesh);

  // Countertop Scanner Pedestal
  const scannerGroup = new THREE.Group();
  scannerGroup.position.set(0.08, -0.81, 0.72);
  scannerGroup.rotation.y = 0.65;
  scene.add(scannerGroup);

  const scanStand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.05, 24), matteBlackMat);
  scanStand.position.y = 0.025;
  scannerGroup.add(scanStand);
  const scanNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.28, 12), goldTrimMat);
  scanNeck.position.set(0, 0.16, -0.02);
  scanNeck.rotation.x = 0.25;
  scannerGroup.add(scanNeck);
  const scanHead = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.11, 0.18, 3, 0.02), matteBlackMat);
  scanHead.position.set(0, 0.30, 0.03);
  scanHead.rotation.x = 0.20;
  scanHead.castShadow = true;
  scannerGroup.add(scanHead);

  // Laser Scan Fan Sheet (bright visible scanning plane sweeping product barcode)
  const laserMat = new THREE.MeshBasicMaterial({
    color: 0xf43f5e,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const laserFan = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.34), laserMat);
  laserFan.position.set(0.24, -0.58, 0.58);
  laserFan.rotation.set(Math.PI / 2.2, 0.0, -0.55);
  scene.add(laserFan);

  // 4. Thermal Receipt Printer + Moving Paper Strip (Back-Right)
  const printerGroup = new THREE.Group();
  printerGroup.position.set(0.95, -0.81, -0.25);
  printerGroup.rotation.y = -0.25;
  scene.add(printerGroup);

  const printerBody = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.44, 0.62, 4, 0.03), matteBlackMat);
  printerBody.position.y = 0.22;
  printerBody.castShadow = true;
  printerGroup.add(printerBody);

  const printerGoldSlot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.08), goldTrimMat);
  printerGoldSlot.position.set(0, 0.445, 0.10);
  printerGroup.add(printerGoldSlot);

  // Crisp thermal receipt texture
  const recCanvas = document.createElement('canvas');
  recCanvas.width = 256;
  recCanvas.height = 384;
  const rctx = recCanvas.getContext('2d');
  rctx.fillStyle = '#f8fafc';
  rctx.fillRect(0, 0, 256, 384);
  rctx.fillStyle = '#0f172a';
  rctx.font = 'bold 20px monospace';
  rctx.fillText('SHOPMANAGER', 48, 36);
  rctx.font = '14px monospace';
  rctx.fillText('--------------------', 24, 62);
  rctx.fillText('USB HUB       $34.00', 24, 92);
  rctx.fillText('USB-C DOCK    $14.50', 24, 122);
  rctx.fillText('ESPRESSO      $24.40', 24, 152);
  rctx.fillText('--------------------', 24, 182);
  rctx.font = 'bold 18px monospace';
  rctx.fillText('TOTAL:        $72.90', 24, 214);
  rctx.font = '14px monospace';
  rctx.fillText('AUTH: NFC APPROVED', 24, 248);
  for (let x = 36; x < 220; x += 6) {
    rctx.fillRect(x, 276, (x % 12 === 0 ? 4 : 2), 48);
  }
  const receiptMat = new THREE.MeshStandardMaterial({
    map: new THREE.CanvasTexture(recCanvas),
    roughness: 0.85,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1.0,
  });
  // Clip geometry so receipt cleanly emerges upward from inside the printer slot
  const receiptGeo = new THREE.PlaneGeometry(0.32, 0.56, 1, 10);
  const receiptMesh = new THREE.Mesh(receiptGeo, receiptMat);
  receiptMesh.position.set(0, 0.25, 0.12);
  receiptMesh.rotation.x = -0.18;
  receiptMesh.castShadow = true;
  printerGroup.add(receiptMesh);

  // 5. NFC Card Payment Terminal & Hovering Contactless Card (Front-Right)
  const nfcGroup = new THREE.Group();
  nfcGroup.position.set(1.18, -0.81, 0.42);
  nfcGroup.rotation.y = -0.35;
  scene.add(nfcGroup);

  const nfcDock = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.16, 0.48, 3, 0.025), matteBlackMat);
  nfcDock.position.y = 0.10;
  nfcDock.rotation.x = 0.35;
  nfcDock.castShadow = true;
  nfcGroup.add(nfcDock);

  const nfcScreenMat = new THREE.MeshStandardMaterial({
    color: 0xe3b341,
    emissive: 0xe3b341,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const nfcScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.32), nfcScreenMat);
  nfcScreen.position.set(0, 0.185, 0.02);
  nfcScreen.rotation.x = -Math.PI / 2 + 0.35;
  nfcGroup.add(nfcScreen);

  // Payment card that glides down to tap
  const cardMesh = new THREE.Mesh(
    new RoundedBoxGeometry(0.26, 0.015, 0.17, 2, 0.005),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.25 })
  );
  const cardChip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.018, 0.035), goldTrimMat);
  cardChip.position.set(-0.07, 0.002, 0);
  cardMesh.add(cardChip);
  cardMesh.castShadow = true;
  nfcGroup.add(cardMesh);

  const smooth = (a, b, x) => {
    const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };

  return {
    renderer,
    scene,
    camera,
    update(t) {
      const tau = t * Math.PI * 2;

      // Phase Timeline over [0, 1):
      // 0.05..0.32: Barcode scanner sweeps product
      // 0.35..0.56: NFC Card hovers down, taps, terminal turns emerald APPROVED
      // 0.54..0.84: Thermal receipt physically feeds out upward + analytics bar surges
      // 0.85..0.98: Clean retraction back to exact t=0 pose for seamless loop
      const scanActive = t > 0.06 && t < 0.32;
      const scanned = t >= 0.24 && t < 0.90;
      const paid = t >= 0.50 && t < 0.90;

      // Layer 1A: Laser scan sweep across barcode & slight physical product scan motion
      if (scanActive) {
        const s = (t - 0.06) / 0.26;
        laserMat.opacity = 0.78 * Math.sin(s * Math.PI);
        laserFan.position.y = -0.72 + s * 0.26;
        productBox.position.x = 0.36 - Math.sin(s * Math.PI) * 0.05;
      } else {
        laserMat.opacity = 0;
        productBox.position.x = 0.36;
      }

      // Layer 1B: NFC Card Tap Motion & Status LED
      let tapLift = 0.26;
      if (t >= 0.30 && t < 0.62) {
        const tapIn = smooth(0.30, 0.44, t);
        const tapOut = smooth(0.52, 0.62, t);
        const dip = tapIn * (1 - tapOut);
        tapLift = 0.26 - dip * 0.14;
        cardMesh.position.set(0.20 * (1 - dip), 0.24 + tapLift, 0.14 * (1 - dip));
        cardMesh.rotation.set(0.35, 0.2 * (1 - dip), -0.15 * (1 - dip));
      } else {
        cardMesh.position.set(0.20, 0.50, 0.14);
        cardMesh.rotation.set(0.35, 0.2, -0.15);
      }

      if (paid) {
        nfcScreenMat.color.setHex(0x3fb950);
        nfcScreenMat.emissive.setHex(0x3fb950);
        nfcScreenMat.emissiveIntensity = 1.6;
        stockLedMat.color.setHex(0xe3b341);
        stockLedMat.emissive.setHex(0xe3b341);
      } else {
        nfcScreenMat.color.setHex(0xe3b341);
        nfcScreenMat.emissive.setHex(0xe3b341);
        nfcScreenMat.emissiveIntensity = 0.55 + (t > 0.24 ? 0.45 : 0);
        stockLedMat.color.setHex(0x3fb950);
        stockLedMat.emissive.setHex(0x3fb950);
      }

      // Layer 1C: Thermal Receipt Physical Paper Feed
      const feedUp = smooth(0.54, 0.78, t) * (1 - smooth(0.86, 0.96, t));
      receiptMesh.position.y = 0.21 + feedUp * 0.40;
      receiptMat.opacity = smooth(0.53, 0.58, t) * (1 - smooth(0.85, 0.93, t));

      // Redraw live Canvas POS Screen UI
      const barBoost = smooth(0.52, 0.75, t) * (1 - smooth(0.87, 0.96, t));
      drawPosUI(scanned, paid, barBoost);

      // Layer 3: Gentle commercial camera parallax
      camera.position.x = 2.95 + Math.sin(tau) * 0.22;
      camera.position.y = 2.05 + Math.cos(tau) * 0.08;
      camera.position.z = 3.65 + Math.sin(tau + 0.8) * 0.14;
      camera.lookAt(0.05, -0.10, 0.05);
    }
  };
}
