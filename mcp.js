/* ---------- mcp.js: Advanced 3D LED & Network Animations ---------- */

/* 1. Hero 3D Server Node Topology (mcp3d) */
(function(){
  const mount = document.getElementById('mcp3d');
  if(!mount || typeof THREE === 'undefined') return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const w = mount.clientWidth || window.innerWidth, h = mount.clientHeight || window.innerHeight;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, w/h, 0.1, 100);
  camera.position.set(0, 0, 8);
  const renderer = new THREE.WebGLRenderer({ alpha:true, antialias:true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  mount.appendChild(renderer.domElement);

  const group = new THREE.Group();
  scene.add(group);

  // Central Node (Node.js Server) - Glowing wireframe
  const coreGeo = new THREE.IcosahedronGeometry(1.4, 1);
  const coreMat = new THREE.MeshBasicMaterial({ color: 0x35e0c4, wireframe: true, transparent: true, opacity: 0.15 });
  const core = new THREE.Mesh(coreGeo, coreMat);
  group.add(core);

  // Inner solid core - AI Model
  const innerGeo = new THREE.OctahedronGeometry(0.7, 0);
  const innerMat = new THREE.MeshStandardMaterial({ color: 0x8b7bff, roughness: 0.1, metalness: 0.9 });
  const inner = new THREE.Mesh(innerGeo, innerMat);
  group.add(inner);

  // Orbiting LED Nodes (Python subprocesses / Tools)
  const nodes = [];
  const lineMat = new THREE.LineBasicMaterial({ color: 0x35e0c4, transparent: true, opacity: 0.3 });
  
  for(let i=0; i<6; i++) {
    const nGeo = new THREE.SphereGeometry(0.15, 16, 16);
    const nMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x35e0c4, emissiveIntensity: 0.5 });
    const n = new THREE.Mesh(nGeo, nMat);
    n.userData = {
      angle: (i / 6) * Math.PI * 2,
      radius: 3.8,
      speed: 0.5 + (Math.random() * 0.5),
      zOffset: (Math.random() - 0.5) * 2
    };
    nodes.push(n);
    group.add(n);
  }

  // Lines from core to nodes
  const lines = [];
  nodes.forEach(n => {
    const lGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), n.position]);
    const line = new THREE.Line(lGeo, lineMat);
    lines.push(line);
    group.add(line);
  });

  const light = new THREE.PointLight(0xffffff, 2.5);
  light.position.set(3, 4, 6);
  scene.add(light);
  
  const purpleLight = new THREE.PointLight(0x8b7bff, 3);
  purpleLight.position.set(-3, -3, 2);
  scene.add(purpleLight);

  let mx = 0, my = 0;
  window.addEventListener('mousemove', e=>{
    mx = (e.clientX/window.innerWidth - 0.5);
    my = (e.clientY/window.innerHeight - 0.5);
  });

  function resize(){
    const nw = mount.clientWidth || window.innerWidth, nh = mount.clientHeight || window.innerHeight;
    camera.aspect = nw/nh; camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  }
  window.addEventListener('resize', resize);

  let t = 0;
  function animate(){
    t += 0.01;
    
    // Core counter-rotation
    core.rotation.y -= reduced ? 0 : 0.002;
    core.rotation.x -= reduced ? 0 : 0.001;
    inner.rotation.y += reduced ? 0 : 0.01;
    inner.rotation.z += reduced ? 0 : 0.005;
    
    // Pulse inner core
    const scale = 1 + Math.sin(t * 3) * 0.05;
    inner.scale.set(scale, scale, scale);
    
    nodes.forEach((n, idx) => {
      n.userData.angle += 0.015 * n.userData.speed;
      n.position.x = Math.cos(n.userData.angle) * n.userData.radius;
      n.position.y = Math.sin(t * 2 + idx) * 0.8 + n.userData.zOffset;
      n.position.z = Math.sin(n.userData.angle) * n.userData.radius;
      
      // Update line
      const positions = lines[idx].geometry.attributes.position.array;
      positions[3] = n.position.x;
      positions[4] = n.position.y;
      positions[5] = n.position.z;
      lines[idx].geometry.attributes.position.needsUpdate = true;
    });

    camera.position.x += (mx*3 - camera.position.x) * 0.05;
    camera.position.y += (1 - my*3 - camera.position.y) * 0.05;
    camera.lookAt(0,0,0);
    
    renderer.render(scene, camera);
    if(!reduced) requestAnimationFrame(animate);
  }
  animate();
  if(reduced) renderer.render(scene, camera);
})();


