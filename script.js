    // ===== CURSOR =====
    const cursor = document.getElementById('cursor');
    const cursorDot = document.getElementById('cursor-dot');
    let mx = -100, my = -100;
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      cursor.style.left = (mx - 10) + 'px';
      cursor.style.top = (my - 10) + 'px';
      cursorDot.style.left = (mx - 2) + 'px';
      cursorDot.style.top = (my - 2) + 'px';
    });
    document.querySelectorAll('a, button, .planet-card').forEach(el => {
      el.addEventListener('mouseenter', () => { cursor.style.transform = 'scale(2)'; cursor.style.borderColor = '#ff006e'; });
      el.addEventListener('mouseleave', () => { cursor.style.transform = 'scale(1)'; cursor.style.borderColor = '#00ffff'; });
    });

    // ===== LOADER =====
    const loaderMessages = [
      'CALIBRATING DARK MATTER...',
      'GENERATING STAR SYSTEMS...',
      'SEEDING CIVILIZATIONS...',
      'IGNITING STELLAR CORES...',
      'UNIVERSE ONLINE'
    ];
    let progress = 0;
    const loaderBar = document.getElementById('loader-bar');
    const loaderText = document.getElementById('loader-text');
    const loadInterval = setInterval(() => {
      progress += Math.random() * 25;
      if (progress > 100) progress = 100;
      loaderBar.style.width = progress + '%';
      const msgIdx = Math.floor((progress / 100) * (loaderMessages.length - 1));
      loaderText.textContent = loaderMessages[msgIdx];
      if (progress >= 100) {
        clearInterval(loadInterval);
        setTimeout(() => {
          const loader = document.getElementById('loader');
          loader.style.opacity = '0';
          loader.style.pointerEvents = 'none';
          setTimeout(() => loader.remove(), 1000);
        }, 500);
      }
    }, 300);

    // ===== MAIN 3D UNIVERSE =====
    const canvas = document.getElementById('universe-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
    camera.position.z = 50;

    // Stars
    const starGeo = new THREE.BufferGeometry();
    const starCount = 8000;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 2000;
      positions[i+1] = (Math.random() - 0.5) * 2000;
      positions[i+2] = (Math.random() - 0.5) * 2000;
      const t = Math.random();
      if (t < 0.33) { colors[i]=0.5; colors[i+1]=0.7; colors[i+2]=1.0; }
      else if (t < 0.66) { colors[i]=1.0; colors[i+1]=0.9; colors[i+2]=0.8; }
      else { colors[i]=0.9; colors[i+1]=0.5; colors[i+2]=1.0; }
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const starMat = new THREE.PointsMaterial({ size: 0.8, vertexColors: true, transparent: true, opacity: 0.85 });
    scene.add(new THREE.Points(starGeo, starMat));

    // Nebula
    const nebulaGeo = new THREE.SphereGeometry(300, 8, 8);
    const nebulaMat = new THREE.MeshBasicMaterial({
      color: 0x0a0050, side: THREE.BackSide, transparent: true, opacity: 0.3
    });
    scene.add(new THREE.Mesh(nebulaGeo, nebulaMat));

    // Sun
    const sunGeo = new THREE.SphereGeometry(6, 32, 32);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
    const sun = new THREE.Mesh(sunGeo, sunMat);
    sun.position.set(-20, 5, -40);
    scene.add(sun);

    // Sun glow
    const glowGeo = new THREE.SphereGeometry(8, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xff6600, transparent: true, opacity: 0.2 });
    sun.add(new THREE.Mesh(glowGeo, glowMat));

    // Floating planets in bg
    const bgPlanets = [];
    const bgColors = [0x0a3dff, 0x8b00ff, 0xff4400, 0x00aa66, 0xff6600, 0x00ccff];
    for (let i = 0; i < 6; i++) {
      const size = 1.5 + Math.random() * 3;
      const geo = new THREE.SphereGeometry(size, 24, 24);
      const mat = new THREE.MeshPhongMaterial({ color: bgColors[i], emissive: bgColors[i], emissiveIntensity: 0.2 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set((Math.random()-0.5)*100, (Math.random()-0.5)*50, -20 - Math.random()*60);
      scene.add(mesh);
      bgPlanets.push({ mesh, speed: 0.001 + Math.random()*0.002, radius: 20+Math.random()*30, angle: Math.random()*Math.PI*2 });
    }

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x111144, 1);
    scene.add(ambientLight);
    const sunLight = new THREE.PointLight(0xffaa44, 3, 200);
    sunLight.position.copy(sun.position);
    scene.add(sunLight);

    // Mouse parallax
    let targetX = 0, targetY = 0;
    document.addEventListener('mousemove', e => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    let cameraX = 0, cameraY = 0;
    function animate() {
      requestAnimationFrame(animate);
      cameraX += (targetX * 5 - cameraX) * 0.05;
      cameraY += (-targetY * 3 - cameraY) * 0.05;
      camera.position.x = cameraX;
      camera.position.y = cameraY;
      camera.lookAt(0, 0, 0);

      bgPlanets.forEach(p => {
        p.angle += p.speed;
        p.mesh.rotation.y += 0.003;
      });

      scene.rotation.y += 0.0002;
      sun.rotation.y += 0.005;
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // ===== MINI 3D SOLAR SYSTEM =====
    const miniCanvas = document.getElementById('mini-canvas');
    const miniRenderer = new THREE.WebGLRenderer({ canvas: miniCanvas, antialias: true, alpha: true });
    const miniScene = new THREE.Scene();
    const miniCamera = new THREE.PerspectiveCamera(60, 1, 0.1, 500);
    miniCamera.position.set(0, 25, 30);
    miniCamera.lookAt(0,0,0);

    const miniSunGeo = new THREE.SphereGeometry(3, 32, 32);
    const miniSunMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
    const miniSun = new THREE.Mesh(miniSunGeo, miniSunMat);
    miniScene.add(miniSun);
    miniScene.add(new THREE.AmbientLight(0x222255, 2));
    const miniSunLight = new THREE.PointLight(0xffaa44, 5, 100);
    miniScene.add(miniSunLight);

    // Mini stars
    const miniStarGeo = new THREE.BufferGeometry();
    const msp = new Float32Array(2000 * 3);
    for (let i = 0; i < 2000*3; i++) msp[i] = (Math.random()-0.5)*500;
    miniStarGeo.setAttribute('position', new THREE.BufferAttribute(msp, 3));
    miniScene.add(new THREE.Points(miniStarGeo, new THREE.PointsMaterial({ size: 0.5, color: 0xaaaaff })));

    const orbitPlanets = [
      { color: 0x8b6914, radius: 1.2, orbit: 7, speed: 0.02 },
      { color: 0x0a3dff, radius: 1.5, orbit: 11, speed: 0.015 },
      { color: 0xff3300, radius: 1.0, orbit: 15, speed: 0.01 },
      { color: 0x8b4513, radius: 2.5, orbit: 21, speed: 0.006 },
    ];
    const miniPlanetMeshes = orbitPlanets.map(p => {
      const geo = new THREE.SphereGeometry(p.radius, 20, 20);
      const mat = new THREE.MeshPhongMaterial({ color: p.color, shininess: 60 });
      const mesh = new THREE.Mesh(geo, mat);
      miniScene.add(mesh);
      // Orbit ring
      const ringGeo = new THREE.RingGeometry(p.orbit - 0.05, p.orbit + 0.05, 64);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x334466, side: THREE.DoubleSide, transparent: true, opacity: 0.3 });
      miniScene.add(new THREE.Mesh(ringGeo, ringMat));
      return { mesh, orbit: p.orbit, speed: p.speed, angle: Math.random() * Math.PI * 2 };
    });

    function resizeMini() {
      const w = miniCanvas.parentElement.clientWidth;
      const h = miniCanvas.parentElement.clientHeight;
      miniRenderer.setSize(w, h);
      miniCamera.aspect = w / h;
      miniCamera.updateProjectionMatrix();
    }
    resizeMini();
    window.addEventListener('resize', resizeMini);

    function animateMini() {
      requestAnimationFrame(animateMini);
      miniPlanetMeshes.forEach(p => {
        p.angle += p.speed;
        p.mesh.position.set(Math.cos(p.angle) * p.orbit, 0, Math.sin(p.angle) * p.orbit);
        p.mesh.rotation.y += 0.01;
      });
      miniSun.rotation.y += 0.005;
      miniRenderer.render(miniScene, miniCamera);
    }
    animateMini();

    // ===== PLANET DATA =====
    const planetData = [
      {
        name: 'Zephyria', type: 'Gas Giant', emoji: '🌀',
        bg: 'radial-gradient(circle at 40% 40%, #0a3dff, #8b00ff, #000033)',
        glow: 'radial-gradient(circle, rgba(10,61,255,0.3), transparent 70%)',
        desc: 'A swirling gas giant with 127 moons and a permanent storm 3x the size of Earth. Its upper atmosphere glows electric blue from charged lithium particles.',
        lore: 'The Zephyrian Collective — a silicon-based hive mind — inhabits floating sky-cities at 50km altitude, riding thermal updrafts for energy.',
        stats: [
          { label: 'Mass', value: '47.3 M⊕' },
          { label: 'Moons', value: '127' },
          { label: 'Day Length', value: '9.2 hrs' },
          { label: 'Temp', value: '-120°C' },
          { label: 'Atmosphere', value: 'H₂/He/Li' },
          { label: 'Civilization', value: 'Type II' }
        ]
      },
      {
        name: 'Ignaris', type: 'Volcanic World', emoji: '🌋',
        bg: 'radial-gradient(circle at 60% 30%, #ff4400, #ff0000, #330000)',
        glow: 'radial-gradient(circle, rgba(255,68,0,0.3), transparent 70%)',
        desc: 'A world perpetually reshaped by hyper-volcanic activity. New continents form and sink within centuries. The sky is permanently orange from suspended ash.',
        lore: 'Thermal-adapted crustacean beings called the Emberi harvest plasma energy from volcanic vents, achieving a Type I civilization through pure geothermal power.',
        stats: [
          { label: 'Mass', value: '2.1 M⊕' },
          { label: 'Volcanoes', value: '48,000+' },
          { label: 'Day Length', value: '31 hrs' },
          { label: 'Temp', value: '420°C' },
          { label: 'Atmosphere', value: 'SO₂/CO₂' },
          { label: 'Civilization', value: 'Type I' }
        ]
      },
      {
        name: 'Aqualis', type: 'Ocean World', emoji: '🌊',
        bg: 'radial-gradient(circle at 50% 60%, #004488, #00aadd, #001133)',
        glow: 'radial-gradient(circle, rgba(0,170,221,0.3), transparent 70%)',
        desc: 'Entirely covered by a 40km deep ocean with no exposed land. The deepest trenches harbor bioluminescent ecosystems more complex than anything on Earth.',
        lore: 'The Pelagiri — telepathic cetacean-like beings — have developed an oral-mathematics culture. Their knowledge is encoded in harmonic song frequencies.',
        stats: [
          { label: 'Mass', value: '1.8 M⊕' },
          { label: 'Ocean Depth', value: '40 km' },
          { label: 'Day Length', value: '22 hrs' },
          { label: 'Temp', value: '14°C' },
          { label: 'Atmosphere', value: 'N₂/O₂/H₂O' },
          { label: 'Civilization', value: 'Type I' }
        ]
      },
      {
        name: 'Crystalis', type: 'Crystal World', emoji: '💎',
        bg: 'radial-gradient(circle at 30% 50%, #00ffff, #0088aa, #001122)',
        glow: 'radial-gradient(circle, rgba(0,255,255,0.25), transparent 70%)',
        desc: 'A world where silicon has crystallized across the entire surface over 4 billion years. Mountains of diamond reach 80km high, refracting starlight into auroras.',
        lore: 'No biological life — but the crystal lattice itself conducts quantum information, forming a planetary-scale computer. Some believe it is sentient.',
        stats: [
          { label: 'Mass', value: '0.9 M⊕' },
          { label: 'Crystal Height', value: '80 km' },
          { label: 'Day Length', value: '400 hrs' },
          { label: 'Temp', value: '-60°C' },
          { label: 'Atmosphere', value: 'Trace' },
          { label: 'Civilization', value: 'Unknown' }
        ]
      },
      {
        name: 'Verdania', type: 'Jungle World', emoji: '🌿',
        bg: 'radial-gradient(circle at 45% 35%, #00aa44, #006622, #001100)',
        glow: 'radial-gradient(circle, rgba(0,170,68,0.3), transparent 70%)',
        desc: 'A world of unbroken jungle canopy covering 95% of the surface. Trees reach 2km tall. Entire ecosystems exist in the upper canopy, never touching the ground.',
        lore: 'The Verdani network — a fungal mycelium spanning the entire planet — connects all plant life into a slow but vast distributed intelligence.',
        stats: [
          { label: 'Mass', value: '1.4 M⊕' },
          { label: 'Biodiversity', value: '12M+ sp.' },
          { label: 'Day Length', value: '28 hrs' },
          { label: 'Temp', value: '32°C' },
          { label: 'Atmosphere', value: 'O₂/N₂ rich' },
          { label: 'Civilization', value: 'Type 0' }
        ]
      },
      {
        name: 'Umbara', type: 'Shadow World', emoji: '🌑',
        bg: 'radial-gradient(circle at 70% 20%, #550088, #220044, #000000)',
        glow: 'radial-gradient(circle, rgba(85,0,136,0.3), transparent 70%)',
        desc: 'Permanently tidally locked, one side in eternal night. The dark side has temperatures near absolute zero. The twilight band is where all life exists.',
        lore: 'The Umbaric — bioluminescent beings with sonar-based communication — have mapped every cave and shadow on their world into an intricate culture of darkness.',
        stats: [
          { label: 'Mass', value: '0.7 M⊕' },
          { label: 'Dark Side', value: '-270°C' },
          { label: 'Day Length', value: '∞ (locked)' },
          { label: 'Temp (band)', value: '-20°C' },
          { label: 'Atmosphere', value: 'Thin N₂' },
          { label: 'Civilization', value: 'Type I' }
        ]
      }
    ];

    // Render planet cards
    const grid = document.getElementById('planets-grid');
    planetData.forEach((p, i) => {
      const card = document.createElement('div');
      card.className = 'planet-card';
      card.onclick = () => openModal(i);
      card.innerHTML = `
        <div class="planet-glow" style="background:${p.glow}"></div>
        <div class="planet-visual" style="background:${p.bg};animation-delay:${i*0.5}s">
          ${p.type === 'Gas Giant' ? `<div class="planet-ring" style="width:140px;height:140px;border-color:rgba(100,150,255,0.4)"></div>` : ''}
        </div>
        <h3>${p.name}</h3>
        <p class="planet-type">◈ ${p.type}</p>
        <p>${p.desc.substring(0, 120)}...</p>
        <div class="planet-stats">
          ${p.stats.slice(0,4).map(s => `<div class="stat"><div class="stat-label">${s.label}</div><div class="stat-value">${s.value}</div></div>`).join('')}
        </div>
      `;
      grid.appendChild(card);
    });

    // ===== MODAL =====
    function openModal(idx) {
      const p = planetData[idx];
      document.getElementById('modal-visual').style.background = p.bg;
      document.getElementById('modal-name').textContent = p.name;
      document.getElementById('modal-type').textContent = '◈ ' + p.type;
      document.getElementById('modal-desc').textContent = p.desc;
      document.getElementById('modal-lore').textContent = p.lore;
      document.getElementById('modal-stats').innerHTML = p.stats.map(s => `
        <div class="modal-stat">
          <div class="modal-stat-value">${s.value}</div>
          <div class="modal-stat-label">${s.label}</div>
        </div>
      `).join('');
      document.getElementById('modal').classList.add('active');
    }
    function closeModal() {
      document.getElementById('modal').classList.remove('active');
    }
    document.getElementById('modal').addEventListener('click', e => {
      if (e.target === document.getElementById('modal')) closeModal();
    });

    // ===== STATS COUNTER =====
    function countUp(id, target, suffix = '') {
      let current = 0;
      const step = target / 60;
      const el = document.getElementById(id);
      const interval = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = Math.floor(current).toLocaleString() + suffix;
        if (current >= target) clearInterval(interval);
      }, 30);
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          countUp('stat1', 847293);
          countUp('stat2', 2341087);
          countUp('stat3', 14823);
          countUp('stat4', 312);
          observer.disconnect();
        }
      });
    }, { threshold: 0.3 });
    observer.observe(document.getElementById('stats'));

    // ===== SUBSCRIBE =====
    function subscribe() {
      const email = document.getElementById('email-input').value;
      if (!email.includes('@')) return;
      document.getElementById('subscribe-msg').style.display = 'block';
      document.getElementById('email-input').value = '';
    }

    // ===== SCROLL REVEAL =====
    const revealElements = document.querySelectorAll('.planet-card, .step, .stat-item, .testimonial-card, .explore-text, .explore-visual');
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, { threshold: 0.1 });
    revealElements.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(40px)';
      el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
      revealObserver.observe(el);
    });
