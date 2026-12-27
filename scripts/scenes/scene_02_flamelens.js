import { THREE, createStudio, makeBrushedMetalTexture, makeNoiseTexture, makeGlowSpriteTexture } from './studio_common.js';

export function initScene(width, height) {
  const { renderer, scene, camera, rimLight } = createStudio(width, height, 0xff8a4c);
  camera.position.set(3.15, 1.48, 3.85);
  camera.lookAt(0, 0.08, 0);

  const brushedTex = makeBrushedMetalTexture(512, 512, false, 180, 35);
  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x161b24,
    metalness: 0.88,
    roughness: 0.28,
    roughnessMap: makeNoiseTexture(256, 256, [20, 24, 32], [36, 42, 52]),
  });
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xb8c2cc,
    metalness: 0.94,
    roughness: 0.20,
    roughnessMap: brushedTex,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.02,
    roughness: 0.05,
    transmission: 0.78,
    transparent: true,
    opacity: 0.24,
    ior: 1.47,
    reflectivity: 0.95,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    depthWrite: false,
  });

  const chamber = new THREE.Group();
  chamber.position.y = 0.12;
  scene.add(chamber);

  // 1. Stationary Vacuum/Microgravity Quartz Combustion Chamber Housing
  for (const cx of [-1.42, 1.42]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.26, 48), darkMetal);
    cap.rotation.z = Math.PI / 2;
    cap.position.x = cx;
    cap.castShadow = true;
    chamber.add(cap);

    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.032, 16, 48), titaniumMat);
    lip.rotation.y = Math.PI / 2;
    lip.position.x = cx + (cx < 0 ? 0.13 : -0.13);
    chamber.add(lip);

    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.075, 6), titaniumMat);
      b.rotation.z = Math.PI / 2;
      b.position.set(cx + (cx < 0 ? -0.14 : 0.14), Math.cos(a) * 0.89, Math.sin(a) * 0.89);
      chamber.add(b);
    }
  }

  // Diagnostic Laser Optical Injector & Brass Igniter Pins opposing the center droplet
  for (const sx of [-1, 1]) {
    const igniter = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.042, 0.56, 12), titaniumMat);
    igniter.rotation.z = Math.PI / 2;
    igniter.position.set(sx * 1.02, 0, 0);
    chamber.add(igniter);

    const emitterTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xff8a4c, emissive: 0xff5500, emissiveIntensity: 1.8 })
    );
    emitterTip.position.set(sx * 0.72, 0, 0);
    chamber.add(emitterTip);
  }

  // 4 Titanium Tie-Rods + Precision Base Cradles
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 3.08, 16), titaniumMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, Math.cos(a) * 0.90, Math.sin(a) * 0.90);
    rod.castShadow = true;
    chamber.add(rod);
  }
  for (const fx of [-1.40, 1.40]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 1.32), darkMetal);
    foot.position.set(fx, -0.96, 0);
    foot.castShadow = true;
    chamber.add(foot);
  }

  // Clear Optical Borosilicate Tube
  const glassCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.80, 0.80, 2.58, 48, 1, true), glassMat);
  glassCyl.rotation.z = Math.PI / 2;
  chamber.add(glassCyl);

  // 2. Incandescent Microgravity Flame Front: White-Gold Fuel Droplet + Vibrant Deep Orange Flame Core + Cobalt CH* Reaction Envelope
  const innerHotDroplet = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff3b0 })
  );
  chamber.add(innerHotDroplet);

  const flameGeo = new THREE.IcosahedronGeometry(0.28, 4);
  const flameBasePos = flameGeo.attributes.position.array.slice();
  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xff4500,
    emissive: 0xff5a00,
    emissiveIntensity: 1.45,
    roughness: 0.4,
    metalness: 0.0,
    transparent: true,
    opacity: 0.88,
  });
  const flameMesh = new THREE.Mesh(flameGeo, flameMat);
  chamber.add(flameMesh);

  // Additive Deep-Amber Volumetric Flame Halo Sprite (adds radiant combustion realism without turning ACES beige)
  const flameGlowMat = new THREE.SpriteMaterial({
    map: makeGlowSpriteTexture('#ff6a00'),
    color: 0xff6a00,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flameGlow = new THREE.Sprite(flameGlowMat);
  flameGlow.scale.set(1.18, 1.18, 1);
  chamber.add(flameGlow);

  // Outer Cobalt-Blue Lean Reaction Zone (CH* Radical Shell)
  const blueShellGeo = new THREE.IcosahedronGeometry(0.42, 3);
  const blueBasePos = blueShellGeo.attributes.position.array.slice();
  const blueShellMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const blueShell = new THREE.Mesh(blueShellGeo, blueShellMat);
  chamber.add(blueShell);

  // 3. Three Staggered Expanding Thermal Contour Wavefront Rings
  const heatRings = [];
  for (let r = 0; r < 3; r++) {
    const rm = new THREE.MeshBasicMaterial({
      color: r === 0 ? 0xff8a4c : 0xff5a00,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const hm = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.405, 48), rm);
    hm.rotation.y = Math.PI / 2;
    chamber.add(hm);
    heatRings.push({ mesh: hm, mat: rm, phase: r / 3 });
  }

  // 4. 28 Visible Incandescent Ember & Soot Tracer Particles Spiraling in 0g Vortex
  const embers = [];
  const emberGeo = new THREE.SphereGeometry(0.019, 8, 8);
  for (let i = 0; i < 28; i++) {
    const emMat = new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xfbbf24 : 0xff6a00 });
    const em = new THREE.Mesh(emberGeo, emMat);
    chamber.add(em);
    embers.push({
      mesh: em,
      rad: 0.34 + (i % 6) * 0.065,
      ang0: (i / 28) * Math.PI * 2,
      x0: ((i % 9) - 4) * 0.22,
      turns: (i % 2 === 0 ? 1 : -1) * (1 + (i % 2)),
    });
  }

  const flameLight = new THREE.PointLight(0xff5a00, 9.5, 6.5);
  chamber.add(flameLight);

  const baseCam = new THREE.Vector3(3.15, 1.48, 3.85);

  return {
    renderer,
    scene,
    camera,
    update(t) {
      const tau = Math.PI * 2;
      // Layer 1: Strong organic combustion front morphing & cellular convection lobes
      const fArr = flameGeo.attributes.position.array;
      for (let i = 0; i < fArr.length; i += 3) {
        const bx = flameBasePos[i], by = flameBasePos[i + 1], bz = flameBasePos[i + 2];
        const wave1 = 0.22 * Math.sin(bx * 7 + t * tau * 2) * Math.cos(by * 6 - t * tau);
        const wave2 = 0.14 * Math.cos(bz * 8 + t * tau * 3);
        const n = 1.0 + wave1 + wave2;
        fArr[i] = bx * n + 0.03 * Math.sin(t * tau + by * 5);
        fArr[i + 1] = by * (n + 0.06 * Math.cos(t * tau * 2));
        fArr[i + 2] = bz * n;
      }
      flameGeo.attributes.position.needsUpdate = true;
      flameGeo.computeVertexNormals();

      const bArr = blueShellGeo.attributes.position.array;
      for (let i = 0; i < bArr.length; i += 3) {
        const bx = blueBasePos[i], by = blueBasePos[i + 1], bz = blueBasePos[i + 2];
        const n = 1.0 + 0.16 * Math.cos(bx * 5 - t * tau * 2) * Math.sin(by * 6 + t * tau);
        bArr[i] = bx * n;
        bArr[i + 1] = by * n;
        bArr[i + 2] = bz * n;
      }
      blueShellGeo.attributes.position.needsUpdate = true;
      blueShellGeo.computeVertexNormals();

      innerHotDroplet.scale.setScalar(1.0 + 0.16 * Math.sin(t * tau * 3));
      flameGlow.scale.setScalar(1.12 + 0.18 * Math.sin(t * tau * 2));
      flameGlowMat.opacity = 0.65 + 0.18 * Math.cos(t * tau * 2);

      // Layer 2: Flickering amber light, staggered thermal contours, swirling soot tracers
      flameLight.intensity = 8.5 + 3.2 * Math.sin(t * tau * 2);
      for (const hr of heatRings) {
        const u = (t * 2 + hr.phase) % 1.0;
        hr.mesh.scale.setScalar(0.85 + u * 0.95);
        hr.mesh.position.x = Math.sin(u * Math.PI) * 0.12 * (hr.phase < 0.5 ? 1 : -1);
        hr.mat.opacity = (1.0 - u) * 0.68;
      }
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        const a = e.ang0 + t * tau * e.turns;
        const dx = e.x0 + 0.24 * Math.sin(t * tau * 2 + i);
        e.mesh.position.set(dx, Math.cos(a) * e.rad, Math.sin(a) * e.rad);
      }

      // Layer 3: Laboratory dolly push & subtle elevation glide
      const dolly = Math.sin(t * tau) * 0.26;
      camera.position.set(baseCam.x - dolly, baseCam.y + Math.cos(t * tau) * 0.08, baseCam.z - dolly * 0.75);
      camera.lookAt(0, 0.12, 0);
      rimLight.intensity = 15 + Math.cos(t * tau) * 4;
    },
  };
}