/* 2. MCP Engine Viz (mcp-engine-viz) - LSA Matrix */
(function(){
  const mount = document.getElementById('mcp-engine-viz');
  if(!mount || typeof THREE === 'undefined') return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const w = mount.clientWidth, h = mount.clientHeight;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, w/h, 0.1, 100);
  camera.position.set(0, 4, 7);
  camera.lookAt(0,0,0);
  const renderer = new THREE.WebGLRenderer({ alpha:true, antialias:true });
  renderer.setSize(w, h);
  mount.appendChild(renderer.domElement);

  const group = new THREE.Group();
  scene.add(group);

  // Create a grid of interconnected nodes representing SVD latent space
  const gridSize = 8;
  const spacing = 0.8;
  const cubes = [];
  const geo = new THREE.OctahedronGeometry(0.15, 0);
  
  for(let x=0; x<gridSize; x++){
    for(let z=0; z<gridSize; z++){
      const isTeal = Math.random() > 0.5;
      const mat = new THREE.MeshStandardMaterial({ 
        color: isTeal ? 0x35e0c4 : 0x8b7bff,
        transparent: true,
        opacity: Math.random() * 0.6 + 0.4,
        roughness: 0.2,
        metalness: 0.8
      });
      const cube = new THREE.Mesh(geo, mat);
      cube.position.set((x - gridSize/2)*spacing + spacing/2, 0, (z - gridSize/2)*spacing + spacing/2);
      cube.userData = {
        baseY: (Math.random() - 0.5) * 0.5,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.03 + 0.02,
        x: x, z: z
      };
      cubes.push(cube);
      group.add(cube);
    }
  }

  // Draw connecting tensor lines
  const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.05 });
  const lineGeo = new THREE.BufferGeometry();
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  group.add(lines);

  const light = new THREE.PointLight(0xffffff, 2);
  light.position.set(2, 5, 2);
  scene.add(light);
  scene.add(new THREE.AmbientLight(0xffffff, 0.3));

  function resize(){
    const nw = mount.clientWidth, nh = mount.clientHeight;
    camera.aspect = nw/nh; camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  }
  window.addEventListener('resize', resize);

  let t = 0;
  function animate(){
    t += 0.01;
    group.rotation.y = Math.sin(t*0.3) * 0.15;
    group.rotation.x = Math.sin(t*0.2) * 0.1;
    
    const linePositions = [];
    
    cubes.forEach((c, i) => {
      // Elegant wave motion
      c.position.y = c.userData.baseY + Math.sin(t*3 + c.userData.phase) * 0.4;
      c.rotation.y += 0.02;
      
      // Connect to neighbors for the tensor web
      if (c.userData.x < gridSize - 1) {
         const rightNeighbor = cubes[i + gridSize];
         linePositions.push(c.position.x, c.position.y, c.position.z);
         linePositions.push(rightNeighbor.position.x, rightNeighbor.position.y, rightNeighbor.position.z);
      }
      if (c.userData.z < gridSize - 1) {
         const bottomNeighbor = cubes[i + 1];
         linePositions.push(c.position.x, c.position.y, c.position.z);
         linePositions.push(bottomNeighbor.position.x, bottomNeighbor.position.y, bottomNeighbor.position.z);
      }
    });
    
    lines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));

    renderer.render(scene, camera);
    if(!reduced) requestAnimationFrame(animate);
  }
  animate();
  if(reduced) renderer.render(scene, camera);
})();

