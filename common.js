/* ---------- Live API HUD ---------- */
(async function() {
  const ghRepos = document.getElementById('hud-github-repos');
  if (ghRepos) {
    try {
      const res = await fetch('https://api.github.com/users/saichintamani');
      const data = await res.json();
      if (data.public_repos) {
        ghRepos.innerText = data.public_repos;
      }
    } catch(e) {
      console.warn('HUD GitHub fetch failed', e);
    }
  }

  // Simulated Kaggle Stats (to avoid CORS/scraping crashes on static sites)
  const kgRank = document.getElementById('hud-kaggle-rank');
  if(kgRank) {
    setTimeout(() => {
      kgRank.innerText = 'Expert';
      kgRank.style.color = '#c084fc'; // Brighter purple
      kgRank.style.textShadow = '0 0 10px rgba(168, 85, 247, 0.5)';
    }, 2500);
  }
})();

/* ---------- Lenis Smooth Scroll Setup ---------- */
let lenis;
try {
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }
} catch (e) {
  console.warn("Lenis smooth scroll failed to load:", e);
}

/* ---------- Custom Magnetic Cursor ---------- */
const cursor = document.getElementById('cursor');
if(cursor) {
  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;
  window.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });
  // Smoothly interpolate cursor position
  function animateCursor() {
    cursorX += (mouseX - cursorX) * 0.15;
    cursorY += (mouseY - cursorY) * 0.15;
    cursor.style.left = `${cursorX}px`;
    cursor.style.top = `${cursorY}px`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover states
  document.querySelectorAll('a, button, input, .chip, .viz-stage').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
  });
}

/* ---------- 3D Neural Network / Latent Space Background ---------- */
(function(){
  const canvas = document.getElementById('stars'); // Reusing the same canvas ID
  if(!canvas || typeof THREE === 'undefined') return;
  
  const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  let camera;
  
  const particles = [];
  const particleCount = 150;
  const maxDistance = 1.5;
  
  let w = window.innerWidth;
  let h = window.innerHeight;
  
  function initScene() {
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 5;
    
    // Create particles
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(particleCount * 3);
    for(let i=0; i<particleCount; i++) {
      pos[i*3] = (Math.random() - 0.5) * 10;
      pos[i*3+1] = (Math.random() - 0.5) * 10;
      pos[i*3+2] = (Math.random() - 0.5) * 5;
      
      particles.push({
        velocity: new THREE.Vector3((Math.random()-0.5)*0.01, (Math.random()-0.5)*0.01, (Math.random()-0.5)*0.01),
        baseX: pos[i*3], baseY: pos[i*3+1], baseZ: pos[i*3+2]
      });
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    
    const mat = new THREE.PointsMaterial({ color: 0x35e0c4, size: 0.05, transparent: true, opacity: 0.6 });
    const points = new THREE.Points(geo, mat);
    scene.add(points);
    
    // Lines
    const lineMat = new THREE.LineBasicMaterial({ color: 0x8b7bff, transparent: true, opacity: 0.15 });
    const lineGeo = new THREE.BufferGeometry();
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lines);
    
    return { points, lines };
  }
  
  const { points, lines } = initScene();
  
  let mouse = new THREE.Vector2(0,0);
  window.addEventListener('mousemove', e => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  });
  
  function resize() {
    w = window.innerWidth;
    h = window.innerHeight; 
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }
  window.addEventListener('resize', resize);
  resize();
  
  const posAttr = points.geometry.attributes.position;
  function animate() {
    const linePositions = [];
    
    for(let i=0; i<particleCount; i++) {
      let x = posAttr.getX(i);
      let y = posAttr.getY(i);
      let z = posAttr.getZ(i);
      
      const p = particles[i];
      x += p.velocity.x;
      y += p.velocity.y;
      
      // Repel from mouse
      const dx = mouse.x * 5 - x;
      const dy = mouse.y * 5 - y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if(dist < 2) {
        x -= dx * 0.02;
        y -= dy * 0.02;
      }
      
      // Boundary check
      if(x > 5 || x < -5) p.velocity.x *= -1;
      if(y > 5 || y < -5) p.velocity.y *= -1;
      
      posAttr.setXYZ(i, x, y, z);
      
      // Check connections
      for(let j=i+1; j<particleCount; j++) {
        const jx = posAttr.getX(j);
        const jy = posAttr.getY(j);
        const jz = posAttr.getZ(j);
        
        const d = Math.sqrt(Math.pow(x-jx,2) + Math.pow(y-jy,2) + Math.pow(z-jz,2));
        if(d < maxDistance) {
          linePositions.push(x,y,z, jx,jy,jz);
        }
      }
    }
    posAttr.needsUpdate = true;
    lines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    
    // Rotate scene slightly based on scroll
    scene.rotation.y = window.scrollY * 0.0005;
    scene.rotation.x = window.scrollY * 0.0002;
    
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
})();

/* ---------- GSAP Scroll Animations ---------- */
(function(){
  if(typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  // Animate sections appearing
  gsap.utils.toArray('.reveal').forEach(el => {
    gsap.fromTo(el, 
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
        }
      }
    );
  });
})();

/* ---------- Interactive Terminal Engine ---------- */
(function(){
  const body = document.getElementById('termBody');
  const inputRow = document.getElementById('termInputRow');
  const termInput = document.getElementById('termInput');
  if(!body || !inputRow || !termInput) return;
  
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INITIAL_LINES = [
    {cmd:"whoami", out:"Sai Chintamani — AI Engineering student, GHRCE Nagpur"},
    {cmd:"cat status.txt", out:"3rd year (5th sem) · CGPA 8.72/10 · open to internships"},
    {cmd:"echo $NOW_SHIPPING", out:"Lumina — lunar mission digital twin, ISRO BAH 2026", last:true}
  ];

  function typeInto(el, text, speed, cb){
    if(reduced){ el.textContent = text; cb && cb(); return; }
    let i = 0;
    (function step(){
      el.textContent = text.slice(0, i);
      i++;
      if(i <= text.length){ setTimeout(step, speed); }
      else { cb && cb(); }
    })();
  }

  function renderLine(idx){
    if(idx >= INITIAL_LINES.length) {
      inputRow.style.display = 'flex';
      termInput.focus();
      return;
    }
    const L = INITIAL_LINES[idx];
    const row = document.createElement('div');
    row.className = 'term-line';
    if(idx>0) row.style.marginTop = '10px';
    const promptSpan = document.createElement('span'); promptSpan.className='prompt'; promptSpan.textContent = '$ ';
    const cmdSpan = document.createElement('span'); cmdSpan.className='cmd';
    row.appendChild(promptSpan); row.appendChild(cmdSpan);
    body.appendChild(row);

    typeInto(cmdSpan, L.cmd, 32, ()=>{
      const outRow = document.createElement('div');
      outRow.className = 'term-line term-out';
      body.appendChild(outRow);
      typeInto(outRow, L.out, 12, ()=>{
        setTimeout(()=>renderLine(idx+1), 200);
      });
    });
  }
  
  // Interactive commands
  const commands = {
    'help': "Available commands:\n  whoami      - Identity info\n  skills      - List core skills\n  projects    - Show shipped projects\n  clear       - Clear terminal",
    'whoami': "Sai Chintamani — AI Engineering student, GHRCE Nagpur",
    'skills': "Python, TypeScript, React, Next.js, FastAPI, RAG, TF-IDF, WebGL",
    'projects': "1. Lumina (ISRO BAH 2026)\n2. sai-roadmap-mcp\n3. MediReach AI\n4. SamvaadAI\n5. PrepMind AI",
    'clear': function() { body.innerHTML = ''; }
  };

  termInput.addEventListener('keydown', (e) => {
    if(e.key === 'Enter') {
      const val = termInput.value.trim().toLowerCase();
      termInput.value = '';
      
      const row = document.createElement('div');
      row.className = 'term-line';
      row.style.marginTop = '10px';
      row.innerHTML = `<span class="prompt">$ </span><span class="cmd">${val}</span>`;
      body.appendChild(row);
      
      if(val) {
        if(val === 'clear') {
          commands['clear']();
        } else {
          const outText = commands[val] || `command not found: ${val}. Type 'help' for available commands.`;
          const outRow = document.createElement('div');
          outRow.className = 'term-line term-out';
          outRow.textContent = outText;
          body.appendChild(outRow);
        }
      }
      
      // Auto scroll terminal
      const termParent = body.parentElement;
      termParent.scrollTop = termParent.scrollHeight;
    }
  });

  renderLine(0);
})();

