/* ==========================================================================
   Shared Full-Page Physical Multi-Agent Decision Field Background
   Used across all site subpages (/people/, /news/, /publications/, /blog/...)
   ========================================================================== */
(() => {
  'use strict';

  const bgCanvas = document.getElementById('bg-field');
  if (!bgCanvas || !bgCanvas.getContext) return;

  const ctx = bgCanvas.getContext('2d');
  const html = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, PI, hypot, atan2, min, max } = Math;
  const TAU = PI * 2;
  const clamp = (v, lo, hi) => max(lo, min(hi, v));

  let W = 0, H = 0, dpr = 1;
  const pointer = { x: -999, y: -999, active: false };
  const N = 12;
  const agents = Array.from({ length: N }, (_, i) => ({
    x: (i * 197 + 120) % 1200,
    y: (i * 151 + 90) % 800,
    vx: cos(i * 1.3) * 24,
    vy: sin(i * 1.7) * 24,
    role: i % 3,
    trail: [],
  }));

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = min(1.75, window.devicePixelRatio || 1);
    bgCanvas.width = Math.round(W * dpr);
    bgCanvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    agents.forEach((a) => {
      a.x = clamp(a.x, 30, W - 30);
      a.y = clamp(a.y, 30, H - 30);
    });
  }
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  }, { passive: true });
  window.addEventListener('pointerleave', () => { pointer.active = false; });

  let t = 0, last = 0;

  function render(now) {
    if (!reducedMotion.matches) requestAnimationFrame(render);
    if (document.hidden) { last = now; return; }
    const dt = last ? min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    t += dt;

    const isDark = html.dataset.theme === 'dark';
    const rgb = isDark
      ? ['82,142,255', '255,133,52', '25,195,141']
      : ['34,87,230', '217,87,24', '12,138,98'];

    if (!reducedMotion.matches) {
      const margin = 46;
      for (let i = 0; i < N; i++) {
        const a = agents[i];
        let fx = sin(t * 0.35 + i) * 6;
        let fy = cos(t * 0.28 + i * 1.2) * 6;
        for (let j = 0; j < N; j++) {
          if (i === j) continue;
          const b = agents[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d = hypot(dx, dy) || 1;
          if (d < 88) {
            const rep = ((88 - d) / 88) * 54;
            fx -= (dx / d) * rep;
            fy -= (dy / d) * rep;
          } else if (d < 235) {
            fx += (dx / d) * 3.5;
            fy += (dy / d) * 3.5;
          }
        }
        if (pointer.active) {
          const dx = pointer.x - a.x, dy = pointer.y - a.y;
          const d = hypot(dx, dy) || 1;
          if (d < 190) {
            const tangent = 30 * (1 - d / 190);
            const radial = d < 88 ? -((88 - d) / 88) * 70 : 8;
            fx += (-dy / d) * tangent + (dx / d) * radial;
            fy += (dx / d) * tangent + (dy / d) * radial;
          }
        }
        if (a.x < margin) fx += (margin - a.x) * 1.3;
        if (a.x > W - margin) fx -= (a.x - (W - margin)) * 1.3;
        if (a.y < margin) fy += (margin - a.y) * 1.3;
        if (a.y > H - margin) fy -= (a.y - (H - margin)) * 1.3;
        a.vx = (a.vx + fx * dt) * (1 - 0.55 * dt);
        a.vy = (a.vy + fy * dt) * (1 - 0.55 * dt);
        const spd = hypot(a.vx, a.vy);
        if (spd > 40) { a.vx = (a.vx / spd) * 40; a.vy = (a.vy / spd) * 40; }
        if (spd < 12) { a.vx *= 1.05; a.vy *= 1.05; }
        a.x += a.vx * dt;
        a.y += a.vy * dt;
        if (t % 0.08 < dt) {
          a.trail.push({ x: a.x, y: a.y });
          if (a.trail.length > 16) a.trail.shift();
        }
      }
    }

    const maxScroll = max(1, document.documentElement.scrollHeight - H);
    const scrollFrac = clamp(window.scrollY / maxScroll, 0, 1);

    ctx.clearRect(0, 0, W, H);

    // Subtle topographic potential contours
    const wells = [
      { x: W * 0.16 + sin(t * 0.18) * 30, y: H * 0.24 - scrollFrac * 70, r: 210, col: rgb[0] },
      { x: W * 0.86 + cos(t * 0.14) * 32, y: H * 0.58 - scrollFrac * 50, r: 235, col: rgb[1] },
      { x: W * 0.52 + sin(t * 0.12) * 36, y: H * 0.88 - scrollFrac * 80, r: 215, col: rgb[2] },
    ];
    wells.forEach((w) => {
      for (let k = 1; k <= 4; k++) {
        const rad = (w.r / 4) * k + sin(t * 0.45 + k) * 4;
        ctx.beginPath();
        ctx.ellipse(w.x, w.y, rad * 1.18, rad * 0.82, 0.25, 0, TAU);
        ctx.strokeStyle = `rgba(${w.col}, ${isDark ? (0.07 - k * 0.013).toFixed(3) : (0.058 - k * 0.011).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    // Subtle coordinate ticks
    const step = 76;
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.048)' : 'rgba(21,25,33,0.038)';
    ctx.lineWidth = 1;
    for (let x = step; x < W; x += step) {
      for (let y = step; y < H; y += step) {
        ctx.beginPath();
        ctx.moveTo(x - 2.5, y); ctx.lineTo(x + 2.5, y);
        ctx.moveTo(x, y - 2.5); ctx.lineTo(x, y + 2.5);
        ctx.stroke();
      }
    }

    // Dynamic hypergraph simplices & coordination edges
    const linkDist = 225;
    for (let i = 0; i < N; i++) {
      const close = [];
      for (let j = i + 1; j < N; j++) {
        const d = hypot(agents[i].x - agents[j].x, agents[i].y - agents[j].y);
        if (d < linkDist) {
          close.push({ j, d });
          const alpha = (1 - d / linkDist) * (isDark ? 0.17 : 0.12);
          ctx.beginPath();
          ctx.moveTo(agents[i].x, agents[i].y);
          ctx.lineTo(agents[j].x, agents[j].y);
          ctx.strokeStyle = `rgba(${rgb[agents[i].role]}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      if (close.length >= 2) {
        const a2 = agents[close[0].j], a3 = agents[close[1].j];
        if (hypot(a2.x - a3.x, a2.y - a3.y) < linkDist) {
          ctx.beginPath();
          ctx.moveTo(agents[i].x, agents[i].y);
          ctx.lineTo(a2.x, a2.y);
          ctx.lineTo(a3.x, a3.y);
          ctx.closePath();
          ctx.fillStyle = `rgba(${rgb[agents[i].role]}, ${isDark ? '0.03' : '0.022'})`;
          ctx.fill();
        }
      }
    }

    // Agent trails & directional glyphs
    agents.forEach((a) => {
      const c = rgb[a.role];
      for (let k = 1; k < a.trail.length; k++) {
        const al = (k / a.trail.length) * (isDark ? 0.2 : 0.14);
        ctx.beginPath();
        ctx.moveTo(a.trail[k - 1].x, a.trail[k - 1].y);
        ctx.lineTo(a.trail[k].x, a.trail[k].y);
        ctx.strokeStyle = `rgba(${c}, ${al.toFixed(3)})`;
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(atan2(a.vy, a.vx));
      ctx.beginPath();
      ctx.moveTo(5.5, 0); ctx.lineTo(-3.8, -3.2); ctx.lineTo(-2, 0); ctx.lineTo(-3.8, 3.2);
      ctx.closePath();
      ctx.fillStyle = `rgba(${c}, ${isDark ? '0.52' : '0.38'})`;
      ctx.fill();
      ctx.restore();
    });
  }

  requestAnimationFrame(render);
})();