/* 3. MCP NLP Pipeline (mcp-nlp-viz) - PMI Magnetic Bigram Merging */
(function(){
  const mount = document.getElementById('mcp-nlp-viz');
  if(!mount || typeof THREE === 'undefined') return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const w = mount.clientWidth, h = mount.clientHeight;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, w/h, 0.1, 100);
  camera.position.set(0, 0, 8);
  const renderer = new THREE.WebGLRenderer({ alpha:true, antialias:true });
  renderer.setSize(w, h);
  mount.appendChild(renderer.domElement);

  const group = new THREE.Group();
  scene.add(group);

  // High-poly spheres for words
  const geo = new THREE.SphereGeometry(0.8, 64, 64);
  const mat1 = new THREE.MeshPhysicalMaterial({ color: 0x8b7bff, roughness: 0.1, transmission: 0.5, thickness: 1 });
  const mat2 = new THREE.MeshPhysicalMaterial({ color: 0x35e0c4, roughness: 0.1, transmission: 0.5, thickness: 1 });
  
  const sphere1 = new THREE.Mesh(geo, mat1);
  const sphere2 = new THREE.Mesh(geo, mat2);
  group.add(sphere1);
  group.add(sphere2);
  
  // Magnetic particle stream between spheres
  const pCount = 50;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for(let i=0; i<pCount; i++) {
    pPos[i*3] = (Math.random() - 0.5) * 4;
    pPos[i*3+1] = (Math.random() - 0.5) * 1;
    pPos[i*3+2] = (Math.random() - 0.5) * 1;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.05, transparent: true, opacity: 0.8 });
  const particles = new THREE.Points(pGeo, pMat);
  group.add(particles);

  const light = new THREE.PointLight(0xffffff, 2);
  light.position.set(0, 5, 5);
  scene.add(light);
  scene.add(new THREE.AmbientLight(0xffffff, 0.6));

  function resize(){
    const nw = mount.clientWidth, nh = mount.clientHeight;
    camera.aspect = nw/nh; camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  }
  window.addEventListener('resize', resize);

  let t = 0;
  function animate(){
    t += 0.02;
    
    // Magnetic pull oscillation
    const phase = Math.sin(t);
    const mergeDist = 2.5 + phase * 2; // Moves from 0.5 to 4.5
    const actualDist = Math.max(0.6, mergeDist); 
    
    sphere1.position.x = -actualDist;
    sphere2.position.x = actualDist;
    
    // Scale up slightly and mix colors visually when merged
    const scale = 1 + Math.max(0, (2 - actualDist) * 0.15);
    sphere1.scale.set(scale, scale, scale);
    sphere2.scale.set(scale, scale, scale);
    
    // Animate magnetic particles
    const positions = particles.geometry.attributes.position.array;
    for(let i=0; i<pCount; i++) {
       // Pull particles toward center when spheres merge
       let px = positions[i*3];
       let py = positions[i*3+1];
       let pz = positions[i*3+2];
       
       const pull = Math.max(0, (2 - actualDist) * 0.05);
       px += (0 - px) * pull;
       py += (0 - py) * pull;
       pz += (0 - pz) * pull;
       
       // Add some noise
       px += (Math.random() - 0.5) * 0.1;
       py += (Math.random() - 0.5) * 0.1;
       
       // Reset if too far
       if(Math.abs(px) > 3) px = (Math.random() - 0.5) * 4;
       
       positions[i*3] = px;
       positions[i*3+1] = py;
       positions[i*3+2] = pz;
    }
    particles.geometry.attributes.position.needsUpdate = true;
    
    group.rotation.y = t * 0.1;
    group.rotation.z = Math.sin(t * 0.5) * 0.1;

    renderer.render(scene, camera);
    if(!reduced) requestAnimationFrame(animate);
  }
  animate();
  if(reduced) renderer.render(scene, camera);
})();

