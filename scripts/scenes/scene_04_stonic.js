import { THREE, RoundedBoxGeometry, createStudio, makeBrushedMetalTexture } from './studio_common.js';

export function initScene(width, height) {
  const { renderer, scene, camera } = createStudio(width, height, 0xbc8cff);
  camera.position.set(1.55, 0.85, 3.85);
  camera.lookAt(0, 0.12, 0);

  const alumMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.92,
    roughness: 0.25,
    roughnessMap: makeBrushedMetalTexture(256, 256, true, 185, 30),
  });
  const blackBezelMat = new THREE.MeshStandardMaterial({
    color: 0x0f141c,
    metalness: 0.65,
    roughness: 0.22,
  });

  const monitor = new THREE.Group();
  monitor.position.y = 0.05;
  scene.add(monitor);

  // Machined aluminum chassis + bezel + stand
  const body = new THREE.Mesh(new RoundedBoxGeometry(3.35, 1.98, 0.10, 4, 0.04), alumMat);
  body.position.y = 0.35;
  body.castShadow = true;
  monitor.add(body);

  const bezel = new THREE.Mesh(new RoundedBoxGeometry(3.26, 1.88, 0.025, 3, 0.025), blackBezelMat);
  bezel.position.set(0, 0.35, 0.045);
  monitor.add(bezel);

  const neck = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.72, 0.07, 3, 0.02), alumMat);
  neck.position.set(0, -0.58, -0.14);
  neck.rotation.x = 0.14;
  neck.castShadow = true;
  monitor.add(neck);

  const foot = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.055, 0.72, 3, 0.02), alumMat);
  foot.position.set(0, -0.94, 0.04);
  foot.castShadow = true;
  monitor.add(foot);

  // Dynamic live-painted UI screen canvas
  const uiCanvas = document.createElement('canvas');
  uiCanvas.width = 640;
  uiCanvas.height = 360;
  const ctx = uiCanvas.getContext('2d');
  const screenTex = new THREE.CanvasTexture(uiCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;

  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissiveMap: screenTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.92,
    roughness: 0.14,
    metalness: 0.08,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.12, 1.74), screenMat);
  screen.position.set(0, 0.35, 0.062);
  monitor.add(screen);

  function drawDesktopUI(t) {
    // Background OS wallpaper
    ctx.fillStyle = '#0b101b';
    ctx.fillRect(0, 0, 640, 360);

    // Top OS bar
    ctx.fillStyle = '#161b22';
    ctx.fillRect(0, 0, 640, 24);
    ctx.fillStyle = '#bc8cff';
    ctx.beginPath();
    ctx.arc(16, 12, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b949e';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('STONIC AGENT OS  ·  AUTONOMOUS RUNTIME', 28, 16);

    // Window 1 (Left: Workflow Agent Graph)
    ctx.fillStyle = '#131924';
    ctx.strokeStyle = '#30363d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(24, 42, 310, 245, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1c2432';
    ctx.fillRect(25, 43, 308, 24);
    ctx.fillStyle = '#f0f6fc';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Workflow Orchestrator', 36, 59);

    // Workflow nodes lighting sequentially
    const activeNode = Math.floor(t * 3) % 3;
    const nodes = [
      { x: 75, y: 120, label: 'PARSE' },
      { x: 180, y: 170, label: 'PLAN' },
      { x: 280, y: 115, label: 'EXEC' },
    ];
    ctx.strokeStyle = '#bc8cff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(nodes[0].x, nodes[0].y);
    ctx.lineTo(nodes[1].x, nodes[1].y);
    ctx.lineTo(nodes[2].x, nodes[2].y);
    ctx.stroke();

    // Signal pulse traveling along graph edges
    const segT = (t * 2) % 1.0;
    const px = segT < 0.5 ? nodes[0].x + (nodes[1].x - nodes[0].x) * (segT * 2) : nodes[1].x + (nodes[2].x - nodes[1].x) * ((segT - 0.5) * 2);
    const py = segT < 0.5 ? nodes[0].y + (nodes[1].y - nodes[0].y) * (segT * 2) : nodes[1].y + (nodes[2].y - nodes[1].y) * ((segT - 0.5) * 2);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();

    nodes.forEach((nd, i) => {
      ctx.fillStyle = i <= activeNode ? '#bc8cff' : '#21262d';
      ctx.strokeStyle = '#bc8cff';
      ctx.beginPath();
      ctx.roundRect(nd.x - 32, nd.y - 16, 64, 32, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = i <= activeNode ? '#0d1117' : '#c9d1d9';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(nd.label, nd.x - 16, nd.y + 4);
    });

    // Window 2 (Right: slides smoothly & selects file + advances progress bar)
    const slideOffset = Math.sin(t * Math.PI * 2) * 10;
    const wx = 352 + slideOffset;
    ctx.fillStyle = '#141b26';
    ctx.strokeStyle = '#bc8cff88';
    ctx.beginPath();
    ctx.roundRect(wx, 58, 260, 224, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f0f6fc';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Task Execution · Browser & Win32', wx + 12, 78);

    const selRow = Math.floor(t * 4) % 4;
    for (let r = 0; r < 4; r++) {
      const ry = 94 + r * 30;
      ctx.fillStyle = r === selRow ? '#bc8cff33' : '#0d1117';
      ctx.fillRect(wx + 12, ry, 236, 24);
      ctx.fillStyle = r === selRow ? '#ffffff' : '#8b949e';
      ctx.font = '10px monospace';
      ctx.fillText(`0${r + 1}. task_module_${r + 1}.py`, wx + 20, ry + 16);
    }

    // Progress bar + Execute button
    const prog = Math.sin(t * Math.PI) * 1.0;
    ctx.fillStyle = '#21262d';
    ctx.fillRect(wx + 12, 222, 236, 8);
    ctx.fillStyle = '#56d364';
    ctx.fillRect(wx + 12, 222, 236 * prog, 8);

    const btnX = wx + 160;
    const btnY = 242;
    const clicked = t > 0.45 && t < 0.60;
    ctx.fillStyle = clicked ? '#56d364' : '#bc8cff';
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, 88, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#0d1117';
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText(clicked ? 'RUNNING ✓' : 'EXECUTE', btnX + 16, btnY + 17);

    // Cursor moving naturally along path to button and back
    const u = Math.sin(t * Math.PI);
    const curX = 110 + (btnX + 36 - 110) * u;
    const curY = 180 + (btnY + 12 - 180) * u - Math.sin(u * Math.PI) * 40;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0d1117';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(curX, curY);
    ctx.lineTo(curX, curY + 18);
    ctx.lineTo(curX + 5, curY + 13);
    ctx.lineTo(curX + 13, curY + 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    screenTex.needsUpdate = true;
  }

  const baseCam = new THREE.Vector3(1.55, 0.85, 3.85);

  return {
    renderer,
    scene,
    camera,
    update(t) {
      const tau = Math.PI * 2;
      drawDesktopUI(t);
      const ang = Math.sin(t * tau) * 0.09;
      camera.position.set(
        baseCam.x * Math.cos(ang) - baseCam.z * Math.sin(ang),
        baseCam.y + Math.sin(t * tau) * 0.06,
        baseCam.x * Math.sin(ang) + baseCam.z * Math.cos(ang)
      );
      camera.lookAt(0, 0.22, 0);
    },
  };
}
