import {
  THREE,
  RoundedBoxGeometry,
  createStudio,
  createMachinedSteelMaterial,
  createAnodizedMaterial,
  makeMicroGrainMaps,
} from './studio_common.js';

export function initScene(width, height) {
  const studio = createStudio(width, height, 0xbc8cff, 0.14);
  const { renderer, scene, camera, render } = studio;
  camera.position.set(1.92, 1.24, 4.65);
  camera.lookAt(0, 0.14, 0.05);

  // /pbr-materials + /Texturemap: Brushed aluminum unibody (anisotropy=0 on RoundedBox edges avoids GGX HalfFloat spikes)
  const alumMat = createMachinedSteelMaterial(0xb4c0ce, true, 2, 1, 0);
  const blackBezelMat = createAnodizedMaterial(0x0f141c, 0.18, 0.30);
  const matMaps = makeMicroGrainMaps(256, 256, [18, 22, 30], [28, 34, 46], 0.72, 0.90, 2.2);
  const deskMatMat = new THREE.MeshPhysicalMaterial({
    map: matMaps.map,
    normalMap: matMaps.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: matMaps.roughnessMap,
    roughness: 0.85,
    sheen: 0.35,
  });

  // 1. Machined Desk Mat + Aluminum Unibody Monitor + VESA Hinge + Webcam Pill
  const deskMat = new THREE.Mesh(new RoundedBoxGeometry(3.65, 0.025, 1.48, 2, 0.01), deskMatMat);
  deskMat.position.set(0, -0.935, 0.25);
  deskMat.receiveShadow = true;
  scene.add(deskMat);

  const monitor = new THREE.Group();
  monitor.position.set(0, 0.12, -0.18);
  scene.add(monitor);

  const body = new THREE.Mesh(new RoundedBoxGeometry(3.25, 1.92, 0.10, 4, 0.04), alumMat);
  body.position.y = 0.35; body.castShadow = true;
  monitor.add(body);

  const bezel = new THREE.Mesh(new RoundedBoxGeometry(3.16, 1.82, 0.025, 3, 0.025), blackBezelMat);
  bezel.position.set(0, 0.35, 0.045);
  monitor.add(bezel);

  // /mesh-details: Top camera housing pill + VESA hinge barrel + chamfered foot
  const camDot = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 12), alumMat);
  camDot.rotation.x = Math.PI / 2;
  camDot.position.set(0, 1.21, 0.048);
  monitor.add(camDot);

  const neck = new THREE.Mesh(new RoundedBoxGeometry(0.40, 0.72, 0.065, 3, 0.02), alumMat);
  neck.position.set(0, -0.62, -0.13); neck.rotation.x = 0.14; neck.castShadow = true;
  monitor.add(neck);

  const foot = new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.045, 0.68, 3, 0.018), alumMat);
  foot.position.set(0, -1.01, 0.04); foot.castShadow = true;
  monitor.add(foot);

  // Dynamic live-painted UI screen canvas
  const uiCanvas = document.createElement('canvas');
  uiCanvas.width = 640; uiCanvas.height = 360;
  const ctx = uiCanvas.getContext('2d');
  const screenTex = new THREE.CanvasTexture(uiCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;

  const screenMat = new THREE.MeshPhysicalMaterial({
    map: screenTex,
    emissiveMap: screenTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.90,
    roughness: 0.24,
    metalness: 0.04,
    clearcoat: 0.22,
    clearcoatRoughness: 0.28,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.04, 1.68), screenMat);
  screen.position.set(0, 0.35, 0.062);
  monitor.add(screen);

  // 2. /mesh-details + /gpu-instanse: Aluminum Workstation Keyboard (52 Keycaps in 1 InstancedMesh) & Mouse
  const kbChassis = new THREE.Mesh(new RoundedBoxGeometry(1.48, 0.036, 0.56, 3, 0.015), alumMat);
  kbChassis.position.set(-0.22, -0.905, 0.54);
  kbChassis.rotation.x = 0.07;
  kbChassis.castShadow = true;
  scene.add(kbChassis);

  const dummy = new THREE.Object3D();
  const cols = 13, rows = 4;
  const keyCount = cols * rows;
  const keyInst = new THREE.InstancedMesh(
    new RoundedBoxGeometry(0.088, 0.024, 0.095, 2, 0.008),
    new THREE.MeshPhysicalMaterial({ color: 0x222834, roughness: 0.38, clearcoat: 0.25 }),
    keyCount
  );
  keyInst.position.set(-0.22, -0.882, 0.54);
  keyInst.rotation.x = 0.07;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      dummy.position.set(-0.62 + c * 0.103, 0, -0.17 + r * 0.112);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      keyInst.setMatrixAt(idx, dummy.matrix);
      keyInst.setColorAt(idx, new THREE.Color(idx === 20 || idx === 45 ? 0xbc8cff : 0x222834));
    }
  }
  keyInst.instanceMatrix.needsUpdate = true;
  if (keyInst.instanceColor) keyInst.instanceColor.needsUpdate = true;
  scene.add(keyInst);

  // Sculpted Aluminum & Gloss Mouse
  const mouse = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.065, 0.40, 4, 0.03), blackBezelMat);
  mouse.position.set(0.86, -0.895, 0.56);
  mouse.castShadow = true;
  scene.add(mouse);

  // /light-falloff: inverse-square bounce light placed high & forward to prevent screen glass specular ghost
  const screenGlow = new THREE.PointLight(0xbc8cff, 1.8, 4.5, 2.0);
  screenGlow.position.set(0.35, 1.25, 1.85);
  scene.add(screenGlow);

  function drawDesktopUI(t) {
    ctx.fillStyle = '#0b101b'; ctx.fillRect(0, 0, 640, 360);
    ctx.fillStyle = '#161b22'; ctx.fillRect(0, 0, 640, 24);
    ctx.fillStyle = '#bc8cff'; ctx.beginPath(); ctx.arc(16, 12, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8b949e'; ctx.font = 'bold 11px monospace';
    ctx.fillText('STONIC AGENT OS  ·  AUTONOMOUS RUNTIME', 28, 16);

    ctx.fillStyle = '#131924'; ctx.strokeStyle = '#30363d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(24, 42, 310, 245, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1c2432'; ctx.fillRect(25, 43, 308, 24);
    ctx.fillStyle = '#f0f6fc'; ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Workflow Orchestrator', 36, 59);

    const activeNode = Math.floor(t * 3) % 3;
    const nodes = [{ x: 75, y: 120, label: 'PARSE' }, { x: 180, y: 170, label: 'PLAN' }, { x: 280, y: 115, label: 'EXEC' }];
    ctx.strokeStyle = '#bc8cff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(nodes[0].x, nodes[0].y); ctx.lineTo(nodes[1].x, nodes[1].y); ctx.lineTo(nodes[2].x, nodes[2].y); ctx.stroke();

    const segT = (t * 2) % 1.0;
    const px = segT < 0.5 ? nodes[0].x + (nodes[1].x - nodes[0].x) * (segT * 2) : nodes[1].x + (nodes[2].x - nodes[1].x) * ((segT - 0.5) * 2);
    const py = segT < 0.5 ? nodes[0].y + (nodes[1].y - nodes[0].y) * (segT * 2) : nodes[1].y + (nodes[2].y - nodes[1].y) * ((segT - 0.5) * 2);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();

    nodes.forEach((nd, i) => {
      ctx.fillStyle = i <= activeNode ? '#bc8cff' : '#21262d'; ctx.strokeStyle = '#bc8cff';
      ctx.beginPath(); ctx.roundRect(nd.x - 32, nd.y - 16, 64, 32, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = i <= activeNode ? '#0d1117' : '#c9d1d9'; ctx.font = 'bold 10px monospace';
      ctx.fillText(nd.label, nd.x - 16, nd.y + 4);
    });

    const wx = 352 + Math.sin(t * Math.PI * 2) * 10;
    ctx.fillStyle = '#141b26'; ctx.strokeStyle = '#bc8cff88';
    ctx.beginPath(); ctx.roundRect(wx, 58, 260, 224, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f0f6fc'; ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Task Execution · Browser & Win32', wx + 12, 78);

    const selRow = Math.floor(t * 4) % 4;
    for (let r = 0; r < 4; r++) {
      const ry = 94 + r * 30;
      ctx.fillStyle = r === selRow ? '#bc8cff33' : '#0d1117'; ctx.fillRect(wx + 12, ry, 236, 24);
      ctx.fillStyle = r === selRow ? '#ffffff' : '#8b949e'; ctx.font = '10px monospace';
      ctx.fillText(`0${r + 1}. task_module_${r + 1}.py`, wx + 20, ry + 16);
    }

    const prog = Math.sin(t * Math.PI);
    ctx.fillStyle = '#21262d'; ctx.fillRect(wx + 12, 222, 236, 8);
    ctx.fillStyle = '#56d364'; ctx.fillRect(wx + 12, 222, 236 * prog, 8);

    const btnX = wx + 160, btnY = 242;
    const clicked = t > 0.45 && t < 0.60;
    ctx.fillStyle = clicked ? '#56d364' : '#bc8cff';
    ctx.beginPath(); ctx.roundRect(btnX, btnY, 88, 26, 5); ctx.fill();
    ctx.fillStyle = '#0d1117'; ctx.font = 'bold 10px sans-serif';
    ctx.fillText(clicked ? 'RUNNING ✓' : 'EXECUTE', btnX + 16, btnY + 17);

    const u = Math.sin(t * Math.PI);
    const curX = 110 + (btnX + 36 - 110) * u;
    const curY = 180 + (btnY + 12 - 180) * u - Math.sin(u * Math.PI) * 40;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0d1117'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(curX, curY); ctx.lineTo(curX, curY + 18); ctx.lineTo(curX + 5, curY + 13); ctx.lineTo(curX + 13, curY + 14); ctx.closePath(); ctx.fill(); ctx.stroke();

    screenTex.needsUpdate = true;
  }

  const baseCam = new THREE.Vector3(1.92, 1.24, 4.65);

  return {
    renderer,
    render,
    scene,
    camera,
    update(t) {
      const tau = Math.PI * 2;
      drawDesktopUI(t);
      const u = Math.sin(t * Math.PI);
      mouse.position.set(0.86 + Math.sin(u * Math.PI) * 0.06, -0.895, 0.56 - u * 0.07);
      screenGlow.intensity = 1.8 + (t > 0.45 && t < 0.60 ? 1.1 : 0.4 * Math.sin(t * tau));

      const ang = Math.sin(t * tau) * 0.09;
      camera.position.set(
        baseCam.x * Math.cos(ang) - baseCam.z * Math.sin(ang),
        baseCam.y + Math.sin(t * tau) * 0.06,
        baseCam.x * Math.sin(ang) + baseCam.z * Math.cos(ang)
      );
      camera.lookAt(0, 0.14, 0.05);
    },
  };
}
