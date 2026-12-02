/* =========================================================
   Growth system section
   Left: a stack of isometric layers drawn on canvas, one per
   step. Right: numbered steps. As you scroll, the top layer
   lifts away and the faint layer underneath rises into place.
   ========================================================= */
(() => {
  const section = document.querySelector('.growth');
  if (!section) return;
  const canvas = section.querySelector('.growth__ring canvas');
  const ctx = canvas.getContext('2d');
  const steps = Array.from(section.querySelectorAll('.growth__step'));
  const header = document.querySelector('.site-header');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const INK = '#17132b';
  const ACCENT = '#0074b0';
  const C = {top: '#f3f1f8', side: '#d9d4e6', dark: '#c6bfd8', hiTop: '#dcefff', hiSide: '#7fbde6', hiDark: '#4f9fd6'};

  /* ---------- icons (24x24 line drawings) ---------- */
  const I = {
    clock: (c) => { c.arc(12, 12, 7, 0, Math.PI * 2); c.moveTo(12, 12); c.lineTo(12, 7); c.moveTo(12, 12); c.lineTo(16, 14); },
    bars: (c) => { c.rect(5, 13, 3, 6); c.rect(10.5, 9, 3, 10); c.rect(16, 5, 3, 14); },
    target: (c) => { c.arc(12, 12, 7, 0, Math.PI * 2); c.moveTo(15.5, 12); c.arc(12, 12, 3.5, 0, Math.PI * 2); },
    pencil: (c) => { c.moveTo(5, 19); c.lineTo(8, 18); c.lineTo(18, 8); c.lineTo(16, 6); c.lineTo(6, 16); c.closePath(); },
    monitor: (c) => { c.rect(5, 6, 14, 10); c.moveTo(9, 19); c.lineTo(15, 19); c.moveTo(12, 16); c.lineTo(12, 19); },
    mega: (c) => { c.moveTo(5, 10); c.lineTo(5, 14); c.lineTo(9, 14); c.lineTo(17, 18); c.lineTo(17, 6); c.lineTo(9, 10); c.closePath(); },
    search: (c) => { c.arc(11, 11, 5.5, 0, Math.PI * 2); c.moveTo(15, 15); c.lineTo(19, 19); },
    trend: (c) => { c.moveTo(4, 17); c.lineTo(9, 11); c.lineTo(13, 14); c.lineTo(20, 6); c.moveTo(15, 6); c.lineTo(20, 6); c.lineTo(20, 11); },
    dollar: (c) => { c.arc(12, 12, 7, 0, Math.PI * 2); c.moveTo(14.5, 9); c.bezierCurveTo(13, 7.6, 9.5, 8.2, 9.8, 10.2); c.bezierCurveTo(10.1, 12.4, 14.4, 11.5, 14.4, 14); c.bezierCurveTo(14.3, 16, 10.6, 16.2, 9.3, 14.8); c.moveTo(12, 6.5); c.lineTo(12, 17.5); },
    leaf: (c) => { c.moveTo(12, 19); c.bezierCurveTo(5, 15, 5, 8, 12, 5); c.bezierCurveTo(19, 8, 19, 15, 12, 19); c.moveTo(12, 19); c.lineTo(12, 9); },
    grid: (c) => { c.rect(5, 5, 6, 6); c.rect(13, 5, 6, 6); c.rect(5, 13, 6, 6); c.rect(13, 13, 6, 6); },
    star: (c) => { c.moveTo(12, 4); c.lineTo(14.4, 9.2); c.lineTo(20, 9.6); c.lineTo(15.7, 13.2); c.lineTo(17, 19); c.lineTo(12, 16); c.lineTo(7, 19); c.lineTo(8.3, 13.2); c.lineTo(4, 9.6); c.lineTo(9.6, 9.2); c.closePath(); },
    mail: (c) => { c.rect(4, 7, 16, 11); c.moveTo(4, 8); c.lineTo(12, 14); c.lineTo(20, 8); },
    chat: (c) => { c.moveTo(5, 6); c.lineTo(19, 6); c.lineTo(19, 15); c.lineTo(11, 15); c.lineTo(7, 19); c.lineTo(7, 15); c.lineTo(5, 15); c.closePath(); },
    cal: (c) => { c.rect(5, 6, 14, 13); c.moveTo(5, 10); c.lineTo(19, 10); c.moveTo(9, 4); c.lineTo(9, 8); c.moveTo(15, 4); c.lineTo(15, 8); },
    cloud: (c) => { c.moveTo(7, 17); c.bezierCurveTo(3, 17, 3, 11, 7.5, 11.5); c.bezierCurveTo(8, 6, 16, 6, 16.5, 11); c.bezierCurveTo(21, 11, 21, 17, 17, 17); c.closePath(); },
    link: (c) => { c.arc(8.5, 12, 3.5, 0, Math.PI * 2); c.moveTo(19, 12); c.arc(15.5, 12, 3.5, 0, Math.PI * 2); },
    spark: (c) => { c.moveTo(12, 4); c.bezierCurveTo(12.6, 9.6, 14.4, 11.4, 20, 12); c.bezierCurveTo(14.4, 12.6, 12.6, 14.4, 12, 20); c.bezierCurveTo(11.4, 14.4, 9.6, 12.6, 4, 12); c.bezierCurveTo(9.6, 11.4, 11.4, 9.6, 12, 4); }
  };

  /* ---------- projection + primitives ---------- */
  let W = 0, Hc = 0, dpr = 1, S = 1, cx = 0, cy = 0;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; Hc = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(Hc * dpr);
    S = Math.min(W * 0.4, Hc * 0.58);
    cx = W / 2; cy = Hc * 0.44;
  }
  let shiftY = 0;   // per-diagram vertical offset used by the transition
  const P = (x, y, z) => [cx + x * S, cy + shiftY + y * S * 0.52 - z * S];

  function poly(pts, fill, stroke = INK, w = 1.3) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
  }

  function arc(ox, oy, r, a0, a1, z, rev = false, n = 16) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = rev ? 1 - i / n : i / n;
      const a = a0 + (a1 - a0) * t;
      out.push(P(ox + Math.cos(a) * r, oy + Math.sin(a) * r, z));
    }
    return out;
  }

  function mix(a, b, t) {
    const pa = a.match(/\w\w/g).map((h) => parseInt(h, 16));
    const pb = b.match(/\w\w/g).map((h) => parseInt(h, 16));
    return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
  }

  function icon(fn, x, y, z, size, angle, color) {
    const [ix, iy] = P(x, y, z);
    const s = S * size / 24;
    ctx.save();
    ctx.translate(ix, iy);
    ctx.scale(s, s * 0.52);
    ctx.rotate(angle);
    ctx.translate(-12, -12);
    ctx.beginPath();
    fn(ctx);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5 / s;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  /* Each step's diagram is a layer in a stack. Z0 lifts or drops the
     whole layer; SOLID (0..1) fades it from a faint ghost to solid. */
  let Z0 = 0;
  let SOLID = 1;
  let LAYER_A = 1;   // layer opacity
  const strokeCol = () => `rgba(23,19,43,${(0.28 + 0.72 * SOLID).toFixed(3)})`;
  const fillA = () => LAYER_A * (0.3 + 0.7 * SOLID);

  /* a ring of blocks: o = {x, y, z, n, rOut, rIn, h (number|fn), rot, gap, lift(i), icons[], iconSize} */
  function ring(o) {
    const seg = (Math.PI * 2) / o.n;
    const gap = o.gap == null ? 2.4 * Math.PI / 180 : o.gap;
    const order = [...Array(o.n).keys()].sort((a, b) => Math.sin(o.rot + (a + 0.5) * seg) - Math.sin(o.rot + (b + 0.5) * seg));
    const stroke = strokeCol();
    ctx.globalAlpha = fillA();
    order.forEach((i) => {
      const a0 = o.rot + i * seg + gap / 2;
      const a1 = o.rot + (i + 1) * seg - gap / 2;
      const mid = (a0 + a1) / 2;
      const k = (o.lift ? o.lift(i) : 0) * SOLID;
      const h = typeof o.h === 'function' ? o.h(i) : o.h;
      const zb = Z0 + o.z + k * 0.18, zt = zb + h;
      const top = mix(C.top, C.hiTop, k), side = mix(C.side, C.hiSide, k), dark = mix(C.dark, C.hiDark, k);
      const cap = (a) => [
        P(o.x + Math.cos(a) * o.rIn, o.y + Math.sin(a) * o.rIn, zb), P(o.x + Math.cos(a) * o.rOut, o.y + Math.sin(a) * o.rOut, zb),
        P(o.x + Math.cos(a) * o.rOut, o.y + Math.sin(a) * o.rOut, zt), P(o.x + Math.cos(a) * o.rIn, o.y + Math.sin(a) * o.rIn, zt)];
      if (o.rIn > 0 && Math.sin(mid) < 0) poly([...arc(o.x, o.y, o.rIn, a0, a1, zb), ...arc(o.x, o.y, o.rIn, a0, a1, zt, true)], dark, stroke);
      if (gap > 0) { poly(cap(a0), dark, stroke); poly(cap(a1), dark, stroke); }
      if (Math.sin(mid) > -0.2) poly([...arc(o.x, o.y, o.rOut, a0, a1, zb), ...arc(o.x, o.y, o.rOut, a0, a1, zt, true)], side, stroke);
      poly([...arc(o.x, o.y, o.rOut, a0, a1, zt), ...arc(o.x, o.y, o.rIn, a0, a1, zt, true)], top, stroke);
      if (o.icons && SOLID > 0.05) {
        const r = (o.rIn + o.rOut) / 2;
        ctx.globalAlpha = LAYER_A * SOLID;
        icon(o.icons[i % o.icons.length], o.x + Math.cos(mid) * r, o.y + Math.sin(mid) * r, zt, o.iconSize || 0.15, mid + Math.PI / 2, mix(INK, ACCENT, k));
        ctx.globalAlpha = fillA();
      }
    });
  }

  /* a cylinder: o = {x, y, z, r, h, hi, fn (icon)} */
  function cylinder(o) {
    const stroke = strokeCol();
    ctx.globalAlpha = fillA();
    const k = (o.hi || 0) * SOLID;
    const zb = Z0 + o.z, zt = zb + o.h;
    poly([...arc(o.x, o.y, o.r, 0, Math.PI, zb, false, 24), ...arc(o.x, o.y, o.r, 0, Math.PI, zt, true, 24)], mix(C.side, C.hiSide, k), stroke);
    poly(arc(o.x, o.y, o.r, 0, Math.PI * 2, zt, false, 40), mix(C.top, C.hiTop, k), stroke);
    if (o.fn && SOLID > 0.05) {
      ctx.globalAlpha = LAYER_A * SOLID;
      icon(o.fn, o.x, o.y, zt, o.r * 0.9, 0, mix(INK, ACCENT, k));
    }
  }

  /* ---------- the six layers ---------- */
  const ICON12 = [I.clock, I.bars, I.target, I.pencil, I.monitor, I.mega, I.search, I.trend, I.dollar, I.leaf, I.grid, I.star];
  const TOOLS = [I.mail, I.chat, I.cal, I.cloud, I.link, I.bars];
  const pulse = (t, i, n, speed = 0.6) => {
    const p = ((t * speed) % n) - i;
    return Math.max(0, 1 - Math.abs(p) * 1.4) ** 1.5;
  };

  const LAYERS = [
    // 01 – twelve channels, one lights up after another
    (t, rot) => ring({x: 0, y: 0, z: 0, n: 12, rOut: 1, rIn: 0.6, h: 0.24, rot, icons: ICON12, lift: (i) => pulse(t, i, 12, 1.4)}),
    // 02 – one connected ring of tools on a base of systems
    (t, rot) => {
      [[0, -0.5], [-0.55, -0.15], [0.55, -0.15], [-0.4, 0.42], [0.4, 0.42]].forEach(([x, y]) => cylinder({x, y, z: -0.2, r: 0.3, h: 0.14}));
      ring({x: 0, y: 0, z: 0, n: 6, rOut: 1, rIn: 0.42, h: 0.24, rot: rot * 0.6, gap: 0, icons: TOOLS, iconSize: 0.22, lift: (i) => pulse(t, i, 6, 0.9) * 0.8});
    },
    // 03 – launch: stepped tiers with the campaign on top
    (t) => {
      const bob = (i) => (reduce.matches ? 0 : Math.max(0, Math.sin(t * 2 - i * 0.9)) * 0.04);
      ring({x: 0, y: 0, z: -0.04, n: 10, rOut: 1, rIn: 0.72, h: 0.18, rot: -t * 0.1, icons: [I.mail, I.chat, I.search, I.mega, I.monitor], iconSize: 0.1});
      ring({x: 0, y: 0, z: 0.14 + bob(1), n: 8, rOut: 0.68, rIn: 0.44, h: 0.16, rot: t * 0.15, icons: [I.trend, I.target, I.star, I.bars], iconSize: 0.09});
      cylinder({x: 0, y: 0, z: 0.3 + bob(2), r: 0.4, h: 0.18, hi: 1, fn: I.mega});
    },
    // 04 – measure: a round bar chart that keeps updating
    (t, rot) => {
      ring({x: 0, y: 0, z: -0.04, n: 1, rOut: 1.02, rIn: 0.55, h: 0.07, rot: 0, gap: 0});
      ring({x: 0, y: 0, z: 0.03, n: 16, rOut: 0.98, rIn: 0.74, rot: rot * 0.5, gap: 5 * Math.PI / 180,
        h: (i) => 0.06 + (0.5 + 0.5 * Math.sin(t * 1.3 + i * 0.8)) * 0.36 * (0.4 + (i % 5) / 6)});
      cylinder({x: 0, y: 0, z: 0.03, r: 0.4, h: 0.12, hi: 0.6, fn: I.bars});
    },
    // 05 – AI core: a glowing centre that the blocks report into
    (t, rot) => {
      if (SOLID > 0.3) {
        for (let k = 0; k < 3; k++) {
          const p = (t * 0.5 + k / 3) % 1;
          ctx.globalAlpha = (1 - p) * 0.45 * LAYER_A * SOLID;
          poly(arc(0, 0, 0.45 + p * 0.9, 0, Math.PI * 2, Z0 - 0.02, false, 48), null, ACCENT, 1.4);
        }
      }
      ring({x: 0, y: 0, z: 0, n: 8, rOut: 1, rIn: 0.66, h: 0.2, rot: -rot, icons: [I.search, I.chat, I.pencil, I.trend, I.target, I.mail, I.bars, I.leaf], iconSize: 0.13, lift: (i) => pulse(t, i, 8, 1.6) * 0.6});
      cylinder({x: 0, y: 0, z: 0.04 + (reduce.matches ? 0 : Math.sin(t * 2) * 0.025), r: 0.36, h: 0.26, hi: 1, fn: I.spark});
    },
    // 06 – scale: the system repeats in new markets
    (t, rot) => {
      [[-0.58, -0.5], [0.58, -0.5], [-0.58, 0.56], [0.58, 0.56]].forEach(([x, y], i) =>
        ring({x, y, z: 0, n: 6, rOut: 0.46, rIn: 0.19, h: 0.15, rot: rot + i, gap: 0, lift: () => (i === 3 ? 0.85 : 0)}));
      cylinder({x: 0, y: 0.02, z: 0, r: 0.22, h: 0.32, hi: 1, fn: I.trend});
    }
  ];

  /* ---------- scroll position -> continuous step progress ---------- */
  const GAPZ = 0.36;        // vertical spacing between stacked layers
  let progress = 0;         // smoothed, e.g. 1.4 = between step 2 and 3
  let target = 0;

  function measure() {
    const mid = window.innerHeight / 2;
    const centers = steps.map((s) => { const r = s.getBoundingClientRect(); return r.top + r.height / 2; });
    let p = 0;
    if (mid <= centers[0]) p = 0;
    else if (mid >= centers[centers.length - 1]) p = centers.length - 1;
    else {
      for (let i = 0; i < centers.length - 1; i++) {
        if (mid >= centers[i] && mid <= centers[i + 1]) { p = i + (mid - centers[i]) / (centers[i + 1] - centers[i]); break; }
      }
    }
    // hold each layer for a moment around its step, then move
    const base = Math.floor(p), f = p - base;
    const hold = 0.22;
    const g = f < hold ? 0 : f > 1 - hold ? 1 : (f - hold) / (1 - 2 * hold);
    target = base + g;

    const act = Math.round(target);
    steps.forEach((s, i) => s.classList.toggle('is-active', i === act));

    if (header) {
      const r = section.getBoundingClientRect();
      const hh = header.offsetHeight || 70;
      header.classList.toggle('on-light', r.top < hh * 0.6 && r.bottom > hh * 0.6);
    }
  }

  function draw(now) {
    const t = reduce.matches ? 0 : now / 1000;
    const rot = -Math.PI / 2 + t * 0.12;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, Hc);
    shiftY = 0;
    // deepest first so nearer layers paint over them
    for (let i = LAYERS.length - 1; i >= 0; i--) {
      const d = i - progress;                // >0 below the current one, <0 already passed
      if (d > 2.3 || d < -1) continue;
      if (d >= 0) {
        Z0 = -d * GAPZ;
        SOLID = Math.max(0, 1 - d);
        LAYER_A = d <= 1 ? 1 - d * 0.55 : Math.max(0, 0.45 - (d - 1) * 0.32);
      } else {
        Z0 = -d * GAPZ * 1.6;                // rises away
        SOLID = 1;
        LAYER_A = Math.max(0, 1 + d * 1.8);  // and fades out
      }
      if (LAYER_A <= 0.01) continue;
      LAYERS[i](t, rot);
    }
    ctx.globalAlpha = 1;
    Z0 = 0; SOLID = 1; LAYER_A = 1;
  }

  let running = false;
  let last = performance.now();
  function loop(now) {
    if (!running) return;
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    measure();
    progress += (target - progress) * (reduce.matches ? 1 : 1 - Math.pow(0.0025, dt));
    if (Math.abs(target - progress) < 0.0005) progress = target;
    draw(now);
  }

  new ResizeObserver(() => { resize(); draw(performance.now()); }).observe(canvas);
  resize();
  steps[0] && steps[0].classList.add('is-active');
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
    if (!entry.isIntersecting) {
      running = false;
      if (header) header.classList.remove('on-light');
    }
  }).observe(section);
})();