/* 4. MCP Evaluation Engine (mcp-eval-viz) - Precision Scanning Bars */
(function(){
  const mount = document.getElementById('mcp-eval-viz');
  if(!mount || typeof THREE === 'undefined') return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const w = mount.clientWidth, h = mount.clientHeight;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, w/h, 0.1, 100);
  camera.position.set(4, 4, 8);
  camera.lookAt(0,0,0);
  const renderer = new THREE.WebGLRenderer({ alpha:true, antialias:true });
  renderer.setSize(w, h);
  mount.appendChild(renderer.domElement);

  const group = new THREE.Group();
  scene.add(group);

  const barCount = 9;
  const bars = [];
  const geo = new THREE.BoxGeometry(0.5, 1, 0.5); // Modern square pillars
  
  for(let i=0; i<barCount; i++) {
    const isTarget = i === Math.floor(barCount/2);
    const mat = new THREE.MeshStandardMaterial({ 
      color: isTarget ? 0x35e0c4 : 0x8b7bff, 
      roughness: 0.1, 
      metalness: 0.5,
      transparent: true,
      opacity: isTarget ? 1.0 : 0.25
    });
    const bar = new THREE.Mesh(geo, mat);
    
    bar.position.x = (i - Math.floor(barCount/2)) * 0.8;
    bar.userData = {
      targetHeight: isTarget ? 4 : Math.random() * 2 + 0.2,
      currentHeight: 0.1
    };
    bar.scale.y = 0.1;
    bar.position.y = 0.05; 
    
    bars.push(bar);
    group.add(bar);
  }
  
  // Scanning Laser Plane over the Mean P@1 bar
  const scanGeo = new THREE.PlaneGeometry(2, 2);
  const scanMat = new THREE.MeshBasicMaterial({ color: 0x35e0c4, transparent: true, opacity: 0.3, side: THREE.DoubleSide });
  const scanner = new THREE.Mesh(scanGeo, scanMat);
  scanner.rotation.x = Math.PI / 2;
  group.add(scanner);
  
  // Base grid
  const gridHelper = new THREE.GridHelper(10, 10, 0x8b7bff, 0x8b7bff);
  gridHelper.material.opacity = 0.1;
  gridHelper.material.transparent = true;
  gridHelper.position.y = -0.1;
  group.add(gridHelper);

  const light = new THREE.PointLight(0xffffff, 2);
  light.position.set(5, 8, 5);
  scene.add(light);
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));

  function resize(){
    const nw = mount.clientWidth, nh = mount.clientHeight;
    camera.aspect = nw/nh; camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  }
  window.addEventListener('resize', resize);

  let t = 0;
  function animate(){
    t += 0.015;
    group.rotation.y = Math.sin(t*0.5) * 0.2;
    
    // Animate Scanner moving up and down the main bar
    scanner.position.y = 2 + Math.sin(t * 3) * 2;
    scanner.scale.set(1 + Math.sin(t*10)*0.1, 1 + Math.sin(t*10)*0.1, 1);
    
    bars.forEach((bar, idx) => {
      // Smooth easing to target height
      bar.userData.currentHeight += (bar.userData.targetHeight - bar.userData.currentHeight) * 0.08;
      
      // Random streaming data simulation for non-target bars
      if(idx !== Math.floor(barCount/2) && Math.random() > 0.96) {
         bar.userData.targetHeight = Math.random() * 2.5 + 0.1;
      }
      
      bar.scale.y = bar.userData.currentHeight;
      bar.position.y = bar.userData.currentHeight / 2 - 0.1; // Keep base grounded
    });

    renderer.render(scene, camera);
    if(!reduced) requestAnimationFrame(animate);
  }
  animate();
  if(reduced) renderer.render(scene, camera);
})();
