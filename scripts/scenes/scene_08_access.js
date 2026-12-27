import { THREE, RoundedBoxGeometry, createStudio, makeBrushedMetalTexture, makeGlowSpriteTexture } from './studio_common.js';

export function initScene(width, height) {
  const { renderer, scene, camera, rimLight } = createStudio(width, height, 0xf778ba);
  camera.position.set(2.85, 1.42, 3.72);
  camera.lookAt(0, 0.22, 0);

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xa2acb8,
    metalness: 0.94,
    roughness: 0.22,
    roughnessMap: makeBrushedMetalTexture(256, 256, false, 185, 35),
  });

  const darkAnodizedMat = new THREE.MeshStandardMaterial({
    color: 0x161a24,
    metalness: 0.85,
    roughness: 0.32,
  });

  const pinkGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf778ba,
    emissive: 0xf472b6,
    emissiveIntensity: 2.2,
    roughness: 0.15,
  });

  // 1. Machined Globe Cradle & Weighted Base
  const cradleGroup = new THREE.Group();
  scene.add(cradleGroup);

  const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, 0.14, 48), darkAnodizedMat);
  baseDisc.position.y = -0.88;
  baseDisc.castShadow = true;
  baseDisc.receiveShadow = true;
  cradleGroup.add(baseDisc);

  const roseRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.015, 12, 64), pinkGlowMat);
  roseRing.rotation.x = Math.PI / 2;
  roseRing.position.y = -0.805;
  cradleGroup.add(roseRing);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.26, 24), titaniumMat);
  stem.position.y = -0.69;
  stem.castShadow = true;
  cradleGroup.add(stem);

  const meridianGroup = new THREE.Group();
  meridianGroup.position.set(0, 0.25, 0);
  meridianGroup.rotation.z = -0.35;
  cradleGroup.add(meridianGroup);

  const meridianArc = new THREE.Mesh(
    new THREE.TorusGeometry(1.06, 0.036, 16, 64, Math.PI * 1.18),
    titaniumMat
  );
  meridianArc.rotation.z = -Math.PI * 0.59;
  meridianArc.castShadow = true;
  meridianGroup.add(meridianArc);

  for (const sy of [-1.04, 1.04]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.10, 16), darkAnodizedMat);
    cap.position.set(0, sy, 0);
    meridianGroup.add(cap);
  }

  // 2. Crisp Obsidian Earth Core + Luminous Continent Dot-Matrix + Specular Clear-Glass Atmosphere
  const globeSpinner = new THREE.Group();
  meridianGroup.add(globeSpinner);

  const mapCanvas = document.createElement('canvas');
  mapCanvas.width = 1024;
  mapCanvas.height = 512;
  const mctx = mapCanvas.getContext('2d');
  mctx.fillStyle = '#090e1a';
  mctx.fillRect(0, 0, 1024, 512);

  // Subtle lat/lon graticule
  mctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  mctx.lineWidth = 1.5;
  for (let y = 32; y < 512; y += 48) {
    mctx.beginPath(); mctx.moveTo(0, y); mctx.lineTo(1024, y); mctx.stroke();
  }
  for (let x = 0; x < 1024; x += 48) {
    mctx.beginPath(); mctx.moveTo(x, 0); mctx.lineTo(x, 512); mctx.stroke();
  }

  // Luminous silver & pink landmass dot-matrix across continental basins
  const landBlobs = [
    [200, 155, 110, 68], [270, 320, 52, 95],   // Americas
    [495, 138, 76, 44],  [520, 260, 65, 90],   // Europe & Africa
    [680, 148, 140, 76], [835, 340, 55, 42],   // Asia & Australia
  ];
  for (let y = 24; y < 488; y += 9) {
    for (let x = 16; x < 1008; x += 9) {
      let inside = false;
      for (const [cx, cy, rx, ry] of landBlobs) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d < 1.0 + 0.24 * Math.sin(x * 0.07) * Math.cos(y * 0.08)) {
          inside = true;
          break;
        }
      }
      if (inside) {
        const hot = (x + y) % 27 === 0;
        mctx.fillStyle = hot ? '#f778ba' : '#cbd5e1';
        mctx.beginPath();
        mctx.arc(x, y, hot ? 3.2 : 2.3, 0, Math.PI * 2);
        mctx.fill();
      }
    }
  }
  const earthTex = new THREE.CanvasTexture(mapCanvas);

  const earthSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.855, 56, 42),
    new THREE.MeshStandardMaterial({
      map: earthTex,
      emissiveMap: earthTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.72,
      roughness: 0.42,
      metalness: 0.25,
    })
  );
  earthSphere.castShadow = true;
  globeSpinner.add(earthSphere);

  // Subtle Clear Specular Glass Shell (low opacity Fresnel sheen without white transmission fog)
  const glassSheen = new THREE.Mesh(
    new THREE.SphereGeometry(0.885, 48, 36),
    new THREE.MeshPhysicalMaterial({
      color: 0xd8b4fe,
      transparent: true,
      opacity: 0.14,
      roughness: 0.04,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      depthWrite: false,
    })
  );
  globeSpinner.add(glassSheen);

  // 3. Geographic Opportunity Nodes + Elevated 3D Great-Circle Fiber Arcs
  function latLonToVec3(latDeg, lonDeg, r) {
    const phi = (90 - latDeg) * (Math.PI / 180);
    const theta = (lonDeg + 180) * (Math.PI / 180);
    return new THREE.Vector3(
      -r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );
  }

  const cities = [
    { lat: 34.0, lon: 71.5, name: 'PESHAWAR' },
    { lat: 51.5, lon: -0.1, name: 'LONDON' },
    { lat: 37.7, lon: -122.4, name: 'SF' },
    { lat: 1.35, lon: 103.8, name: 'SINGAPORE' },
    { lat: -1.28, lon: 36.8, name: 'NAIROBI' },
    { lat: 35.6, lon: 139.7, name: 'TOKYO' },
    { lat: -23.5, lon: -46.6, name: 'SAO PAULO' },
  ];

  const cityHubs = cities.map((c, idx) => {
    const pos = latLonToVec3(c.lat, c.lon, 0.895);
    const pin = new THREE.Mesh(
      new THREE.SphereGeometry(idx === 1 ? 0.042 : 0.032, 12, 12),
      new THREE.MeshStandardMaterial({
        color: idx === 1 ? 0xffffff : 0xf778ba,
        emissive: idx === 1 ? 0xf778ba : 0xbc8cff,
        emissiveIntensity: 2.2,
      })
    );
    pin.position.copy(pos);
    globeSpinner.add(pin);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.045, 0.082, 24),
      new THREE.MeshBasicMaterial({ color: 0xf778ba, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
    );
    ring.position.copy(pos.clone().multiplyScalar(1.015));
    ring.lookAt(pos.clone().multiplyScalar(2.0));
    globeSpinner.add(ring);

    return { pin, ring, mat: pin.material, ringMat: ring.material };
  });

  const pairs = [
    [0, 1, 2, 0.0],
    [0, 3, 2, 0.35],
    [1, 2, 2, 0.65],
    [0, 4, 2, 0.20],
    [3, 5, 2, 0.75],
    [1, 6, 2, 0.50],
  ];

  const arcPackets = [];
  for (const [iA, iB, speed, phase] of pairs) {
    const vA = cities[iA], vB = cities[iB];
    const pA = latLonToVec3(vA.lat, vA.lon, 0.895);
    const pB = latLonToVec3(vB.lat, vB.lon, 0.895);
    const mid = pA.clone().add(pB).multiplyScalar(0.5);
    const chord = pA.distanceTo(pB);
    mid.normalize().multiplyScalar(0.92 + chord * 0.26);

    const curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
    const featured = iA === 0 && iB === 1;
    const arcGeo = new THREE.TubeGeometry(curve, 36, featured ? 0.013 : 0.008, 8, false);
    const arcMat = new THREE.MeshBasicMaterial({
      color: featured ? 0xf778ba : 0xbc8cff,
      transparent: true,
      opacity: featured ? 0.88 : 0.55,
    });
    globeSpinner.add(new THREE.Mesh(arcGeo, arcMat));

    const packet = new THREE.Mesh(
      new THREE.SphereGeometry(featured ? 0.040 : 0.026, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf778ba, emissiveIntensity: 3.0 })
    );
    globeSpinner.add(packet);
    arcPackets.push({ curve, packet, speed, phase, featured });
  }

  // 4. Two High-Contrast Obsidian & Rose-Border Multilingual Information Cards
  function makeInfoCard(lines, highlightBorder = false) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 140;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0c101b';
    ctx.fillRect(0, 0, 256, 140);
    ctx.strokeStyle = highlightBorder ? '#f778ba' : '#8b5cf6';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 252, 136);

    ctx.fillStyle = '#f778ba';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(lines[0], 16, 30);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(lines[1], 16, 64);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '14px sans-serif';
    ctx.fillText(lines[2], 16, 94);
    ctx.fillStyle = '#56d364';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(lines[3], 16, 120);

    const tex = new THREE.CanvasTexture(c);
    const card = new THREE.Mesh(
      new RoundedBoxGeometry(0.96, 0.52, 0.025, 2, 0.01),
      new THREE.MeshStandardMaterial({ map: tex, transparent: true, opacity: 0.94, roughness: 0.22, metalness: 0.25 })
    );
    return card;
  }

  const leftCard = makeInfoCard(['EN · UR · FR · AR', 'AI GRANTS · $45K', 'MATCH SCORE: 98.4%', '● VERIFIED LIVE'], false);
  leftCard.position.set(-1.34, -0.04, 0.45);
  leftCard.rotation.y = 0.35;
  scene.add(leftCard);

  const rightCard = makeInfoCard(['NODE: LONDON UK', 'FELLOWSHIP OPEN', 'منح الذكاء الاصطناعي', '● SIGNAL ACTIVE'], true);
  rightCard.position.set(1.32, 0.64, -0.15);
  rightCard.rotation.y = -0.32;
  scene.add(rightCard);

  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowSpriteTexture('#f778ba'),
    color: 0xf778ba,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  halo.scale.set(2.35, 2.35, 1);
  halo.position.set(0, 0.25, -0.2);
  scene.add(halo);

  return {
    renderer,
    scene,
    camera,
    update(t) {
      const tau = t * Math.PI * 2;
      globeSpinner.rotation.y = tau * 1 + 0.5;

      let destSurge = 0;
      for (const ap of arcPackets) {
        const u = ((t * ap.speed) + ap.phase) % 1.0;
        const pos = ap.curve.getPoint(u);
        ap.packet.position.copy(pos);
        ap.packet.scale.setScalar(0.8 + 0.4 * Math.sin(u * Math.PI));
        if (ap.featured && u > 0.72) {
          destSurge = Math.sin(((u - 0.72) / 0.28) * Math.PI);
        }
      }

      for (let i = 0; i < cityHubs.length; i++) {
        const hub = cityHubs[i];
        const pulse = (i === 1) ? (1.0 + destSurge * 1.15) : (0.85 + 0.35 * Math.sin(tau * 2 + i));
        hub.ring.scale.setScalar(pulse);
        hub.ringMat.opacity = (i === 1) ? (0.45 + destSurge * 0.55) : (0.35 + 0.35 * Math.sin(tau * 2 + i));
        hub.mat.emissiveIntensity = (i === 1) ? (1.8 + destSurge * 3.0) : 2.0;
      }

      leftCard.position.y = -0.04 + Math.sin(tau) * 0.055;
      rightCard.position.y = 0.64 + Math.cos(tau) * 0.065;
      rightCard.position.z = -0.15 + destSurge * 0.14;
      rimLight.position.x = -3.0 + Math.sin(tau) * 1.8;

      camera.position.x = 2.85 + Math.sin(tau) * 0.24;
      camera.position.y = 1.42 + Math.cos(tau) * 0.10;
      camera.position.z = 3.72 + Math.cos(tau) * 0.18;
      camera.lookAt(0, 0.20, 0);
    }
  };
}
