import {
  THREE,
  RoundedBoxGeometry,
  createStudio,
  createMachinedSteelMaterial,
  createAnodizedMaterial,
  createGoldMaterial,
  makeGlowSpriteTexture,
} from './studio_common.js';

export function initScene(width, height) {
  const studio = createStudio(width, height, 0xff8a4c, 0.18);
  const { renderer, scene, camera, rimLight, render } = studio;
  camera.position.set(3.15, 1.48, 3.85);
  camera.lookAt(0, 0.08, 0);

  // /pbr-materials + /Texturemap
  const darkMetal = createAnodizedMaterial(0x161b24, 0.28, 0.46);
  const titaniumMat = createMachinedSteelMaterial(0x8e9bab, false, 2, 1);
  const brassMat = createGoldMaterial(0xd49b38, false);
  const oRingMat = new THREE.MeshPhysicalMaterial({ color: 0x111418, roughness: 0.72, metalness: 0.05, clearcoat: 0.1 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.02,
    roughness: 0.04,
    transmission: 0.80,
    transparent: true,
    opacity: 0.24,
    ior: 1.47,
    reflectivity: 0.96,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    depthWrite: false,
  });

  const chamber = new THREE.Group();
  chamber.position.y = 0.12;
  scene.add(chamber);

  const dummy = new THREE.Object3D();

  // 1. Machined Microgravity Quartz Combustion Chamber Housing + Stepped Flanges & O-Ring Seals
  const boltMatrices = [];
  for (const cx of [-1.42, 1.42]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.26, 56), darkMetal);
    cap.rotation.z = Math.PI / 2;
    cap.position.x = cx;
    cap.castShadow = true;
    chamber.add(cap);

    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.032, 16, 52), titaniumMat);
    lip.rotation.y = Math.PI / 2;
    lip.position.x = cx + (cx < 0 ? 0.13 : -0.13);
    chamber.add(lip);

    // /mesh-details: Dual black Viton elastomer O-ring seals & chamfered flange ring
    const oRing = new THREE.Mesh(new THREE.TorusGeometry(0.81, 0.022, 12, 48), oRingMat);
    oRing.rotation.y = Math.PI / 2;
    oRing.position.x = cx + (cx < 0 ? 0.145 : -0.145);
    chamber.add(oRing);

    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      dummy.position.set(cx + (cx < 0 ? -0.14 : 0.14), Math.cos(a) * 0.89, Math.sin(a) * 0.89);
      dummy.rotation.set(0, 0, Math.PI / 2);
      dummy.updateMatrix();
      boltMatrices.push(dummy.matrix.clone());
    }
  }

  // /gpu-instanse: All 20 perimeter hex socket bolts in 1 draw call
  const boltInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.038, 0.038, 0.075, 6), titaniumMat, boltMatrices.length);
  boltMatrices.forEach((m, i) => boltInst.setMatrixAt(i, m));
  boltInst.instanceMatrix.needsUpdate = true;
  chamber.add(boltInst);

  // /mesh-details: Swagelok compression fittings, brass transducer collar & opposing optical injectors
  for (const sx of [-1, 1]) {
    const igniter = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.042, 0.56, 14), titaniumMat);
    igniter.rotation.z = Math.PI / 2;
    igniter.position.set(sx * 1.02, 0, 0);
    chamber.add(igniter);

    const fitting = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.12, 6), brassMat);
    fitting.rotation.z = Math.PI / 2;
    fitting.position.set(sx * 1.60, 0, 0);
    chamber.add(fitting);

    // Braided external gas supply feed loop entering center manifold
    const feedCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 1.66, 0, 0),
      new THREE.Vector3(sx * 1.82, -0.35, 0.18),
      new THREE.Vector3(sx * 1.62, -0.88, 0.22),
    ]);
    const feedPipe = new THREE.Mesh(new THREE.TubeGeometry(feedCurve, 18, 0.022, 10, false), titaniumMat);
    chamber.add(feedPipe);

    const emitterTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xff9a52, emissive: 0xff5a00, emissiveIntensity: 4.8 })
    );
    emitterTip.position.set(sx * 0.72, 0, 0);
    chamber.add(emitterTip);
  }

  // Brass diagnostic pressure gauge mounted on front tie-rod collar
  const gaugeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 24), brassMat);
  gaugeBody.rotation.x = Math.PI / 2;
  gaugeBody.position.set(-1.38, 0.76, 0.72);
  chamber.add(gaugeBody);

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
    const foot = new THREE.Mesh(new RoundedBoxGeometry(0.30, 0.22, 1.34, 3, 0.02), darkMetal);
    foot.position.set(fx, -0.96, 0);
    foot.castShadow = true;
    chamber.add(foot);
  }

  // Clear Optical Borosilicate Tube
  const glassCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.80, 0.80, 2.58, 56, 1, true), glassMat);
  glassCyl.rotation.z = Math.PI / 2;
  chamber.add(glassCyl);

  // 2. Incandescent Microgravity Flame Front + HDR Volumetric Core
  const innerHotDroplet = new THREE.Mesh(
    new THREE.SphereGeometry(0.105, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffd166, emissiveIntensity: 5.5 })
  );
  chamber.add(innerHotDroplet);

  const flameGeo = new THREE.IcosahedronGeometry(0.28, 4);
  const flameBasePos = flameGeo.attributes.position.array.slice();
  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xff4500,
    emissive: 0xff5a00,
    emissiveIntensity: 1.55,
    roughness: 0.35,
    transparent: true,
    opacity: 0.88,
  });
  const flameMesh = new THREE.Mesh(flameGeo, flameMat);
  chamber.add(flameMesh);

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

  // 3. Three Staggered Expanding Thermal Contour Rings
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

  // /gpu-instanse: 36 Incandescent Ember/Soot Tracer Spheres in 1 InstancedMesh draw call with color gradient
  const pCount = 36;
  const emberInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.020, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xffaa44, emissive: 0xff7700, emissiveIntensity: 4.4 }),
    pCount
  );
  const emberData = [];
  for (let i = 0; i < pCount; i++) {
    emberData.push({
      rad: 0.34 + (i % 6) * 0.065,
      ang0: (i / pCount) * Math.PI * 2,
      x0: ((i % 9) - 4) * 0.22,
      turns: (i % 2 === 0 ? 1 : -1) * (1 + (i % 2)),
    });
    emberInst.setColorAt(i, new THREE.Color(i % 3 === 0 ? 0xffdd77 : 0xff7b22));
  }
  if (emberInst.instanceColor) emberInst.instanceColor.needsUpdate = true;
  chamber.add(emberInst);

  // /light-falloff: inverse-square PointLight (decay = 2.0)
  const flameLight = new THREE.PointLight(0xff5a00, 8.2, 5.2, 2.0);
  chamber.add(flameLight);

  const baseCam = new THREE.Vector3(3.15, 1.48, 3.85);

  return {
    renderer,
    render,
    scene,
    camera,
    update(t) {
      const tau = Math.PI * 2;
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

      flameLight.intensity = 7.5 + 2.8 * Math.sin(t * tau * 2);
      for (const hr of heatRings) {
        const u = (t * 2 + hr.phase) % 1.0;
        hr.mesh.scale.setScalar(0.85 + u * 0.95);
        hr.mesh.position.x = Math.sin(u * Math.PI) * 0.12 * (hr.phase < 0.5 ? 1 : -1);
        hr.mat.opacity = (1.0 - u) * 0.68;
      }

      for (let i = 0; i < pCount; i++) {
        const e = emberData[i];
        const a = e.ang0 + t * tau * e.turns;
        const dx = e.x0 + 0.24 * Math.sin(t * tau * 2 + i);
        dummy.position.set(dx, Math.cos(a) * e.rad, Math.sin(a) * e.rad);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(0.8 + 0.35 * Math.sin(t * tau * 2 + i));
        dummy.updateMatrix();
        emberInst.setMatrixAt(i, dummy.matrix);
      }
      emberInst.instanceMatrix.needsUpdate = true;

      const dolly = Math.sin(t * tau) * 0.26;
      camera.position.set(baseCam.x - dolly, baseCam.y + Math.cos(t * tau) * 0.08, baseCam.z - dolly * 0.75);
      camera.lookAt(0, 0.12, 0);
      rimLight.intensity = 66 + Math.cos(t * tau) * 18;
    },
  };
}