/* ---------- Reusable mini 3D accent mounts ---------- */
(function(){
  if(typeof THREE === 'undefined') return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function build(mount, kind){
    const w = mount.clientWidth || 120, h = mount.clientHeight || 120;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w/h, 0.1, 50);
    camera.position.set(0,0,4.2);
    const renderer = new THREE.WebGLRenderer({ alpha:true, antialias:true });
    renderer.setSize(w,h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
    mount.appendChild(renderer.domElement);

    let mesh;
    if(kind === 'torusknot'){
      mesh = new THREE.Mesh(
        new THREE.TorusKnotGeometry(1, 0.32, 90, 12),
        new THREE.MeshBasicMaterial({ color:0x8b7bff, wireframe:true, transparent:true, opacity:0.55 })
      );
    } else {
      mesh = new THREE.Group();
      const positions = [[0,0,0],[1.3,0.4,0],[-1.1,-0.5,0.4],[0.3,-1.1,-0.5]];
      positions.forEach((p,i)=>{
        const g = new THREE.IcosahedronGeometry(i===0?0.85:0.4, 0);
        const m = new THREE.MeshBasicMaterial({ color: i%2===0?0x35e0c4:0x8b7bff, wireframe:true, transparent:true, opacity:0.6 });
        const cube = new THREE.Mesh(g,m);
        cube.position.set(p[0],p[1],p[2]);
        mesh.add(cube);
      });
    }
    scene.add(mesh);

    function resize(){
      const nw = mount.clientWidth || w, nh = mount.clientHeight || h;
      camera.aspect = nw/nh; camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    }
    window.addEventListener('resize', resize);

    function animate(){
      mesh.rotation.y += reduced ? 0 : 0.008;
      mesh.rotation.x += reduced ? 0 : 0.004;
      renderer.render(scene, camera);
      if(!reduced) requestAnimationFrame(animate);
    }
    animate();
    if(reduced) renderer.render(scene, camera);
  }

  document.querySelectorAll('[data-mini3d]').forEach(el=>{
    build(el, el.getAttribute('data-mini3d'));
  });
})();

