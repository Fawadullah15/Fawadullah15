import {
  THREE,
  RoundedBoxGeometry,
  createStudio,
  createMachinedSteelMaterial,
  createAnodizedMaterial,
  makeMicroGrainMaps,
  makeGlowSpriteTexture,
} from './studio_common.js';

export function initScene(width, height) {
  const studio = createStudio(width, height, 0xf778ba, 0.18);
  const { renderer, scene, camera, rimLight, render } = studio;
  camera.position.set(2.85, 1.42, 3.72);
  camera.lookAt(0, 0.22, 0);

  // /pbr-materials + /Texturemap: Brushed titanium meridian, obsidian ocean grain & iridescent shell
  const titaniumMat = createMachinedSteelMaterial(0xa4b0be, false, 2, 1, 0);
  const darkAnodizedMat = createAnodizedMaterial(0x161a24, 0.28, 0.44);
  const pinkGlowMat = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, emissive: 0xf778ba, emissiveIntensity: 4.6, roughness: 0.14 });

  const cradleGroup = new THREE.Group();
  scene.add(cradleGroup);

  const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, 0.14, 56), darkAnodizedMat);
  baseDisc.position.y = -0.88; baseDisc.castShadow = true; baseDisc.receiveShadow = true;
  cradleGroup.add(baseDisc);

  const roseRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.015, 12, 64), pinkGlowMat);
  roseRing.rotation.x = Math.PI / 2; roseRing.position.y = -0.805;
  cradleGroup.add(roseRing);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.26, 24), titaniumMat);
  stem.position.y = -0.69; stem.castShadow = true;
  cradleGroup.add(stem);

  const meridianGroup = new THREE.Group();
  meridianGroup.position.set(0, 0.25, 0); meridianGroup.rotation.z = -0.35;
  cradleGroup.add(meridianGroup);

  const meridianArc = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.036, 16, 64, Math.PI * 1.18), titaniumMat);
  meridianArc.rotation.z = -Math.PI * 0.59; meridianArc.castShadow = true;
  meridianGroup.add(meridianArc);

  for (const sy of [-1.04, 1.04]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.11, 16), darkAnodizedMat);
    cap.position.set(0, sy, 0); meridianGroup.add(cap);
  }

  // /mesh-details: CNC Equatorial Calibration Halo Ring orbiting around meridian plane
  const eqRing = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.012, 10, 64), titaniumMat);
  eqRing.rotation.x = Math.PI / 2;
  meridianGroup.add(eqRing);

  // 2. Rotating Obsidian Globe Core + /gpu-instanse 3D Raised Continent Landmass Pins + Clear Atmosphere
  const globeSpinner = new THREE.Group();
  meridianGroup.add(globeSpinner);

  const oceanMaps = makeMicroGrainMaps(512, 256, [8, 12, 24], [14, 20, 38], 0.18, 0.32, 0.4);
  const earthSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.84, 56, 42),
    new THREE.MeshPhysicalMaterial({
      color: 0x0a1020,
      map: oceanMaps.map,
      normalMap: oceanMaps.normalMap,
      normalScale: new THREE.Vector2(0.05, 0.05),
      roughnessMap: oceanMaps.roughnessMap,
      roughness: 0.28,
      metalness: 0.22,
      clearcoat: 0.55,
      clearcoatRoughness: 0.14,
    })
  );
  earthSphere.castShadow = true;
  globeSpinner.add(earthSphere);

  // Subtle lat/lon graticule rings on sphere
  const gratMat = new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.22 });
  for (let lat = -60; lat <= 60; lat += 30) {
    const phi = lat * Math.PI / 180;
    const gr = new THREE.Mesh(new THREE.TorusGeometry(0.844 * Math.cos(phi), 0.003, 6, 48), gratMat);
    gr.rotation.x = Math.PI / 2; gr.position.y = 0.844 * Math.sin(phi);
    globeSpinner.add(gr);
  }

  // /gpu-instanse: Compute raised 3D metallic hex-pillar pins over continental basins in 1 InstancedMesh!
  const landBlobs = [
    [200, 155, 110, 68], [270, 320, 52, 95],
    [495, 138, 76, 44],  [520, 260, 65, 90],
    [680, 148, 140, 76], [835, 340, 55, 42],
  ];
  const pinData = [];
  for (let y = 40; y < 472; y += 18) {
    for (let x = 24; x < 1000; x += 20) {
      let inside = false;
      for (const [cx, cy, rx, ry] of landBlobs) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d < 1.0 + 0.24 * Math.sin(x * 0.07) * Math.cos(y * 0.08)) { inside = true; break; }
      }
      if (inside) {
        const u = x / 1024, v = y / 512;
        const latDeg = 90 - v * 180, lonDeg = u * 360 - 180;
        const hot = (x + y) % 5 === 0;
        pinData.push({ latDeg, lonDeg, hot });
      }
    }
  }

  function latLonToVec3(latDeg, lonDeg, r) {
    const phi = (90 - latDeg) * (Math.PI / 180);
    const theta = (lonDeg + 180) * (Math.PI / 180);
    return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
  }

  const dummy = new THREE.Object3D();
  const upVec = new THREE.Vector3(0, 1, 0);
  const landPinInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.014, 0.016, 0.032, 6),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.72, roughness: 0.28, emissive: 0x3b1f3a, emissiveIntensity: 0.35 }),
    pinData.length
  );
  pinData.forEach((pd, idx) => {
    const pos = latLonToVec3(pd.latDeg, pd.lonDeg, 0.850);
    const norm = pos.clone().normalize();
    dummy.position.copy(pos);
    dummy.quaternion.setFromUnitVectors(upVec, norm);
    dummy.scale.setScalar(pd.hot ? 1.25 : 0.92);
    dummy.updateMatrix();
    landPinInst.setMatrixAt(idx, dummy.matrix);
    landPinInst.setColorAt(idx, new THREE.Color(pd.hot ? 0xf778ba : 0xcbd5e1));
  });
  landPinInst.instanceMatrix.needsUpdate = true;
  if (landPinInst.instanceColor) landPinInst.instanceColor.needsUpdate = true;
  globeSpinner.add(landPinInst);

  // Subtle Clear Specular Atmospheric Shell with Iridescence
  const glassSheen = new THREE.Mesh(
    new THREE.SphereGeometry(0.89, 48, 36),
    new THREE.MeshPhysicalMaterial({
      color: 0xd8b4fe, transparent: true, opacity: 0.14,
      roughness: 0.04, metalness: 0.12, clearcoat: 1.0,
      iridescence: 0.28, iridescenceIOR: 1.4, depthWrite: false,
    })
  );
  globeSpinner.add(glassSheen);

  // 3. Opportunity Nodes & Elevated Fiber-Optic Arcs
  const cities = [
    { lat: 34.0, lon: 71.5 }, { lat: 51.5, lon: -0.1 }, { lat: 37.7, lon: -122.4 },
    { lat: 1.35, lon: 103.8 }, { lat: -1.28, lon: 36.8 }, { lat: 35.6, lon: 139.7 }, { lat: -23.5, lon: -46.6 },
  ];

  const cityHubs = cities.map((c, idx) => {
    const pos = latLonToVec3(c.lat, c.lon, 0.90);
    const pin = new THREE.Mesh(
      new THREE.SphereGeometry(idx === 1 ? 0.042 : 0.032, 12, 12),
      new THREE.MeshStandardMaterial({ color: idx === 1 ? 0xffffff : 0xf778ba, emissive: idx === 1 ? 0xf778ba : 0xbc8cff, emissiveIntensity: 4.4 })
    );
    pin.position.copy(pos); globeSpinner.add(pin);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.045, 0.082, 24),
      new THREE.MeshBasicMaterial({ color: 0xf778ba, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
    );
    ring.position.copy(pos.clone().multiplyScalar(1.015));
    ring.lookAt(pos.clone().multiplyScalar(2.0));
    globeSpinner.add(ring);
    return { pin, ring, mat: pin.material, ringMat: ring.material };
  });

  const pairs = [[0, 1, 2, 0.0], [0, 3, 2, 0.35], [1, 2, 2, 0.65], [0, 4, 2, 0.20], [3, 5, 2, 0.75], [1, 6, 2, 0.50]];
  const arcPackets = [];
  for (const [iA, iB, speed, phase] of pairs) {
    const pA = latLonToVec3(cities[iA].lat, cities[iA].lon, 0.90);
    const pB = latLonToVec3(cities[iB].lat, cities[iB].lon, 0.90);
    const mid = pA.clone().add(pB).multiplyScalar(0.5);
    mid.normalize().multiplyScalar(0.92 + pA.distanceTo(pB) * 0.26);
    const curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
    const featured = iA === 0 && iB === 1;
    globeSpinner.add(new THREE.Mesh(
      new THREE.TubeGeometry(curve, 36, featured ? 0.013 : 0.008, 8, false),
      new THREE.MeshBasicMaterial({ color: featured ? 0xf778ba : 0xbc8cff, transparent: true, opacity: featured ? 0.90 : 0.55 })
    ));
    const packet = new THREE.Mesh(
      new THREE.SphereGeometry(featured ? 0.040 : 0.026, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf778ba, emissiveIntensity: 5.0 })
    );
    globeSpinner.add(packet);
    arcPackets.push({ curve, packet, speed, phase, featured });
  }

  // /light-falloff: inverse-square traveling packet PointLight
  const nodeLight = new THREE.PointLight(0xf778ba, 4.8, 3.2, 2.0);
  globeSpinner.add(nodeLight);

  function makeInfoCard(lines, highlightBorder = false) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 140;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0c101b'; ctx.fillRect(0, 0, 256, 140);
    ctx.strokeStyle = highlightBorder ? '#f778ba' : '#8b5cf6'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 252, 136);
    ctx.fillStyle = '#f778ba'; ctx.font = 'bold 14px monospace'; ctx.fillText(lines[0], 16, 30);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 19px sans-serif'; ctx.fillText(lines[1], 16, 64);
    ctx.fillStyle = '#cbd5e1'; ctx.font = '14px sans-serif'; ctx.fillText(lines[2], 16, 94);
    ctx.fillStyle = '#56d364'; ctx.font = 'bold 13px monospace'; ctx.fillText(lines[3], 16, 120);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.Mesh(
      new RoundedBoxGeometry(0.96, 0.52, 0.028, 2, 0.01),
      new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, opacity: 0.94, roughness: 0.16, clearcoat: 1.0 })
    );
  }

  const leftCard = makeInfoCard(['EN · UR · FR · AR', 'AI GRANTS · $45K', 'MATCH SCORE: 98.4%', '● VERIFIED LIVE'], false);
  leftCard.position.set(-1.34, -0.04, 0.45); leftCard.rotation.y = 0.35;
  scene.add(leftCard);

  const rightCard = makeInfoCard(['NODE: LONDON UK', 'FELLOWSHIP OPEN', 'منح الذكاء الاصطناعي', '● SIGNAL ACTIVE'], true);
  rightCard.position.set(1.32, 0.64, -0.15); rightCard.rotation.y = -0.32;
  scene.add(rightCard);

  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowSpriteTexture('#f778ba'), color: 0xf778ba, transparent: true, opacity: 0.30,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  halo.scale.set(2.35, 2.35, 1); halo.position.set(0, 0.25, -0.2);
  scene.add(halo);

  return {
    renderer,
    render,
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
        if (ap.featured) {
          nodeLight.position.copy(pos);
          if (u > 0.72) destSurge = Math.sin(((u - 0.72) / 0.28) * Math.PI);
        }
      }

      for (let i = 0; i < cityHubs.length; i++) {
        const hub = cityHubs[i];
        const pulse = (i === 1) ? (1.0 + destSurge * 1.15) : (0.85 + 0.35 * Math.sin(tau * 2 + i));
        hub.ring.scale.setScalar(pulse);
        hub.ringMat.opacity = (i === 1) ? (0.45 + destSurge * 0.55) : (0.35 + 0.35 * Math.sin(tau * 2 + i));
        hub.mat.emissiveIntensity = (i === 1) ? (3.5 + destSurge * 2.5) : 4.2;
      }

      leftCard.position.y = -0.04 + Math.sin(tau) * 0.055;
      rightCard.position.y = 0.64 + Math.cos(tau) * 0.065;
      rightCard.position.z = -0.15 + destSurge * 0.14;
      rimLight.position.x = -3.0 + Math.sin(tau) * 1.8;

      camera.position.x = 2.85 + Math.sin(tau) * 0.24;
      camera.position.y = 1.42 + Math.cos(tau) * 0.10;
      camera.position.z = 3.72 + Math.cos(tau) * 0.18;
      camera.lookAt(0, 0.20, 0);
    },
  };
}
