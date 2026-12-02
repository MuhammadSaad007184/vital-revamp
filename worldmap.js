/* =========================================================
   "Our footprint is global" – interactive dotted world map.
   The dots regroup into a city name (Rawalpindi, Sydney,
   Victoria) and then settle back into the map.
   Land grid: 3° cells, lat 80 -> -56, lon -180 -> 180
   (sampled from a public-domain land/water mask)
   ========================================================= */
(() => {
  const host = document.querySelector('.reach__map');
  if (!host) return;
  const ROWS = ["000000000000000000000000000011111111111111111111111111000000000001100000000000000000000000011000000000000000000000000000", "000000000000000000000000000000011100111111111111111111000000000001000000000000000000000000000110000000000000000000000000", "000000000000000000011000000011111000000001111111111110000000000000000000000000110000000011111111110000000000000000000000", "000000010000000000000111100010111111000000111111111110000000000000001000000000100011011111111111111111111111111110000000", "100001111111111111111111110111111001110000111111110000000000000001111111100011111111011111111111111111111111111111111111", "011011111111111111111111111111111011111000011110000011100000000011101111011111111111111111111111111111111111111111111111", "000001111111111111111111111110000011000000011100000000000000001111011111111111111111111111111111111111111111111111111110", "000000111000001111111111111110000011101000000000000000000000001111001111111111111111111111111111111111111111001001000000", "000000000000000011111111111111100011111100000000000000000010000010011111111111111111111111111111111111111100000011000000", "000000000000000001111111111111111011111110000000000000000101001111111111111111111111111111111111111111111110000010000000", "000000000000000000111111111111111111111101000000000000000001111111111111111111111111111111111111111111111111000000000000", "000000000000000000011111111111111111110000000000000000000001111111111111111111111111111111111111111111111100000000000000", "000000000000000000011111111111110111101000000000000000000001111101111100011101111111111111111111111111111001000000000000", "000000000000000000011111111111111111000000000000000000000111100011011111111100111111111111111111111111100000000000000000", "000000000000000000011111111111111110000000000000000000000111000010010111111110111111111111111111111100100010000000000000", "000000000000000000001111111111111110000000000000000000000011111100000000111111111111111111111111111100101100000000000000", "000000000000000000000111111111111000000000000000000000000111111110010001111111111111111111111111111110000000000000000000", "000000000000000000000011111100001000000000000000000000001111111111111111111101111111111111111111111110000000000000000000", "000000000000000000000010111100000000000000000000000000011111111111111111111110111111111111111111111100000000000000000000", "000000000000000000000000011000000000000000000000000000111111111111111111011111110001111111111111111000000000000000000000", "000000000000000000000000011100100000000000000000000000111111111111111111011111110000111110011111100000000000000000000000", "000000000000000000000000001111100000000000000000000000011111111111111111101111000000111100011111000010000000000000000000", "000000000000000000000000000001110000000000000000000000111111111111111111111100000000011000000111000010000000000000000000", "000000000000000000000000000000010001100000000000000000011111111111111111111110000000011000000001000000000000000000000000", "000000000000000000000000000000000011111100000000000000001111111111111111111110000000000000000100000001000000000000000000", "000000000000000000000000000000000011111111100000000000000101001111111111111100000000000000001100001100000000000000000000", "000000000000000000000000000000000011111111100000000000000000000111111111111000000000000000000100011000000000000000000000", "000000000000000000000000000000000111111111111000000000000000000111111111110000000000000000000110111000001000000000000000", "000000000000000000000000000000000111111111111110000000000000000011111111100000000000000000000010001010000111000000000000", "000000000000000000000000000000000111111111111111000000000000000011111111100000000000000000000001110000000011100000000000", "000000000000000000000000000000000011111111111111000000000000000011111111100000000000000000000000000000000000010000000000", "000000000000000000000000000000000011111111111110000000000000000011111111100000000000000000000000000000011101000000000000", "000000000000000000000000000000000001111111111110000000000000000011111111100110000000000000000000000001111101100000000000", "000000000000000000000000000000000000111111111110000000000000000011111111000100000000000000000000000011111111100000000000", "000000000000000000000000000000000000011111111100000000000000000001111111001100000000000000000000001111111111110000000000", "000000000000000000000000000000000000111111110000000000000000000001111110000100000000000000000000001111111111111000000000", "000000000000000000000000000000000000111111110000000000000000000001111110000000000000000000000000001111111111111000000000", "000000000000000000000000000000000000111111100000000000000000000000111100000000000000000000000000001111111111111000000000", "000000000000000000000000000000000000111111000000000000000000000000111000000000000000000000000000001100000111111000000000", "000000000000000000000000000000000000111110000000000000000000000000000000000000000000000000000000000000000001110000000000", "000000000000000000000000000000000001111000000000000000000000000000000000000000000000000000000000000000000000000000000010", "000000000000000000000000000000000000110000000000000000000000000000000000000000000000000000000000000000000000000000000100", "000000000000000000000000000000000001110000000000000000000000000000000000000000000000000000000000000000000000000000001000", "000000000000000000000000000000000001110000000000000000000000000000000000000000000000000000000000000000000000000000000000", "000000000000000000000000000000000001100000000000000000000000000000000000000000000000000000000000000000000000000000000000", "000000000000000000000000000000000000100000000000000000000000000000000000000000000000000000000000000000000000000000000000"];
  const LAT0 = 80, STEP = 3;

  // highlighted places: [name, lat, lon]
  const CITIES = [
    ['Rawalpindi', 33.6, 73.05],
    ['Sydney', -33.87, 151.21],
    ['Victoria', 28.8, -97.0]      // Victoria, Texas
  ];

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  host.append(canvas);
  const ctx = canvas.getContext('2d');
  const buttons = Array.from(document.querySelectorAll('.reach__city'));

  /* ---------- dots (map positions, in cell units) ---------- */
  const dots = [];
  ROWS.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      if (row[c] === '1') dots.push({mx: c, my: r, city: -1, seed: Math.random(), s: 1});
    }
  });
  let minC = Infinity, maxC = 0, minR = Infinity, maxR = 0;
  dots.forEach((d) => {
    minC = Math.min(minC, d.mx); maxC = Math.max(maxC, d.mx);
    minR = Math.min(minR, d.my); maxR = Math.max(maxR, d.my);
  });
  const spanC = maxC - minC + 1;
  const spanR = maxR - minR + 1;
  dots.forEach((d) => {
    d.mx -= minC; d.my -= minR;
    d.x = d.mx; d.y = d.my;            // current position
    d.fx = d.x; d.fy = d.y;            // where the current move started
    d.tx = d.mx; d.ty = d.my;          // where it is heading
    d.a = 1; d.fa = 1; d.ta = 1;       // opacity
  });
  const cityCell = CITIES.map(([, lat, lon]) => [(lon + 180) / STEP - minC, (LAT0 - lat) / STEP - minR]);
  CITIES.forEach((_, i) => {
    const [cc, cr] = cityCell[i];
    dots.forEach((d) => { if (Math.hypot(d.mx - cc, d.my - cr) <= 1.25) d.city = i; });
  });
  // dots sorted west -> east, used to hand out text positions without crossings
  const byX = dots.slice().sort((a, b) => a.mx - b.mx || a.my - b.my);

  /* ---------- city name -> dot positions ---------- */
  const textCache = new Map();
  function textTargets(name) {
    if (textCache.has(name)) return textCache.get(name);
    const scale = 8;                       // sample at 8px per cell
    const off = document.createElement('canvas');
    off.width = spanC * scale; off.height = spanR * scale;
    const o = off.getContext('2d');
    const label = name.toUpperCase();
    let fs = spanR * scale * 0.42;
    o.font = `800 ${fs}px "Plus Jakarta Sans", Arial, sans-serif`;
    const w = o.measureText(label).width;
    const maxW = off.width * 0.94;
    if (w > maxW) { fs *= maxW / w; o.font = `800 ${fs}px "Plus Jakarta Sans", Arial, sans-serif`; }
    o.fillStyle = '#fff';
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    o.fillText(label, off.width / 2, off.height / 2);
    const px = o.getImageData(0, 0, off.width, off.height).data;
    // a finer grid than the map so the letters read cleanly,
    // coarsened until there are enough map dots to draw every point
    const sample = (sub) => {
      const out = [];
      for (let y = 0; y < spanR; y += sub) {
        for (let x = 0; x < spanC; x += sub) {
          const ix = Math.floor((x + sub / 2) * scale);
          const iy = Math.floor((y + sub / 2) * scale);
          if (px[(iy * off.width + ix) * 4 + 3] > 140) out.push([x + sub / 2, y + sub / 2]);
        }
      }
      return out;
    };
    let sub = 0.6;
    let pts = sample(sub);
    while (pts.length > dots.length * 0.9) { sub *= 1.08; pts = sample(sub); }
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const res = {pts, sub};
    textCache.set(name, res);
    return res;
  }

  /* ---------- modes ---------- */
  let mode = -1;            // -1 = map, otherwise index into CITIES
  let moveStart = 0;
  const MOVE = 1500;        // ms for the dots to travel
  function setMode(next, now = performance.now()) {
    if (next === mode) return;
    mode = next;
    moveStart = now;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === mode)));
    dots.forEach((d) => { d.fx = d.x; d.fy = d.y; d.fa = d.a; });
    if (mode < 0) {
      dots.forEach((d) => { d.tx = d.mx; d.ty = d.my; d.ta = 1; d.size = 1; });
      return;
    }
    const {pts, sub} = textTargets(CITIES[mode][0]);
    const used = new Set();
    // spread the text points evenly over the west->east list of dots
    pts.forEach((p, i) => {
      const k = Math.min(byX.length - 1, Math.floor((i + 0.5) * byX.length / pts.length));
      const d = byX[k];
      used.add(d);
      d.tx = p[0]; d.ty = p[1]; d.ta = 1; d.size = sub * 1.18;
    });
    // the rest drift a little and fade out
    dots.forEach((d) => {
      if (used.has(d)) return;
      d.tx = d.mx + (d.seed - 0.5) * 3; d.ty = d.my + (d.seed - 0.5) * 3; d.ta = 0; d.size = 1;
    });
  }
  dots.forEach((d) => { d.size = 1; });

  /* ---------- layout ---------- */
  let W = 0, H = 0, cell = 0, ox = 0, oy = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = host.clientWidth; H = host.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    cell = Math.min(W / spanC, H / spanR);
    ox = (W - cell * spanC) / 2; oy = (H - cell * spanR) / 2;
  }

  /* ---------- pointer ---------- */
  const mouse = {x: -9999, y: -9999, tx: -9999, ty: -9999};
  let hoverCity = -1;
  let userHold = 0;          // pause the auto cycle while someone is exploring
  host.addEventListener('pointermove', (e) => {
    const b = host.getBoundingClientRect();
    mouse.tx = e.clientX - b.left; mouse.ty = e.clientY - b.top;
    if (mouse.x < -999) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
    if (mode >= 0) return;
    // hovering a highlighted city spells its name
    const cx = (mouse.tx - ox) / cell, cy = (mouse.ty - oy) / cell;
    const hit = cityCell.findIndex(([x, y]) => Math.hypot(x - cx, y - cy) < 3);
    if (hit >= 0 && hit !== hoverCity) { hoverCity = hit; userHold = performance.now(); setMode(hit); }
  });
  host.addEventListener('pointerleave', () => {
    mouse.tx = mouse.ty = mouse.x = mouse.y = -9999;
    hoverCity = -1;
  });
  buttons.forEach((b, i) => b.addEventListener('click', () => { userHold = performance.now(); setMode(mode === i ? -1 : i); }));

  /* ---------- auto cycle: map -> city -> map -> next city ---------- */
  let step = 0;
  let nextAt = 0;
  function cycle(now) {
    if (reduce.matches || now < nextAt || now - userHold < 6000) return;
    if (mode >= 0) { setMode(-1, now); nextAt = now + 3800; }
    else { setMode(step % CITIES.length, now); step++; nextAt = now + 3400; hoverCity = -1; }
  }

  /* ---------- draw ---------- */
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let start = 0;
  function draw(now) {
    const t = now / 1000;
    const still = reduce.matches;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    mouse.x += (mouse.tx - mouse.x) * 0.18;
    mouse.y += (mouse.ty - mouse.y) * 0.18;
    const base = cell * 0.36;
    const lensR = Math.max(70, W * 0.1);
    const intro = start ? (now - start) / 1000 : 0;
    const moving = now - moveStart;

    for (const d of dots) {
      // travel with a west -> east stagger
      const delay = (d.tx / spanC) * 420 + d.seed * 160;
      const k = still ? 1 : ease(Math.min(1, Math.max(0, (moving - delay) / MOVE)));
      d.x = d.fx + (d.tx - d.fx) * k;
      d.y = d.fy + (d.ty - d.fy) * k;
      d.a = d.fa + (d.ta - d.fa) * k;
      if (d.a < 0.02) continue;

      const x = ox + (d.x + 0.5) * cell;
      const y = oy + (d.y + 0.5) * cell;
      // entrance wave on first view
      const appear = still ? 1 : Math.min(1, Math.max(0, intro * 1.6 - (d.mx / spanC) * 1.2 - d.seed * 0.25));
      if (appear <= 0) continue;
      const dist = Math.hypot(x - mouse.x, y - mouse.y);
      const lens = mode < 0 && dist < lensR ? 1 - dist / lensR : 0;
      d.s += (1 + lens * 1.1 - d.s) * 0.2;
      const sizeNow = 1 + ((d.size || 1) - 1) * k;
      let r = base * d.s * sizeNow * (0.4 + 0.6 * appear);
      const alpha = d.a * appear;
      let color;
      if (mode < 0 && d.city >= 0) {
        const pulse = still ? 0.5 : 0.5 + 0.5 * Math.sin(t * 2.4 + d.city * 2);
        r *= 1.15 + pulse * 0.25;
        color = `rgba(59,163,224,${((0.75 + pulse * 0.25) * alpha).toFixed(3)})`;
      } else if (lens > 0) {
        color = `rgba(${Math.round(255 - 196 * lens)},${Math.round(255 - 92 * lens)},${Math.round(255 - 31 * lens)},${alpha.toFixed(3)})`;
      } else {
        const twinkle = still || mode >= 0 ? 0 : Math.max(0, Math.sin(t * 0.9 + d.seed * 40) - 0.96) * 12;
        color = `rgba(255,255,255,${((0.86 - twinkle * 0.4) * alpha).toFixed(3)})`;
      }
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }

    // ripple rings on the highlighted cities while the map is showing
    if (!still && intro > 1.2 && mode < 0 && moving > MOVE) {
      cityCell.forEach(([cx, cy], i) => {
        const p = (t * 0.5 + i * 0.33) % 1;
        ctx.beginPath();
        ctx.arc(ox + (cx + 0.5) * cell, oy + (cy + 0.5) * cell, cell * (1.2 + p * 3.2), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(59,163,224,${((1 - p) * 0.55).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });
    }
  }

  let running = false;
  function loop(now) {
    if (!running) return;
    cycle(now);
    draw(now);
    requestAnimationFrame(loop);
  }
  new ResizeObserver(() => { resize(); if (!running) draw(performance.now()); }).observe(host);
  resize();
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      const now = performance.now();
      if (!start) { start = now; nextAt = now + 3200; }
      if (!running) { running = true; requestAnimationFrame(loop); }
    } else {
      running = false;
    }
  }, {threshold: 0.2}).observe(host);
})();
