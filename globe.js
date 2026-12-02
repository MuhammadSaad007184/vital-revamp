/* =========================================================
   Footer globe – rotating night-side earth with city markers
   and travelling arcs (three.js r128, global THREE).
   Revealed under the page as the footer slides into view.
   ========================================================= */
(() => {
  const host = document.querySelector('.footer__globe');
  if (!host || !window.THREE) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ACCENT = new THREE.Color('#3ba3e0');
  const ACCENT_DEEP = new THREE.Color('#2a8fd0');

  // [label, lat, lon] – same places as the dotted map
  const CITIES = [
    ['Rawalpindi', 33.6, 73.05],
    ['Sydney', -33.87, 151.21],
    ['Victoria', 28.8, -97.0]
  ];
  const ROUTES = [[0, 1], [0, 2], [1, 2]];

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
  } catch (e) {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 5.4);

  const tilt = new THREE.Group();
  const spin = new THREE.Group();
  tilt.add(spin);
  scene.add(tilt);
  tilt.rotation.x = 0.32;

  /* ---- earth ---- */
  const tex = new THREE.TextureLoader().load(window.EARTH_NIGHT_TEXTURE || 'vendor--earth-night.webp');
  tex.anisotropy = 8;
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1, 96, 96),
    new THREE.ShaderMaterial({
      uniforms: {map: {value: tex}, tint: {value: new THREE.Color('#1d3f66')}},
      vertexShader: `
        varying vec2 vUv; varying vec3 vN; varying vec3 vView;
        void main(){
          vUv = uv;
          vN = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          vView = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform sampler2D map; uniform vec3 tint;
        varying vec2 vUv; varying vec3 vN; varying vec3 vView;
        void main(){
          vec3 night = texture2D(map, vUv).rgb;
          float lum = dot(night, vec3(.299,.587,.114));
          vec3 base = mix(tint * .22, tint * .62, smoothstep(.02,.18,lum));
          vec3 col = base + night * 1.6;
          float light = clamp(dot(vN, normalize(vec3(-.6,.45,.7))), 0.0, 1.0);
          col *= .32 + .9 * light;
          float rim = pow(1.0 - max(dot(vN, vView), 0.0), 3.0);
          col += vec3(.12,.42,.85) * rim * .55;
          gl_FragColor = vec4(col, 1.0);
        }`
    })
  );
  spin.add(earth);

  /* ---- atmosphere glow ---- */
  tilt.add(new THREE.Mesh(
    new THREE.SphereGeometry(1.09, 64, 64),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {color: {value: ACCENT}},
      vertexShader: `
        varying vec3 vN; varying vec3 vView;
        void main(){
          vN = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          vView = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 color; varying vec3 vN; varying vec3 vView;
        void main(){
          float i = pow(max(.66 - dot(vN, vView), 0.0), 2.4);
          gl_FragColor = vec4(color, 1.0) * i * .9;
        }`
    })
  ));

  const toVec = (lat, lon, r = 1) => {
    const phi = (90 - lat) * Math.PI / 180;
    const theta = (lon + 180) * Math.PI / 180;
    return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
  };

  /* ---- city markers: a location pin (HTML) over a soft pulse ---- */
  const markers = [];
  const pulseGeo = new THREE.RingGeometry(0.03, 0.034, 64);
  // HTML labels (pin + name) that follow the markers on screen
  const labelLayer = document.createElement('div');
  labelLayer.className = 'globe-labels';
  host.append(labelLayer);
  const PIN = '<svg class="globe-pin" viewBox="0 0 24 30" aria-hidden="true"><path d="M12 29s-10-9.3-10-17a10 10 0 0 1 20 0c0 7.7-10 17-10 17z" fill="currentColor" stroke="#fff" stroke-width="1.6"/><circle cx="12" cy="12" r="3.6" fill="#fff"/></svg>';
  CITIES.forEach(([name, lat, lon], i) => {
    const pos = toVec(lat, lon, 1.003);
    const g = new THREE.Group();
    g.position.copy(pos);
    g.lookAt(pos.clone().multiplyScalar(2));
    const pulses = [0, 1].map(() => {
      const m = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({color: ACCENT, transparent: true, depthWrite: false}));
      g.add(m);
      return m;
    });
    spin.add(g);
    const label = document.createElement('div');
    label.className = 'globe-label';
    label.innerHTML = `${PIN}<span>${name}</span>`;
    labelLayer.append(label);
    markers.push({g, pulses, label, offset: i * 0.37});
  });

  /* ---- arcs: follow the great circle between two cities, lifted off the surface ---- */
  const arcs = [];
  function arcPoints(a, b, n) {
    const va = toVec(a[1], a[2]).normalize();
    const vb = toVec(b[1], b[2]).normalize();
    const ang = va.angleTo(vb);
    const sinA = Math.sin(ang);
    const pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const v = va.clone().multiplyScalar(Math.sin((1 - t) * ang) / sinA)
        .add(vb.clone().multiplyScalar(Math.sin(t * ang) / sinA));
      pts.push(v.normalize().multiplyScalar(1.004 + Math.min(ang, 1.1) * 0.11 * Math.sin(Math.PI * t)));
    }
    return pts;
  }
  ROUTES.forEach(([a, b], i) => {
    const pts = arcPoints(CITIES[a], CITIES[b], 160);
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    // full route, always visible
    spin.add(new THREE.Line(geo, new THREE.LineBasicMaterial({color: ACCENT_DEEP, transparent: true, opacity: 0.85, depthWrite: false})));
    // bright pulse that runs along it
    const trail = new THREE.Line(geo.clone(), new THREE.LineBasicMaterial({color: 0xbfe6ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}));
    spin.add(trail);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 12), new THREE.MeshBasicMaterial({color: 0xffffff}));
    spin.add(head);
    arcs.push({pts, trail, head, count: pts.length, speed: 0.14 + i * 0.04, offset: i * 0.41});
  });

  /* ---- city tour: rotate to Rawalpindi -> Sydney -> Victoria ---- */
  const D2R = Math.PI / 180;
  const buttons = Array.from(document.querySelectorAll('.footer__city'));
  let focus = 0;
  let focusYaw = (-90 - CITIES[0][2]) * D2R;     // spin angle that faces the city
  let focusTilt = CITIES[0][1] * D2R * 0.85;     // tilt that lifts its latitude to the centre
  spin.rotation.y = focusYaw;
  tilt.rotation.x = focusTilt;
  let nextTour = 0;
  let holdUntil = 0;

  function goTo(i, now = performance.now()) {
    focus = i;
    let yaw = (-90 - CITIES[i][2]) * D2R;
    // take the short way round from where the globe is now
    while (yaw - spin.rotation.y > Math.PI) yaw -= Math.PI * 2;
    while (yaw - spin.rotation.y < -Math.PI) yaw += Math.PI * 2;
    focusYaw = yaw;
    focusTilt = CITIES[i][1] * D2R * 0.85;
    nextTour = now + 4600;
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  }
  buttons.forEach((b, i) => b.addEventListener('click', () => { holdUntil = performance.now() + 8000; goTo(i); }));

  /* ---- pointer: small tilt toward the cursor, drag to spin ---- */
  const lean = {x: 0, y: 0, tx: 0, ty: 0};
  let dragging = false, lastX = 0;
  host.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect();
    lean.tx = ((e.clientY - r.top) / r.height - 0.5) * 0.25;
    lean.ty = ((e.clientX - r.left) / r.width - 0.5) * 0.25;
    if (dragging) {
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      focusYaw += dx * 0.006;
      holdUntil = performance.now() + 6000;
    }
  });
  host.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; host.setPointerCapture(e.pointerId); host.classList.add('is-dragging'); });
  const endDrag = () => { dragging = false; host.classList.remove('is-dragging'); };
  host.addEventListener('pointerup', endDrag);
  host.addEventListener('pointercancel', endDrag);
  host.addEventListener('pointerleave', () => { lean.tx = 0; lean.ty = 0; });

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);
  resize();

  let running = false;
  let last = performance.now();
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    const still = reduce.matches;

    // move on to the next city every few seconds
    if (!still && !dragging && now > nextTour && now > holdUntil) {
      if (nextTour) goTo((focus + 1) % CITIES.length, now);
      else nextTour = now + 4600;
    }
    // ease toward the focused city, with a slow drift while holding
    focusYaw += still ? 0 : 0.012 * dt;
    const k = still ? 1 : 1 - Math.pow(0.02, dt);   // frame-rate independent easing
    spin.rotation.y += (focusYaw - spin.rotation.y) * k;
    lean.x += (lean.tx - lean.x) * 0.05;
    lean.y += (lean.ty - lean.y) * 0.05;
    tilt.rotation.x += (focusTilt + lean.x - tilt.rotation.x) * k;
    tilt.rotation.y = lean.y;

    markers.forEach((m) => m.pulses.forEach((ring, k) => {
      const p = still ? 0.4 : (t * 0.45 + m.offset + k / 2) % 1;
      ring.scale.setScalar(0.4 + p * 2.6);
      ring.material.opacity = (1 - p) * 0.6;
    }));

    arcs.forEach((a) => {
      const p = still ? 1 : (t * a.speed + a.offset) % 1.35;
      const headAt = Math.min(1, p);
      const start = Math.floor(Math.max(0, headAt - 0.28) * (a.count - 1));
      const end = Math.max(start + 1, Math.floor(headAt * (a.count - 1)));
      a.trail.geometry.setDrawRange(start, end - start + 1);
      a.trail.material.opacity = p > 1 ? Math.max(0, 1 - (p - 1) * 4) : 1;
      a.head.position.copy(a.pts[Math.round(headAt * (a.count - 1))]);
      a.head.visible = p <= 1 && !still;
    });

    renderer.render(scene, camera);
    placeLabels();
  }

  /* ---- keep the HTML labels on their markers ---- */
  const wp = new THREE.Vector3();
  const camDir = new THREE.Vector3();
  function placeLabels() {
    const w = host.clientWidth, h = host.clientHeight;
    markers.forEach((m, i) => {
      m.g.getWorldPosition(wp);
      camDir.copy(camera.position).sub(wp).normalize();
      const facing = wp.clone().normalize().dot(camDir);     // > 0 on the visible side
      const v = wp.clone().project(camera);
      const x = (v.x + 1) / 2 * w;
      const y = (1 - v.y) / 2 * h;
      const vis = Math.max(0, Math.min(1, (facing - 0.12) * 4));
      m.label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      m.label.style.opacity = vis.toFixed(3);
      m.label.classList.toggle('is-active', i === focus);
    });
  }
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    if (!entry.isIntersecting) running = false;
  }, {rootMargin: '100px'}).observe(host);
})();