/* ---------- Animated checkmark reveal (requirements section) ---------- */
(function(){
  const checks = document.querySelectorAll('.req-check');
  if(!checks.length) return;
  const obs = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('drawn'); obs.unobserve(e.target); }
    });
  }, {threshold:0.4});
  checks.forEach(c=>obs.observe(c));
})();
(function(){
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced) return;
  const tiltEls = document.querySelectorAll('.tilt');
  tiltEls.forEach(el=>{
    el.style.transformStyle = 'preserve-3d';
    el.addEventListener('mousemove', e=>{
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(700px) rotateX(${(-py*6).toFixed(2)}deg) rotateY(${(px*8).toFixed(2)}deg) translateY(-2px)`;
    });
    el.addEventListener('mouseleave', ()=>{
      el.style.transform = 'perspective(700px) rotateX(0deg) rotateY(0deg) translateY(0)';
    });
  });
})();


/* ---------- Spatial Scroll Audio Synthesizer ---------- */
(function(){
  let audioCtx = null;
  let masterGain = null;
  let isEnabled = false;
  let scrollPercent = 0;

  window.addEventListener('scroll', () => {
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    scrollPercent = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  });

  function initAudio() {
    if(audioCtx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if(!AudioContext) return;
    audioCtx = new AudioContext();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.03; 
    masterGain.connect(audioCtx.destination);
    
    // Start ambient spatial audio loop
    setInterval(playAmbient, 800);
  }

  function playAmbient() {
    if(!isEnabled || !audioCtx) return;
    if(audioCtx.state === 'suspended') audioCtx.resume();
    
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    if (scrollPercent < 0.2) {
      // Deep Space Drone (Hero)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(100 + Math.random()*50, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, audioCtx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
    } else if (scrollPercent < 0.6) {
      // High-Tech Clicks (Mid sections)
      osc.type = 'square';
      osc.frequency.setValueAtTime(1200 + Math.random()*400, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.02, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
    } else {
      // Heartbeat pulse (MediReach & Bottom)
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(60, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
    }
    
    osc.connect(gain);
    gain.connect(masterGain);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.5);
  }

  function playTick() {
    if(!isEnabled || !audioCtx) return;
    if(audioCtx.state === 'suspended') audioCtx.resume();
    
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800 + Math.random()*400, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.05);
    
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
    
    osc.connect(gain);
    gain.connect(masterGain);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
  }

  // Bind to terminal input and other interactive elements
  const termInput = document.getElementById('termInput');
  if(termInput) {
    termInput.addEventListener('keydown', () => {
      if(!audioCtx) { initAudio(); isEnabled = true; }
      playTick();
    });
  }
  document.addEventListener('click', () => {
    if(!audioCtx) { initAudio(); isEnabled = true; }
  }, {once:true});
})();

/* ---------- Data Pipeline Workflow Sticky Scroll ---------- */
(function(){
  if(typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  
  const wrap = document.querySelector('.workflow-pin-wrap');
  const packet = document.querySelector('.data-packet');
  const steps = gsap.utils.toArray('.wf-step');
  
  if(!wrap || !packet || !steps.length) return;

  // Pin the section and animate the packet across the SVG
  gsap.to(packet, {
    attr: { cx: 950 },
    ease: "none",
    scrollTrigger: {
      trigger: wrap,
      start: "top 30%",
      end: "+=1200", // Scroll distance
      pin: true,
      scrub: 1,
      onUpdate: (self) => {
        // Highlight active step based on progress
        const prog = self.progress;
        const activeIndex = Math.min(Math.floor(prog * 5), 4);
        
        steps.forEach((step, i) => {
          if(i === activeIndex) step.classList.add('active');
          else step.classList.remove('active');
        });
      }
    }
  });
})();

/* ---------- MCP Latent Space 3D Network ---------- */
(function(){
  const container = document.getElementById('viz-latent-3d');
  if(!container || typeof THREE === 'undefined') return;
  
  // Create a canvas inside the container
  const canvas = document.createElement('canvas');
  canvas.style.position = 'absolute';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  container.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  let camera;
  
  const particles = [];
  const particleCount = 180;
  const maxDistance = 2.5;
  
  let w = container.clientWidth;
  let h = container.clientHeight || 400;
  
  function initScene() {
    camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.z = 8;
    
    // Create particles
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(particleCount * 3);
    for(let i=0; i<particleCount; i++) {
      pos[i*3] = (Math.random() - 0.5) * 15;
      pos[i*3+1] = (Math.random() - 0.5) * 15;
      pos[i*3+2] = (Math.random() - 0.5) * 8;
      
      particles.push({
        velocity: new THREE.Vector3((Math.random()-0.5)*0.02, (Math.random()-0.5)*0.02, (Math.random()-0.5)*0.02),
        baseX: pos[i*3], baseY: pos[i*3+1], baseZ: pos[i*3+2]
      });
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    
    const mat = new THREE.PointsMaterial({ color: 0x8b7bff, size: 0.08, transparent: true, opacity: 0.8 });
    const points = new THREE.Points(geo, mat);
    scene.add(points);
    
    // Lines
    const lineMat = new THREE.LineBasicMaterial({ color: 0x35e0c4, transparent: true, opacity: 0.25 });
    const lineGeo = new THREE.BufferGeometry();
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lines);
    
    // --- MCP Central Core Geometry ---
    // Outer wireframe frame (representing protocol structure)
    const frameGeo = new THREE.IcosahedronGeometry(1.6, 1);
    const frameMat = new THREE.MeshBasicMaterial({ color: 0x35e0c4, wireframe: true, transparent: true, opacity: 0.4 });
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    scene.add(frameMesh);
    
    // Inner solid core (representing the model context)
    const coreGeo = new THREE.OctahedronGeometry(1.0, 0);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x8b7bff, transparent: true, opacity: 0.85, wireframe: false });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    scene.add(coreMesh);
    
    return { points, lines, frameMesh, coreMesh };
  }
  
  const { points, lines, frameMesh, coreMesh } = initScene();
  
  function resize() {
    w = container.clientWidth;
    h = container.clientHeight || 400;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);
  resize(); // Initial sizing
  
  let mx = 0, my = 0;
  container.addEventListener('mousemove', e => {
    const rect = container.getBoundingClientRect();
    mx = ((e.clientX - rect.left) / w - 0.5) * 2;
    my = ((e.clientY - rect.top) / h - 0.5) * 2;
  });

  let baseRotY = 0;
  let baseRotX = 0;

  let isVisible = false;
  new IntersectionObserver(e => { isVisible = e[0].isIntersecting; }).observe(container);

  function animate() {
    if (!isVisible) { requestAnimationFrame(animate); return; }
    const posAttr = points.geometry.attributes.position;
    const pArray = posAttr.array;
    
    const linePositions = [];
    
    for(let i=0; i<particleCount; i++) {
      const p = particles[i];
      p.baseX += p.velocity.x;
      p.baseY += p.velocity.y;
      p.baseZ += p.velocity.z;
      
      // Bounds check
      if(p.baseX > 7.5 || p.baseX < -7.5) p.velocity.x *= -1;
      if(p.baseY > 7.5 || p.baseY < -7.5) p.velocity.y *= -1;
      if(p.baseZ > 4 || p.baseZ < -4) p.velocity.z *= -1;
      
      pArray[i*3] = p.baseX;
      pArray[i*3+1] = p.baseY;
      pArray[i*3+2] = p.baseZ;
      
      // Connect nearby particles
      for(let j=i+1; j<particleCount; j++) {
        const p2 = particles[j];
        const dx = p.baseX - p2.baseX;
        const dy = p.baseY - p2.baseY;
        const dz = p.baseZ - p2.baseZ;
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
        
        if(dist < maxDistance) {
          linePositions.push(p.baseX, p.baseY, p.baseZ, p2.baseX, p2.baseY, p2.baseZ);
        }
      }
    }
    
    posAttr.needsUpdate = true;
    lines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    
    // Smooth, interactive parallax rotation
    baseRotY += 0.0015;
    baseRotX += 0.001;
    scene.rotation.y += (baseRotY + mx * 0.4 - scene.rotation.y) * 0.1;
    scene.rotation.x += (baseRotX + my * 0.4 - scene.rotation.x) * 0.1;
    
    // Independent core rotation
    frameMesh.rotation.y += 0.005;
    frameMesh.rotation.z += 0.002;
    coreMesh.rotation.y -= 0.008;
    coreMesh.rotation.x -= 0.004;
    
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
})();

/* ---------- PrepMind AI 3D EdTech Core ---------- */
(function(){
  const container = document.getElementById('prepmind-stage');
  if(!container || typeof THREE === 'undefined') return;
  
  const canvas = document.createElement('canvas');
  canvas.style.position = 'absolute';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  container.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  
  let w = container.clientWidth;
  let h = container.clientHeight || 200;
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  camera.position.z = 5;

  const group = new THREE.Group();
  scene.add(group);

  // The Small Pastel Orange Notebook
  const bookGroup = new THREE.Group();
  group.add(bookGroup);

  // Create CanvasTexture for the logo on the book
  const logoCanvas = document.createElement('canvas');
  logoCanvas.width = 512;
  logoCanvas.height = 512;
  const ctx = logoCanvas.getContext('2d');
  
  // Pastel orange background
  ctx.fillStyle = '#ffb480';
  ctx.fillRect(0, 0, 512, 512);
  
  // Draw Logo (Dark color)
  ctx.strokeStyle = '#1e1e24';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  
  ctx.beginPath();
  ctx.moveTo(150, 400);
  ctx.lineTo(150, 150);
  ctx.quadraticCurveTo(150, 100, 250, 100);
  ctx.quadraticCurveTo(350, 100, 350, 200);
  ctx.quadraticCurveTo(350, 300, 250, 300);
  ctx.lineTo(150, 300);
  ctx.stroke();
  
  ctx.fillStyle = '#1e1e24';
  ctx.font = 'bold 50px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PREPMIND AI', 256, 460);
  
  const logoTexture = new THREE.CanvasTexture(logoCanvas);

  // Small notebook dimensions
  const pageWidth = 0.8;
  const pageHeight = 1.2;
  
  const pageMat = new THREE.MeshPhysicalMaterial({
    color: 0xffb480, // pastel orange
    map: logoTexture,
    side: THREE.DoubleSide,
    roughness: 0.2,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1
  });
  const backPageMat = new THREE.MeshPhysicalMaterial({
    color: 0xffa057,
    side: THREE.DoubleSide,
    roughness: 0.5,
    clearcoat: 0.5
  });

  const leftHinge = new THREE.Group();
  const rightHinge = new THREE.Group();
  bookGroup.add(leftHinge);
  bookGroup.add(rightHinge);

  const pageGeo = new THREE.PlaneGeometry(pageWidth, pageHeight);
  
  // Create cover and thick pages
  const leftPages = [];
  const rightPages = [];
  const numPages = 10; // "bunch of pages"

  for(let i=0; i<numPages; i++) {
    // Outer cover is pastel orange with logo, inner pages are lighter orange/cream
    const mat = (i === 0) ? pageMat : new THREE.MeshStandardMaterial({
      color: 0xffd1b3,
      side: THREE.DoubleSide,
      roughness: 0.9
    });
    
    // Left pages
    const lPage = new THREE.Mesh(pageGeo, mat);
    lPage.position.set(-pageWidth/2, 0, 0);
    const lHingePivot = new THREE.Group(); // Individual hinge for fanning
    lHingePivot.add(lPage);
    lHingePivot.position.z = -0.015 * i; // Stack thickness
    leftHinge.add(lHingePivot);
    leftPages.push(lHingePivot);

    // Right pages
    const rPage = new THREE.Mesh(pageGeo, mat);
    rPage.position.set(pageWidth/2, 0, 0);
    const rHingePivot = new THREE.Group(); // Individual hinge for fanning
    rHingePivot.add(rPage);
    rHingePivot.position.z = -0.015 * i; // Stack thickness
    rightHinge.add(rHingePivot);
    rightPages.push(rHingePivot);
  }

  // Initial book position (standing straight up)
  leftHinge.rotation.x = 0;
  rightHinge.rotation.x = 0;
  
  // Advanced Metallic Spine
  const spineGeo = new THREE.BoxGeometry(0.06, pageHeight, 0.15);
  const spineMat = new THREE.MeshStandardMaterial({
    color: 0x1e1e24,
    metalness: 0.9,
    roughness: 0.2
  });
  const spine = new THREE.Mesh(spineGeo, spineMat);
  spine.position.set(0, 0, -0.075);
  bookGroup.add(spine);

  // Glowing Neon Strip on the spine
  const neonGeo = new THREE.BoxGeometry(0.01, pageHeight * 0.8, 0.16);
  const neonMat = new THREE.MeshBasicMaterial({
    color: 0xffb480
  });
  const neonStrip = new THREE.Mesh(neonGeo, neonMat);
  neonStrip.position.set(0, 0, -0.075);
  bookGroup.add(neonStrip);
  
  // Angle the standing book slightly so we see it opening and closing
  bookGroup.rotation.x = 0.1; // Slight tilt towards camera
  bookGroup.rotation.y = 0; // Face straight ahead

  const light = new THREE.PointLight(0xffffff, 1.5);
  light.position.set(2, 4, 4);
  scene.add(light);
  
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambientLight);

  // Sparks (Magical knowledge particles)
  const sCount = 30;
  const sGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(sCount * 3);
  const sVel = [];
  for(let i=0; i<sCount; i++) {
    sPos[i*3] = (Math.random() - 0.5) * 0.5;
    sPos[i*3+1] = -0.2; // Start inside book
    sPos[i*3+2] = (Math.random() - 0.5) * 1.5;
    sVel.push({
      y: 0.01 + Math.random() * 0.02,
      x: (Math.random() - 0.5) * 0.01
    });
  }
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const sMat = new THREE.PointsMaterial({ color: 0xffd1b3, size: 0.03, transparent: true, opacity: 0 });
  const sparks = new THREE.Points(sGeo, sMat);
  group.add(sparks);
  
  // Interactive Mouse Tracking
  let mouseX = 0;
  let mouseY = 0;
  container.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  });
  container.addEventListener('mouseleave', () => {
    mouseX = 0;
    mouseY = 0;
  });

  function resize() {
    w = container.clientWidth;
    h = container.clientHeight || 200;
    if(h===0) h = 200;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);
  setTimeout(resize, 100);

  let t = 0;
  let isVisible = false;
  new IntersectionObserver(e => { isVisible = e[0].isIntersecting; }).observe(container);

  function animate() {
    if (!isVisible) { requestAnimationFrame(animate); return; }
    t += 0.02;
    // Interactive tilt blending mouse position with gentle sway
    const targetRotY = Math.sin(t*0.5) * 0.2 + (mouseX * 0.5);
    const targetRotX = 0.1 + (-mouseY * 0.3);
    
    group.rotation.y += (targetRotY - group.rotation.y) * 0.1;
    group.rotation.x += (targetRotX - group.rotation.x) * 0.1;
    
    bookGroup.position.y = Math.sin(t) * 0.05; // gentle floating
    
    // Pulse the neon strip on the spine
    const pulse = 0.5 + Math.sin(t * 3) * 0.5; // 0 to 1
    neonMat.color.setHSL(0.06, 1.0, 0.4 + pulse * 0.4); 
    
    // Animate the book cover opening and closing
    const flap = Math.sin(t * 1.0); 
    // Make the book stay open longer by clamping the sine wave
    const openFactor = Math.max(0, Math.min(1, (flap + 0.5) * 1.5)); 
    const coverAngle = 0.2 + (1 - openFactor) * 1.3; // 0.2 (wide open) to 1.5 (closed)
    
    // Animate pages
    for(let i=0; i<numPages; i++) {
      if(i === 0) {
        // Covers just open and close
        leftPages[i].rotation.y = coverAngle;
        rightPages[i].rotation.y = -coverAngle;
      } else {
        // Inner pages continuously flip while the book is open
        // We use a continuous time value offset by the page index
        const flipTime = (t * 3) + (i * 0.5); 
        // A sine wave mapped from right side (-coverAngle) to left side (coverAngle)
        let pageRot = Math.sin(flipTime); 
        
        // When the book is closed, force the pages inside the covers
        if(openFactor < 0.2) {
           leftPages[i].rotation.y = coverAngle - (i * 0.02);
           rightPages[i].rotation.y = -(coverAngle - (i * 0.02));
        } else {
           // Smoothly transition between sides
           let flipAngle = pageRot * (Math.PI / 2 - 0.2); 
           // Clamp to within the covers
           flipAngle = Math.max(-coverAngle + 0.1, Math.min(coverAngle - 0.1, flipAngle));
           
           // We assign half the flipping pages to the left hinge and half to the right hinge for visual effect
           if(i % 2 === 0) {
             leftPages[i].rotation.y = flipAngle;
             // Ensure it doesn't clip through the cover
             leftPages[i].rotation.y = Math.max(0, flipAngle);
           } else {
             rightPages[i].rotation.y = flipAngle;
             rightPages[i].rotation.y = Math.min(0, flipAngle);
           }
        }
      }
    }
    
    // Spark Particles animation
    const positions = sparks.geometry.attributes.position.array;
    for(let i=0; i<sCount; i++) {
      let py = positions[i*3+1];
      let px = positions[i*3];
      py += sVel[i].y * openFactor; // Sparks only fly when book is open
      px += sVel[i].x * openFactor;
      
      if(py > 2) {
        py = -0.2; // reset to book surface
        px = (Math.random() - 0.5) * 0.5;
      }
      positions[i*3+1] = py;
      positions[i*3] = px;
    }
    sparks.geometry.attributes.position.needsUpdate = true;
    sparks.material.opacity = openFactor * 0.8; // Fade out when closed
    
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
})();

/* ---------- Samvaad AI (Project 05) 3D Stage ---------- */
(() => {
  const container = document.getElementById('samvaad-stage');
  if(!container) return;

  const scene = new THREE.Scene();
  
  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / (container.clientHeight || 200), 0.1, 100);
  camera.position.z = 4.5;
  camera.position.y = 0.5;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  let w = container.clientWidth;
  let h = container.clientHeight || 200;
  renderer.setSize(w, h);
  renderer.setPixelRatio(window.devicePixelRatio);
  container.appendChild(renderer.domElement);

  const group = new THREE.Group();
  scene.add(group);

  // Holographic Document Base
  const docWidth = 1.2;
  const docHeight = 1.6;
  const docGeo = new THREE.BoxGeometry(docWidth, docHeight, 0.05);
  const docMat = new THREE.MeshPhysicalMaterial({
    color: 0x05060A,
    emissive: 0x1e1b4b, // Deep purple emissive
    metalness: 0.9,
    roughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    transparent: true,
    opacity: 0.8
  });
  const docMesh = new THREE.Mesh(docGeo, docMat);
  group.add(docMesh);

  // Document Borders (Glowing)
  const borderGeo = new THREE.EdgesGeometry(docGeo);
  const borderMat = new THREE.LineBasicMaterial({ color: 0x8b5cf6, linewidth: 2 }); // Purple glow
  const borderLine = new THREE.LineSegments(borderGeo, borderMat);
  docMesh.add(borderLine);

  // Text Lines (Abstract representation on the document)
  for(let i = 0; i < 4; i++) {
    const lineGeo = new THREE.PlaneGeometry(0.8, 0.05);
    const lineMat = new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.5 });
    const textLine = new THREE.Mesh(lineGeo, lineMat);
    textLine.position.set(0, 0.4 - (i * 0.2), 0.03);
    docMesh.add(textLine);
  }

  // Laser Scanner
  const scanGroup = new THREE.Group();
  group.add(scanGroup);

  const laserGeo = new THREE.BoxGeometry(docWidth * 1.2, 0.02, 0.2);
  const laserMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee }); // Cyan laser
  const laserMesh = new THREE.Mesh(laserGeo, laserMat);
  scanGroup.add(laserMesh);
  
  // Laser Glow Plane
  const glowGeo = new THREE.PlaneGeometry(docWidth * 1.2, 0.4);
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });
  const glowMesh = new THREE.Mesh(glowGeo, glowMat);
  glowMesh.position.y = 0.2; // Trails behind laser
  scanGroup.add(glowMesh);

  // Verification Checkmark (3D)
  const checkGroup = new THREE.Group();
  group.add(checkGroup);

  const checkMat = new THREE.MeshBasicMaterial({ color: 0x10b981 }); // Emerald Green
  
  // Checkmark short leg
  const shortLegGeo = new THREE.BoxGeometry(0.1, 0.3, 0.1);
  const shortLeg = new THREE.Mesh(shortLegGeo, checkMat);
  shortLeg.position.set(-0.2, -0.1, 0);
  shortLeg.rotation.z = -Math.PI / 4;
  checkGroup.add(shortLeg);
  
  // Checkmark long leg
  const longLegGeo = new THREE.BoxGeometry(0.1, 0.6, 0.1);
  const longLeg = new THREE.Mesh(longLegGeo, checkMat);
  longLeg.position.set(0.05, 0.1, 0);
  longLeg.rotation.z = Math.PI / 4;
  checkGroup.add(longLeg);
  
  checkGroup.position.set(0, 0, 0.5); // Float in front of document
  checkGroup.scale.set(0, 0, 0); // Start hidden

  // Lighting
  const light = new THREE.PointLight(0xffffff, 1.5);
  light.position.set(2, 4, 4);
  scene.add(light);
  
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambientLight);

  // Interactive Mouse Tracking
  let mouseX = 0;
  let mouseY = 0;
  container.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  });
  container.addEventListener('mouseleave', () => {
    mouseX = 0;
    mouseY = 0;
  });

  function resize() {
    w = container.clientWidth;
    h = container.clientHeight || 200;
    if(h===0) h = 200;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);
  setTimeout(resize, 100);

  let t = 0;
  let isVisible = false;
  new IntersectionObserver(e => { isVisible = e[0].isIntersecting; }).observe(container);

  function animate() {
    if (!isVisible) { requestAnimationFrame(animate); return; }
    t += 0.02;
    
    // Interactive tilt blending mouse position with gentle sway
    const targetRotY = Math.sin(t*0.5) * 0.2 + (mouseX * 0.5);
    const targetRotX = (-mouseY * 0.3);
    
    group.rotation.y += (targetRotY - group.rotation.y) * 0.1;
    group.rotation.x += (targetRotX - group.rotation.x) * 0.1;
    
    docMesh.position.y = Math.sin(t) * 0.05; // gentle floating
    
    // Animate Scanner
    // The scanner sweeps from top to bottom
    const scanPhase = (t * 1.5) % (Math.PI * 2);
    const scanPos = Math.cos(scanPhase); // 1 (top) to -1 (bottom)
    
    scanGroup.position.y = scanPos * (docHeight / 2) + docMesh.position.y;
    scanGroup.position.z = 0.1;
    
    // Animate Checkmark
    // Checkmark appears when scanner finishes a pass (when scanPos is near -1)
    if(scanPos < -0.8 && Math.sin(scanPhase) > 0) {
      // Scale up checkmark
      checkGroup.scale.x += (1.5 - checkGroup.scale.x) * 0.2;
      checkGroup.scale.y += (1.5 - checkGroup.scale.y) * 0.2;
      checkGroup.scale.z += (1.5 - checkGroup.scale.z) * 0.2;
      
      // Pulse color
      const checkPulse = 0.5 + Math.sin(t * 10) * 0.5;
      checkMat.color.setHSL(0.4, 1.0, 0.4 + checkPulse * 0.4);
    } else {
      // Shrink checkmark away quickly
      checkGroup.scale.x += (0 - checkGroup.scale.x) * 0.1;
      checkGroup.scale.y += (0 - checkGroup.scale.y) * 0.1;
      checkGroup.scale.z += (0 - checkGroup.scale.z) * 0.1;
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
})();

/* ---------- MediReach AI (Project 03) 3D Stage ---------- */
(() => {
  const container = document.getElementById('medireach-stage');
  if(!container) return;

  const scene = new THREE.Scene();
  
  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / (container.clientHeight || 200), 0.1, 100);
  camera.position.z = 5;
  camera.position.y = 0;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  let w = container.clientWidth;
  let h = container.clientHeight || 200;
  renderer.setSize(w, h);
  renderer.setPixelRatio(window.devicePixelRatio);
  container.appendChild(renderer.domElement);

  const group = new THREE.Group();
  scene.add(group);

  // 3D ECG Heartbeat Curve
  const points = [
    new THREE.Vector3(-2.5, 0, 0),
    new THREE.Vector3(-1.5, 0, 0), // Flat
    new THREE.Vector3(-1.2, 0.2, 0), // P wave peak
    new THREE.Vector3(-0.9, 0, 0),
    new THREE.Vector3(-0.6, 0, 0), // Flat
    new THREE.Vector3(-0.4, -0.3, 0), // Q wave dip
    new THREE.Vector3(0, 1.5, 0), // R wave spike (massive)
    new THREE.Vector3(0.4, -0.8, 0), // S wave dip
    new THREE.Vector3(0.6, 0, 0), // Flat
    new THREE.Vector3(0.9, 0, 0),
    new THREE.Vector3(1.3, 0.3, 0), // T wave peak
    new THREE.Vector3(1.7, 0, 0),
    new THREE.Vector3(2.5, 0, 0)
  ];
  
  const curve = new THREE.CatmullRomCurve3(points);
  const tubeGeo = new THREE.TubeGeometry(curve, 100, 0.08, 16, false);
  
  // Highly reflective shiny metallic material
  const tubeMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f766e,
    emissive: 0x0f766e,
    emissiveIntensity: 0.2,
    metalness: 0.9,
    roughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1
  });
  const heartbeatMesh = new THREE.Mesh(tubeGeo, tubeMat);
  group.add(heartbeatMesh);

  // Traveling Light (Scanner/Pulse)
  const pulseLight = new THREE.PointLight(0x22d3ee, 4, 3);
  scene.add(pulseLight);
  
  // A glowing orb attached to the light to visualize the pulse
  const orbGeo = new THREE.SphereGeometry(0.12, 16, 16);
  const orbMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const pulseOrb = new THREE.Mesh(orbGeo, orbMat);
  scene.add(pulseOrb);

  // Floating Medical Particles
  const pCount = 40;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  const pVel = [];
  for(let i=0; i<pCount; i++) {
    pPos[i*3] = (Math.random() - 0.5) * 6;
    pPos[i*3+1] = (Math.random() - 0.5) * 3;
    pPos[i*3+2] = (Math.random() - 0.5) * 2 - 1;
    pVel.push({
      y: (Math.random() - 0.5) * 0.01,
      x: (Math.random() - 0.5) * 0.01
    });
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  
  // Draw a medical cross for the particles
  const canvas = document.createElement('canvas');
  canvas.width = 64; canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(24, 8, 16, 48); // vertical
  ctx.fillRect(8, 24, 48, 16); // horizontal
  const crossTex = new THREE.CanvasTexture(canvas);
  
  const pMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.15,
    map: crossTex,
    transparent: true,
    opacity: 0.4,
    alphaTest: 0.1
  });
  const particles = new THREE.Points(pGeo, pMat);
  group.add(particles);

  // Ambient and Directional Lighting to show off the metalness
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
  dirLight.position.set(2, 5, 3);
  scene.add(dirLight);

  // Interactive Mouse Tracking
  let mouseX = 0;
  let mouseY = 0;
  container.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  });
  container.addEventListener('mouseleave', () => {
    mouseX = 0;
    mouseY = 0;
  });

  function resize() {
    w = container.clientWidth;
    h = container.clientHeight || 200;
    if(h===0) h = 200;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);
  setTimeout(resize, 100);

  let t = 0;
  let isVisible = false;
  new IntersectionObserver(e => { isVisible = e[0].isIntersecting; }).observe(container);

  function animate() {
    if (!isVisible) { requestAnimationFrame(animate); return; }
    t += 0.015;
    
    // Interactive tilt
    const targetRotY = (mouseX * 0.3);
    const targetRotX = (-mouseY * 0.3);
    
    group.rotation.y += (targetRotY - group.rotation.y) * 0.1;
    group.rotation.x += (targetRotX - group.rotation.x) * 0.1;
    
    // Animate Traveling Pulse Light
    // t varies and we use modulo to loop from 0 to 1
    const pathT = (t * 0.5) % 1.0;
    const pulsePos = curve.getPointAt(pathT);
    
    // Transform point based on group rotation so the light follows the physical mesh
    const worldPos = pulsePos.clone().applyMatrix4(group.matrixWorld);
    pulseLight.position.copy(worldPos);
    pulseOrb.position.copy(worldPos);
    
    // Pulse the emissive brightness when the light hits the massive R wave spike
    if(pathT > 0.4 && pathT < 0.6) {
      tubeMat.emissiveIntensity = 0.8;
      pulseOrb.scale.set(1.5, 1.5, 1.5);
    } else {
      tubeMat.emissiveIntensity = 0.2;
      pulseOrb.scale.set(1, 1, 1);
    }

    // Animate Particles
    const posAttr = particles.geometry.attributes.position.array;
    for(let i=0; i<pCount; i++) {
      posAttr[i*3] += pVel[i].x;
      posAttr[i*3+1] += pVel[i].y;
      
      // Wrap around
      if(posAttr[i*3] > 3) posAttr[i*3] = -3;
      if(posAttr[i*3] < -3) posAttr[i*3] = 3;
      if(posAttr[i*3+1] > 2) posAttr[i*3+1] = -2;
      if(posAttr[i*3+1] < -2) posAttr[i*3+1] = 2;
    }
    particles.geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
})();

/* ==============================================================
   PHASE 3: MICRO-INTERACTIONS & ADVANCED UX
============================================================== */

(function() {
  document.addEventListener('DOMContentLoaded', () => {

    /* --- 1. Cyber Command Palette (Ctrl + K) --- */
    const palette = document.getElementById('cmd-palette');
    const input = document.getElementById('cmd-input');
    const results = document.getElementById('cmd-results');
    
    function triggerDownload(filename) {
      fetch(filename)
        .then(res => {
          if (!res.ok) throw new Error('File not found: ' + filename);
          return res.blob();
        })
        .then(blob => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            URL.revokeObjectURL(url);
            document.body.removeChild(a);
          }, 200);
        })
        .catch(err => {
          console.error('Download failed:', err);
          alert('Could not download ' + filename + '. Please check the file exists on the server.');
        });
    }

    const commands = [
      { name: "Navigate: Projects",      action: () => document.getElementById('projects').scrollIntoView({behavior: 'smooth'}) },
      { name: "Navigate: About",         action: () => document.getElementById('about').scrollIntoView({behavior: 'smooth'}) },
      { name: "Navigate: Skills",        action: () => document.getElementById('skills').scrollIntoView({behavior: 'smooth'}) },
      { name: "Navigate: Contact",       action: () => document.getElementById('contact').scrollIntoView({behavior: 'smooth'}) },
      { name: "Navigate: Hero",          action: () => window.scrollTo({top: 0, behavior: 'smooth'}) },
      { name: "⬇ Download Résumé",       action: () => triggerDownload('Sai_Chintamani_Resume.docx') },
      { name: "⬇ Download CV",           action: () => triggerDownload('Sai_Chintamani_CV.docx') },
      { name: "Action: Contact Sai",     action: () => window.open('mailto:saichintamani5@gmail.com') },
      { name: "View: GitHub",            action: () => window.open('https://github.com/saichintamani', '_blank') },
      { name: "View: LinkedIn",          action: () => window.open('https://www.linkedin.com/in/sai-chintamani', '_blank') },
      { name: "View: Kaggle",            action: () => window.open('https://www.kaggle.com/saichintamaniai', '_blank') },
      { name: "System: Trigger Sai-Bot", action: () => document.getElementById('saibot-trigger').click() }
    ];

    let paletteOpen = false;

    function renderCommands(query = "") {
      results.innerHTML = "";
      const filtered = commands.filter(c => c.name.toLowerCase().includes(query.toLowerCase()));
      
      if (filtered.length === 0) {
        results.innerHTML = `<div style="padding: 12px 16px; color: #64748b;">No commands found.</div>`;
        return;
      }

      filtered.forEach((cmd, idx) => {
        const div = document.createElement('div');
        div.className = "cmd-item";
        div.innerHTML = `<span>> ${cmd.name}</span><span style="font-size: 0.75rem; color: #64748b;">↵</span>`;
        
        div.addEventListener('click', () => {
          cmd.action();
          closePalette();
        });
        results.appendChild(div);
      });
    }

    function openPalette() {
      paletteOpen = true;
      palette.style.display = "flex";
      setTimeout(() => input.focus(), 50);
      renderCommands();
    }

    function closePalette() {
      paletteOpen = false;
      palette.style.display = "none";
      input.value = "";
    }

    document.addEventListener('keydown', (e) => {
      // Ctrl+K or Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        paletteOpen ? closePalette() : openPalette();
      }
      if (e.key === 'Escape' && paletteOpen) {
        closePalette();
      }
    });

    input?.addEventListener('input', (e) => {
      if (e.target.value.toLowerCase() === "sudo su") {
        closePalette();
        activateTerminalSandbox();
      } else {
        renderCommands(e.target.value);
      }
    });
    palette?.addEventListener('click', (e) => {
      if (e.target === palette) closePalette();
    });


    /* --- 2. Magnetic Distortion Cursor --- */
    const cursor = document.createElement('div');
    cursor.style.cssText = `
      position: fixed; top: 0; left: 0; width: 12px; height: 12px; 
      background: #22d3ee; border-radius: 50%; pointer-events: none; 
      z-index: 100000; mix-blend-mode: difference;
      transform: translate(-50%, -50%); transition: width 0.2s, height 0.2s, background 0.2s;
    `;
    document.body.appendChild(cursor);

    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function renderCursor() {
      // Smooth lerp
      cursorX += (mouseX - cursorX) * 0.2;
      cursorY += (mouseY - cursorY) * 0.2;
      cursor.style.transform = `translate(${cursorX - 6}px, ${cursorY - 6}px)`;
      requestAnimationFrame(renderCursor);
    }
    renderCursor();

    // Magnetics on interactive elements
    const interactives = document.querySelectorAll('a, button, .cmd-item');
    interactives.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.style.width = '40px';
        cursor.style.height = '40px';
        cursor.style.background = 'rgba(34, 211, 238, 0.5)';
      });
      el.addEventListener('mouseleave', () => {
        cursor.style.width = '12px';
        cursor.style.height = '12px';
        cursor.style.background = '#22d3ee';
      });
    });


  });
})();

/* ==============================================================
   PHASE 4: NEURAL BACKGROUND & SCROLL ANIMATIONS
============================================================== */

(function() {
  document.addEventListener('DOMContentLoaded', () => {

    /* --- 1. WebGL Neural Network Background --- */
    const canvas = document.getElementById('neural-bg');
    if (canvas && typeof THREE !== 'undefined') {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      camera.position.z = 30;

      // Particles
      const pCount = window.innerWidth > 768 ? 150 : 60;
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(pCount * 3);
      const velocities = [];

      for(let i=0; i<pCount; i++) {
        pos[i*3] = (Math.random() - 0.5) * 100;
        pos[i*3+1] = (Math.random() - 0.5) * 100;
        pos[i*3+2] = (Math.random() - 0.5) * 50;
        velocities.push({
          x: (Math.random() - 0.5) * 0.05,
          y: (Math.random() - 0.5) * 0.05
        });
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      
      const mat = new THREE.PointsMaterial({ color: 0x8b5cf6, size: 0.2, transparent: true, opacity: 0.6 });
      const particles = new THREE.Points(geo, mat);
      scene.add(particles);

      // Lines
      const lineMat = new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.15 });
      const lineGeo = new THREE.BufferGeometry();
      const lines = new THREE.LineSegments(lineGeo, lineMat);
      scene.add(lines);

      let mouseX = 0, mouseY = 0;
      document.addEventListener('mousemove', e => {
        mouseX = (e.clientX - window.innerWidth/2) * 0.02;
        mouseY = (e.clientY - window.innerHeight/2) * 0.02;
      });

      window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      function animateBG() {
        // Move particles
        const positions = particles.geometry.attributes.position.array;
        
        for(let i=0; i<pCount; i++) {
          positions[i*3] += velocities[i].x;
          positions[i*3+1] += velocities[i].y;
          
          if(positions[i*3] > 50 || positions[i*3] < -50) velocities[i].x *= -1;
          if(positions[i*3+1] > 50 || positions[i*3+1] < -50) velocities[i].y *= -1;
        }
        particles.geometry.attributes.position.needsUpdate = true;

        // Draw connecting lines
        const linePos = [];
        for(let i=0; i<pCount; i++) {
          for(let j=i+1; j<pCount; j++) {
            const dx = positions[i*3] - positions[j*3];
            const dy = positions[i*3+1] - positions[j*3+1];
            const dist = dx*dx + dy*dy;
            if(dist < 100) { // Connect if close
              linePos.push(
                positions[i*3], positions[i*3+1], positions[i*3+2],
                positions[j*3], positions[j*3+1], positions[j*3+2]
              );
            }
          }
        }
        lines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3));

        // Parallax
        camera.position.x += (mouseX - camera.position.x) * 0.05;
        camera.position.y += (-mouseY - camera.position.y) * 0.05;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
        requestAnimationFrame(animateBG);
      }
      animateBG();
    }

    /* --- 2. Cinematic Scroll Reveal Animations --- */
    const revealElements = document.querySelectorAll('.proj-card, .spotlight-card, .stat-row, .cap-tile');
    
    // Add base CSS dynamically for elements to hide them initially
    revealElements.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(40px)';
      el.style.transition = 'opacity 0.8s cubic-bezier(0.165, 0.84, 0.44, 1), transform 0.8s cubic-bezier(0.165, 0.84, 0.44, 1)';
    });

    const scrollObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          // Stagger effect if multiple elements appear at once
          setTimeout(() => {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
          }, (idx % 3) * 150); 
          scrollObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

    revealElements.forEach(el => scrollObserver.observe(el));

  });
})();

/* ==============================================================
   PHASE 5: TERMINAL SANDBOX & AGENTIC SWARM
============================================================== */

// 1. Terminal Sandbox Logic
let cliActive = false;
window.activateTerminalSandbox = function() {
  const sandbox = document.getElementById('cli-sandbox');
  if (!sandbox) return;
  cliActive = true;
  sandbox.style.display = 'block';
  
  const output = document.getElementById('cli-output');
  const input = document.getElementById('cli-input');
  
  output.innerHTML = `[ SYSTEM BOOT ] ... SUCCESS\n[ AUTH ] ... ROOT GRANTED\nWelcome to Sai OS v1.0.0. Type 'help' for commands.\n\n`;
  input.focus();

  const fileSystem = {
    'resume.txt': 'Sai Chintamani - AI Engineering Student\nCGPA: 8.72/10\nSkills: Next.js, Node.js, Python, GCP\nEmail: saichintamani5@gmail.com',
    'projects': '1. Lumina (ISRO)\n2. MediReach (Kaggle)\n3. AI Roadmap MCP\n4. Samvaad AI',
    'secret.log': 'ERROR 0x4F: You shouldn\'t be reading this...'
  };

  input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      const val = input.value.trim();
      input.value = '';
      output.innerHTML += `sai@nagpur:~$ ${val}\n`;
      
      const args = val.split(' ');
      const cmd = args[0].toLowerCase();
      
      if (cmd === 'help') {
        output.innerHTML += `Available commands:\nls       - list directory contents\ncat      - read file\nwhoami   - print user\nclear    - clear screen\nexit     - return to GUI\n\n`;
      } else if (cmd === 'ls') {
        output.innerHTML += Object.keys(fileSystem).join('  ') + '\n\n';
      } else if (cmd === 'cat') {
        const file = args[1];
        if (fileSystem[file]) output.innerHTML += fileSystem[file] + '\n\n';
        else if (file) output.innerHTML += `cat: ${file}: No such file or directory\n\n`;
        else output.innerHTML += `cat: missing operand\n\n`;
      } else if (cmd === 'whoami') {
        output.innerHTML += `root\n\n`;
      } else if (cmd === 'clear') {
        output.innerHTML = '';
      } else if (cmd === 'exit') {
        sandbox.style.display = 'none';
        cliActive = false;
      } else if (cmd !== '') {
        output.innerHTML += `${cmd}: command not found\n\n`;
      }
      
      sandbox.scrollTop = sandbox.scrollHeight;
    }
  });
};

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && cliActive) {
    document.getElementById('cli-sandbox').style.display = 'none';
    cliActive = false;
  }
});

// 2. Agentic Swarm Simulation (Boids)
(function() {
  const canvas = document.getElementById('swarm-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  let w = canvas.width = canvas.parentElement.clientWidth;
  let h = canvas.height = canvas.parentElement.clientHeight;
  
  window.addEventListener('resize', () => {
    w = canvas.width = canvas.parentElement.clientWidth;
    h = canvas.height = canvas.parentElement.clientHeight;
  });

  const boids = [];
  const numBoids = 45;

  for(let i=0; i<numBoids; i++) {
    boids.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 1.5,
      vy: (Math.random() - 0.5) * 1.5,
    });
  }

  function renderSwarm() {
    ctx.clearRect(0, 0, w, h);
    
    // Draw Boids
    ctx.fillStyle = '#22d3ee';
    for (let i=0; i<numBoids; i++) {
      const b = boids[i];
      
      b.x += b.vx;
      b.y += b.vy;
      
      // Bounce off walls smoothly
      if (b.x < 0 || b.x > w) b.vx *= -1;
      if (b.y < 0 || b.y > h) b.vy *= -1;
      
      ctx.beginPath();
      ctx.arc(b.x, b.y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Draw Connections (Swarm logic)
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.2)';
    ctx.lineWidth = 1;
    for(let i=0; i<numBoids; i++) {
      for(let j=i+1; j<numBoids; j++) {
        const dx = boids[i].x - boids[j].x;
        const dy = boids[i].y - boids[j].y;
        if (dx*dx + dy*dy < 6000) {
          ctx.beginPath();
          ctx.moveTo(boids[i].x, boids[i].y);
          ctx.lineTo(boids[j].x, boids[j].y);
          ctx.stroke();
          
          // Flock clustering
          boids[i].vx -= dx * 0.00005;
          boids[i].vy -= dy * 0.00005;
          boids[j].vx += dx * 0.00005;
          boids[j].vy += dy * 0.00005;
        }
      }
    }
    
    requestAnimationFrame(renderSwarm);
  }
  renderSwarm();
})();

/* ---------- Interactive 3D Portrait Logic ---------- */
(function(){
  const mount = document.getElementById('hero-portrait');
  if(!mount) return;
  const scene = mount.querySelector('.portrait-3d-scene');
  const lighting = mount.querySelector('.portrait-lighting');
  const swarmCanvas = document.getElementById('portrait-swarm');
  if(!scene) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  let targetX = 0, targetY = 0;
  let currentX = 0, currentY = 0;
  let isHovering = false;
  let localMouseX = 240, localMouseY = 240;

  mount.addEventListener('mousemove', (e) => {
    isHovering = true;
    scene.style.animation = 'none';
    const rect = mount.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    localMouseX = x;
    localMouseY = y;
    
    const xNorm = (x / rect.width) * 2 - 1;
    const yNorm = (y / rect.height) * 2 - 1;
    
    targetX = yNorm * -12;
    targetY = xNorm * 12;

    if(lighting) {
      const lx = (x / rect.width) * 100;
      const ly = (y / rect.height) * 100;
      lighting.style.setProperty('--lx', lx + '%');
      lighting.style.setProperty('--ly', ly + '%');
    }
  });

  mount.addEventListener('mouseleave', () => {
    isHovering = false;
    targetX = 0;
    targetY = 0;
    if(lighting) {
      lighting.style.setProperty('--lx', '50%');
      lighting.style.setProperty('--ly', '50%');
    }
  });

  mount.addEventListener('click', () => {
    mount.classList.add('is-glitching');
    setTimeout(() => mount.classList.remove('is-glitching'), 250);

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext && !reduced) {
      try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      } catch(e) {}
    }

    const body = document.getElementById('termBody');
    if(!body) return;
    const row = document.createElement('div');
    row.className = 'term-line';
    row.style.marginTop = '10px';
    row.innerHTML = `<span class="prompt">$ </span><span class="cmd"></span>`;
    body.appendChild(row);
    
    const cmdSpan = row.querySelector('.cmd');
    let text = "fetch --target=avatar";
    let i = 0;
    function step() {
      cmdSpan.textContent = text.slice(0, i);
      i++;
      if(i <= text.length) { setTimeout(step, 40); }
      else {
        const outRow = document.createElement('div');
        outRow.className = 'term-line term-out';
        body.appendChild(outRow);
        let outText = "Biometric scan complete. Access granted.";
        let j = 0;
        function stepOut() {
          outRow.textContent = outText.slice(0, j);
          j++;
          if(j <= outText.length) setTimeout(stepOut, 15);
        }
        setTimeout(stepOut, 200);
      }
    }
    step();
  });

  function lerp(start, end, factor) {
    return start + (end - start) * factor;
  }

  function update() {
    currentX = lerp(currentX, targetX, 0.08);
    currentY = lerp(currentY, targetY, 0.08);
    
    if (isHovering || Math.abs(currentX) > 0.01 || Math.abs(currentY) > 0.01) {
      scene.style.transform = `translateY(0) rotateX(${currentX}deg) rotateY(${currentY}deg)`;
    } else if (!isHovering && scene.style.animation === 'none') {
      scene.style.animation = '';
      scene.style.transform = '';
    }
    
    requestAnimationFrame(update);
  }
  update();

  if(swarmCanvas && !reduced) {
    const ctx = swarmCanvas.getContext('2d');
    let w = 480, h = 480;
    swarmCanvas.width = w;
    swarmCanvas.height = h;
    const particles = Array.from({length: 80}, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random()-0.5)*2, vy: (Math.random()-0.5)*2,
      size: Math.random()*1.5 + 0.5
    }));

    function renderSwarm() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.5)';
      particles.forEach(p => {
        if(isHovering) {
          p.vx += (localMouseX - p.x) * 0.0035;
          p.vy += (localMouseY - p.y) * 0.0035;
        } else {
          // Continuous beautiful drift
          p.vx += Math.sin(Date.now() * 0.001 + p.size) * 0.02;
          p.vy += Math.cos(Date.now() * 0.001 + p.size) * 0.02;
        }
        p.vx *= 0.95; p.vy *= 0.95;
        p.x += p.vx + (Math.random()-0.5)*0.5;
        p.y += p.vy + (Math.random()-0.5)*0.5;
        if(p.x < 0) p.x = w; if(p.x > w) p.x = 0;
        if(p.y < 0) p.y = h; if(p.y > h) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
        ctx.fill();
      });
      requestAnimationFrame(renderSwarm);
    }
    renderSwarm();
  }
})();

/* ---------- AEOS Revolving "A" Logo with Orbital Ring ---------- */
(function(){
  const mount = document.getElementById('aeos-3d');
  if(!mount || typeof THREE === 'undefined') return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let w = mount.clientWidth || 340, h = mount.clientHeight || 340;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, w/h, 0.1, 100);
  camera.position.set(0, 0.3, 7);
  const renderer = new THREE.WebGLRenderer({ alpha:true, antialias:true, powerPreference:'high-performance' });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ReinhardToneMapping;
  mount.appendChild(renderer.domElement);

  /* --- Build the "A" shape from primitives --- */
  const logoGroup = new THREE.Group();
  const aMat = new THREE.MeshPhysicalMaterial({
    color: 0x8b5cf6, metalness: 0.92, roughness: 0.15, clearcoat: 1.0,
    emissive: 0x6d28d9, emissiveIntensity: 0.35, transparent: true, opacity: 0.95
  });

  // Left leg of "A"
  const legGeo = new THREE.BoxGeometry(0.22, 2.8, 0.22);
  const leftLeg = new THREE.Mesh(legGeo, aMat);
  leftLeg.position.set(-0.7, 0, 0);
  leftLeg.rotation.z = 0.18;
  logoGroup.add(leftLeg);

  // Right leg of "A"
  const rightLeg = new THREE.Mesh(legGeo, aMat);
  rightLeg.position.set(0.7, 0, 0);
  rightLeg.rotation.z = -0.18;
  logoGroup.add(rightLeg);

  // Crossbar
  const barGeo = new THREE.BoxGeometry(1.0, 0.18, 0.22);
  const crossbar = new THREE.Mesh(barGeo, aMat);
  crossbar.position.set(0, -0.2, 0);
  logoGroup.add(crossbar);

  // Top apex / peak
  const peakGeo = new THREE.ConeGeometry(0.35, 0.5, 4);
  const peak = new THREE.Mesh(peakGeo, aMat);
  peak.position.set(0, 1.6, 0);
  peak.rotation.y = Math.PI / 4;
  logoGroup.add(peak);

  scene.add(logoGroup);

  /* --- Orbital ring (tilted torus) --- */
  const ringGeo = new THREE.TorusGeometry(2.2, 0.04, 16, 100);
  const ringMat = new THREE.MeshPhysicalMaterial({
    color: 0x22d3ee, metalness: 0.9, roughness: 0.1, clearcoat: 1.0,
    emissive: 0x22d3ee, emissiveIntensity: 0.6, transparent: true, opacity: 0.85
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2.8;
  ring.rotation.z = 0.3;
  scene.add(ring);

  /* --- Second subtle inner ring --- */
  const ring2Geo = new THREE.TorusGeometry(1.8, 0.02, 12, 80);
  const ring2Mat = new THREE.MeshBasicMaterial({
    color: 0x8b5cf6, transparent: true, opacity: 0.25
  });
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.rotation.x = Math.PI / 3.5;
  ring2.rotation.z = -0.5;
  scene.add(ring2);

  /* --- Orbiting glowing sphere on the main ring --- */
  const orbiterGeo = new THREE.SphereGeometry(0.1, 16, 16);
  const orbiterMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const orbiter = new THREE.Mesh(orbiterGeo, orbiterMat);
  scene.add(orbiter);

  // Orbiter glow halo
  const haloGeo = new THREE.SphereGeometry(0.22, 12, 12);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee, transparent: true, opacity: 0.15
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  scene.add(halo);

  /* --- "AEOS" text below logo (flat plane with canvas texture) --- */
  const textCanvas = document.createElement('canvas');
  textCanvas.width = 512; textCanvas.height = 128;
  const ctx = textCanvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 128);
  ctx.font = 'bold 64px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#22d3ee';
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 20;
  ctx.fillText('A E O S', 256, 72);
  ctx.shadowBlur = 0;
  ctx.font = '18px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(139,92,246,0.7)';
  ctx.fillText('AUTONOMOUS EXECUTION & ORCHESTRATION', 256, 110);
  const textTexture = new THREE.CanvasTexture(textCanvas);
  const textPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.8),
    new THREE.MeshBasicMaterial({ map: textTexture, transparent: true, side: THREE.DoubleSide })
  );
  textPlane.position.set(0, -2.2, 0);
  scene.add(textPlane);

  /* --- Lighting --- */
  const mainLight = new THREE.PointLight(0x22d3ee, 2.0);
  mainLight.position.set(3, 3, 5);
  scene.add(mainLight);

  const fillLight = new THREE.PointLight(0x8b5cf6, 1.2);
  fillLight.position.set(-4, 2, 3);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0xffffff, 0.6);
  rimLight.position.set(0, -3, 5);
  scene.add(rimLight);

  scene.add(new THREE.AmbientLight(0x8b5cf6, 0.2));

  /* --- Mouse tracking --- */
  let mx = 0, my = 0;
  mount.addEventListener('mousemove', e => {
    const rect = mount.getBoundingClientRect();
    mx = ((e.clientX - rect.left) / rect.width - 0.5);
    my = ((e.clientY - rect.top) / rect.height - 0.5);
  });
  mount.addEventListener('mouseleave', () => { mx = 0; my = 0; });

  /* --- Responsive resize --- */
  function resize(){
    if(!mount) return;
    w = mount.clientWidth || 340; h = mount.clientHeight || 340;
    camera.aspect = w/h; camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);
  if(window.ResizeObserver) new ResizeObserver(resize).observe(mount);

  /* --- Animation loop --- */
  let t = 0;
  function animate(){
    t += 0.008;

    // Slowly revolve the A
    logoGroup.rotation.y += reduced ? 0 : 0.004;
    logoGroup.rotation.x = Math.sin(t * 0.5) * 0.05;

    // Rotate the rings
    ring.rotation.y += reduced ? 0 : 0.006;
    ring2.rotation.y -= reduced ? 0 : 0.003;

    // Orbiter travels along the main ring path
    const orbAngle = t * 1.8;
    const orbR = 2.2;
    const orbX = Math.cos(orbAngle) * orbR;
    const orbZ = Math.sin(orbAngle) * orbR;
    // Apply the ring's tilt
    const tiltX = Math.PI / 2.8;
    const orbY = orbZ * Math.sin(tiltX);
    const orbZt = orbZ * Math.cos(tiltX);
    orbiter.position.set(orbX, orbY, orbZt);
    halo.position.copy(orbiter.position);
    halo.material.opacity = 0.1 + Math.sin(t * 4) * 0.08;

    // Pulsing emissive on the A
    aMat.emissiveIntensity = 0.3 + Math.sin(t * 2) * 0.15;

    // Pulsing ring glow
    ringMat.emissiveIntensity = 0.5 + Math.sin(t * 3) * 0.2;

    // Dynamic light pulsing
    mainLight.intensity = 2.0 + Math.sin(t * 2.5) * 0.6;
    fillLight.intensity = 1.2 + Math.cos(t * 1.8) * 0.4;

    // Mouse parallax
    camera.position.x += (mx * 3 - camera.position.x) * 0.04;
    camera.position.y += (0.3 - my * 2.5 - camera.position.y) * 0.04;
    camera.lookAt(0, -0.3, 0);

    renderer.render(scene, camera);
    if(!reduced) requestAnimationFrame(animate);
  }
  animate();
  if(reduced){ renderer.render(scene, camera); }
})();

/* ---------- AIDP Interactive 3D Symbol (Main Page) ---------- */
(function(){
  const mount = document.getElementById('aidp-3d');
  if(!mount || typeof THREE === 'undefined') return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let w = mount.clientWidth || 340, h = mount.clientHeight || 340;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, w/h, 0.1, 100);
  camera.position.set(0, 0, 8);
  const renderer = new THREE.WebGLRenderer({ alpha:true, antialias:true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  mount.appendChild(renderer.domElement);

  const group = new THREE.Group();
  scene.add(group);

  // Material representing the "Evidence Node"
  const nodeMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x38bdf8, 
    emissive: 0x38bdf8, 
    emissiveIntensity: 0.8,
    transparent: true,
    opacity: 0.9,
    metalness: 0.8,
    roughness: 0.2
  });

  // The verified node (center)
  const centerNode = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 32, 32),
    nodeMaterial
  );
  centerNode.position.set(-1.7, -1.3, 0.6);
  group.add(centerNode);

  // Chevron Paths Extrusion Settings
  const extrudeSettings = { depth: 0.4, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.05, bevelThickness: 0.05 };

  // Path Materials for layered effect
  const pathMaterial1 = new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.2, transparent: true, opacity: 0.45, metalness: 0.6, roughness: 0.1, clearcoat: 1.0, side: THREE.DoubleSide });
  const pathMaterial2 = new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.4, transparent: true, opacity: 0.75, metalness: 0.6, roughness: 0.1, clearcoat: 1.0, side: THREE.DoubleSide });
  const pathMaterial3 = new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.6, metalness: 0.7, roughness: 0.1, clearcoat: 1.0, side: THREE.DoubleSide });

  // Path 1 (Top / Back Layer)
  const shape1 = new THREE.Shape();
  shape1.moveTo(-2.4, 2.0); shape1.lineTo(-0.2, 2.0); shape1.lineTo(0.8, 1.0); shape1.lineTo(-1.4, 1.0); shape1.lineTo(-2.4, 2.0);
  const mesh1 = new THREE.Mesh(new THREE.ExtrudeGeometry(shape1, extrudeSettings), pathMaterial1);
  mesh1.position.z = -1.2;
  group.add(mesh1);

  // Path 2 (Middle Layer)
  const shape2 = new THREE.Shape();
  shape2.moveTo(-1.4, 0.6); shape2.lineTo(0.8, 0.6); shape2.lineTo(1.8, -0.4); shape2.lineTo(-0.4, -0.4); shape2.lineTo(-1.4, 0.6);
  const mesh2 = new THREE.Mesh(new THREE.ExtrudeGeometry(shape2, extrudeSettings), pathMaterial2);
  mesh2.position.z = -0.6;
  group.add(mesh2);

  // Path 3 (Bottom / Forward Layer)
  const shape3 = new THREE.Shape();
  shape3.moveTo(-0.4, -0.8); shape3.lineTo(1.8, -0.8); shape3.lineTo(2.4, -1.4); shape3.lineTo(1.8, -2.0); shape3.lineTo(0.8, -2.0); shape3.lineTo(-0.4, -0.8);
  const mesh3 = new THREE.Mesh(new THREE.ExtrudeGeometry(shape3, extrudeSettings), pathMaterial3);
  mesh3.position.z = 0;
  group.add(mesh3);

  // Glowing Interconnections
  const lineMaterial = new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xf8fafc, emissiveIntensity: 2.0, transparent: true, opacity: 0.8 });
  const createLine = (x1, y1, z1, x2, y2, z2) => {
    const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
    const length = Math.sqrt(dx*dx + dy*dy + dz*dz);
    const geom = new THREE.CylinderGeometry(0.04, 0.04, length, 8);
    geom.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geom, lineMaterial);
    mesh.position.set((x1+x2)/2, (y1+y2)/2, (z1+z2)/2);
    mesh.lookAt(x2, y2, z2);
    return mesh;
  };

  // Bind the paths together as per the SVG
  group.add(createLine(-1.3, -1.15, 0.5, -0.4, -0.8, 0.2));
  group.add(createLine(0.8, -0.4, 0.0, 0.65, -0.9, -0.4));
  group.add(createLine(-0.3, 0.7, -0.6, -0.2, 1.0, -1.0));

  // Center and scale the composition
  group.position.set(0, 0.2, 0); 
  group.scale.setScalar(1.2);

  // Lights
  const light = new THREE.PointLight(0xf59e0b, 2);
  light.position.set(3, 3, 4);
  scene.add(light);
  
  const light2 = new THREE.PointLight(0x38bdf8, 1);
  light2.position.set(-3, -3, 2);
  scene.add(light2);

  scene.add(new THREE.AmbientLight(0xf59e0b, 0.2));

  let mx = 0, my = 0;
  window.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth - 0.5);
    my = (e.clientY / window.innerHeight - 0.5);
  });

  function resize(){
    const nw = mount.clientWidth || window.innerWidth, nh = mount.clientHeight || window.innerHeight;
    camera.aspect = nw/nh; camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  }
  window.addEventListener('resize', resize);
  if(window.ResizeObserver) new ResizeObserver(resize).observe(mount);

  let t = 0;
  function animate(){
    t += 0.01;
    group.rotation.y += reduced ? 0 : 0.002;
    group.rotation.x += reduced ? 0 : 0.001;

    // Gentle floating
    group.position.y = Math.sin(t) * 0.2;

    // Dynamic parallax based on mouse
    camera.position.x += (mx * 2 - camera.position.x) * 0.05;
    camera.position.y += (-my * 2 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);

    // Pulsing core
    centerNode.scale.setScalar(1 + Math.sin(t*3)*0.05);

    renderer.render(scene, camera);
    if(!reduced) requestAnimationFrame(animate);
  }
  animate();
  if(reduced){ renderer.render(scene, camera); }
})();
