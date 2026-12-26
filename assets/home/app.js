/* ==========================================================================
   Yang Li Homepage Controller
   1. Full-page Living Physical Multi-Agent Decision Field (Potential Contours +
      Autonomous Trajectories + Dynamic Hypergraph Simplices + CBF Halos)
   2. Fancy Branching Academic & Career Trajectory (Dual Appointment Fork)
   3. Dual Theme (Obsidian Telemetry <-> Editorial Paper), Bilingual, Lightbox,
      Expandable Papers, Bento Media & Cmd+K Palette
   ========================================================================== */
(() => {
  'use strict';

  const html = document.documentElement;
  const byId = (id) => document.getElementById(id);
  const isZh = () => html.lang.startsWith('zh');

  const toastEl = byId('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2100);
  }

  // ========================================================================
  // 1. FULL-PAGE PHYSICAL MULTI-AGENT DECISION FIELD BACKGROUND
  //    Visual motifs tied directly to Yang Li's research:
  //    - Drifting physical potential/value contours (continuous state space)
  //    - Multi-agent steering trajectories with smooth fading motion ribbons
  //    - Dynamic 3-body Hypergraph simplices (HOLA)
  //    - Dashed CBF safety clearance rings when physical agents approach
  //    - Subtle click wave ripple & polite cursor flanking response
  // ========================================================================
  const bgCanvas = byId('bg-field');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (bgCanvas && bgCanvas.getContext) {
    const ctx = bgCanvas.getContext('2d');
    const { sin, cos, PI, hypot, atan2, min, max } = Math;
    const TAU = PI * 2;
    let W = 0, H = 0, dpr = 1;

    const pointer = { x: -999, y: -999, active: false };
    const ripples = [];
    const N = 14;
    const agents = Array.from({ length: N }, (_, i) => ({
      x: ((i * 197 + 120) % 1200),
      y: ((i * 151 + 90) % 800),
      vx: cos(i * 1.3) * 26,
      vy: sin(i * 1.7) * 26,
      role: i % 3, // 0: Decision Blue, 1: Embodied Orange, 2: Lab Emerald
      trail: [],
    }));

    function resizeBg() {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = min(1.75, window.devicePixelRatio || 1);
      bgCanvas.width = Math.round(W * dpr);
      bgCanvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      agents.forEach((a) => {
        a.x = min(max(a.x, 30), W - 30);
        a.y = min(max(a.y, 30), H - 30);
      });
    }
    resizeBg();
    window.addEventListener('resize', resizeBg);

    window.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }, { passive: true });
    window.addEventListener('pointerleave', () => { pointer.active = false; });
    window.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a, input, .roadmap-plate, .pub-row')) return;
      ripples.push({ x: e.clientX, y: e.clientY, r: 10, life: 1 });
      if (ripples.length > 4) ripples.shift();
    }, { passive: true });

    let t = 0;
    let last = 0;

    function drawPotentialWells(paper, scrollFrac) {
      // Three slowly drifting topographic potential/value-field wells
      const wells = [
        { x: W * 0.16 + sin(t * 0.18) * 34, y: H * 0.24 - scrollFrac * 80 + cos(t * 0.15) * 24, r: 220, col: paper ? '34,87,230' : '82,142,255' },
        { x: W * 0.85 + cos(t * 0.14) * 38, y: H * 0.56 - scrollFrac * 55 + sin(t * 0.19) * 28, r: 250, col: paper ? '217,87,24' : '255,133,52' },
        { x: W * 0.52 + sin(t * 0.12) * 42, y: H * 0.88 - scrollFrac * 95 + cos(t * 0.16) * 22, r: 230, col: paper ? '12,138,98' : '25,195,141' },
      ];

      wells.forEach((w) => {
        for (let k = 1; k <= 4; k++) {
          const rad = (w.r / 4) * k + sin(t * 0.5 + k) * 5;
          ctx.beginPath();
          ctx.ellipse(w.x, w.y, rad * 1.18, rad * 0.82, 0.25, 0, TAU);
          ctx.strokeStyle = `rgba(${w.col}, ${paper ? (0.068 - k * 0.012).toFixed(3) : (0.082 - k * 0.015).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });

      // Subtle engineering coordinate ticks in outer margins
      const step = 72;
      ctx.strokeStyle = paper ? 'rgba(21,25,33,0.045)' : 'rgba(148,163,184,0.055)';
      ctx.lineWidth = 1;
      for (let x = step; x < W; x += step) {
        for (let y = step; y < H; y += step) {
          ctx.beginPath();
          ctx.moveTo(x - 2.5, y); ctx.lineTo(x + 2.5, y);
          ctx.moveTo(x, y - 2.5); ctx.lineTo(x, y + 2.5);
          ctx.stroke();
        }
      }
    }

    function stepAgents(dt) {
      const margin = 46;
      for (let i = 0; i < N; i++) {
        const a = agents[i];
        let fx = sin(t * 0.35 + i) * 7;
        let fy = cos(t * 0.28 + i * 1.2) * 7;

        // Inter-agent CBF repulsion + soft teaming cohesion
        for (let j = 0; j < N; j++) {
          if (i === j) continue;
          const b = agents[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d = hypot(dx, dy) || 1;
          if (d < 88) {
            const rep = ((88 - d) / 88) * 58;
            fx -= (dx / d) * rep;
            fy -= (dy / d) * rep;
          } else if (d < 240) {
            fx += (dx / d) * 3.8;
            fy += (dy / d) * 3.8;
          }
        }

        // Polite flanking swirl around user's cursor (open-teaming standoff)
        if (pointer.active) {
          const dx = pointer.x - a.x, dy = pointer.y - a.y;
          const d = hypot(dx, dy) || 1;
          if (d < 210) {
            const tangent = 34 * (1 - d / 210);
            const radial = d < 92 ? -((92 - d) / 92) * 78 : 10;
            fx += (-dy / d) * tangent + (dx / d) * radial;
            fy += (dx / d) * tangent + (dy / d) * radial;
          }
        }

        // Gentle wall containment
        if (a.x < margin) fx += (margin - a.x) * 1.4;
        if (a.x > W - margin) fx -= (a.x - (W - margin)) * 1.4;
        if (a.y < margin) fy += (margin - a.y) * 1.4;
        if (a.y > H - margin) fy -= (a.y - (H - margin)) * 1.4;

        a.vx = (a.vx + fx * dt) * (1 - 0.55 * dt);
        a.vy = (a.vy + fy * dt) * (1 - 0.55 * dt);
        const spd = hypot(a.vx, a.vy);
        if (spd > 44) { a.vx = (a.vx / spd) * 44; a.vy = (a.vy / spd) * 44; }
        if (spd < 14) { a.vx *= 1.06; a.vy *= 1.06; }

        a.x += a.vx * dt;
        a.y += a.vy * dt;

        if (t % 0.07 < dt) {
          a.trail.push({ x: a.x, y: a.y });
          if (a.trail.length > 20) a.trail.shift();
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].r += dt * 155;
        ripples[i].life -= dt * 0.9;
        if (ripples[i].life <= 0) ripples.splice(i, 1);
      }
    }

    function renderBg(now) {
      if (!reducedMotion.matches) requestAnimationFrame(renderBg);
      if (document.hidden) { last = now; return; }
      const dt = last ? min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      t += dt;

      if (!reducedMotion.matches) stepAgents(dt);

      const paper = html.dataset.theme === 'paper';
      const maxScroll = max(1, document.documentElement.scrollHeight - H);
      const scrollFrac = clamp(window.scrollY / maxScroll, 0, 1);
      const rgb = paper
        ? ['34,87,230', '217,87,24', '12,138,98']
        : ['82,142,255', '255,133,52', '25,195,141'];

      ctx.clearRect(0, 0, W, H);
      drawPotentialWells(paper, scrollFrac);

      // Click measurement ripples
      ripples.forEach((rp) => {
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, TAU);
        ctx.strokeStyle = `rgba(${rgb[0]}, ${(rp.life * (paper ? 0.22 : 0.28)).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });

      // Dynamic Hypergraph Simplices (3-body translucent triangles) + Pairwise Coordination Links
      const linkDist = 235;
      for (let i = 0; i < N; i++) {
        const close = [];
        for (let j = i + 1; j < N; j++) {
          const d = hypot(agents[i].x - agents[j].x, agents[i].y - agents[j].y);
          if (d < linkDist) {
            close.push({ j, d });
            const alpha = (1 - d / linkDist) * (paper ? 0.14 : 0.2);
            ctx.beginPath();
            ctx.moveTo(agents[i].x, agents[i].y);
            ctx.lineTo(agents[j].x, agents[j].y);
            ctx.strokeStyle = `rgba(${rgb[agents[i].role]}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            // CBF Safety Clearance Halo when two physical agents pass close
            if (d < 110) {
              const haloAlpha = (1 - d / 110) * (paper ? 0.18 : 0.26);
              ctx.save();
              ctx.setLineDash([3, 4]);
              ctx.strokeStyle = `rgba(${rgb[1]}, ${haloAlpha.toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.beginPath(); ctx.arc(agents[i].x, agents[i].y, 20, 0, TAU); ctx.stroke();
              ctx.beginPath(); ctx.arc(agents[j].x, agents[j].y, 20, 0, TAU); ctx.stroke();
              ctx.restore();
            }
          }
        }
        // Form a translucent 3-agent Hypergraph triangle if 2 neighbors are also linked
        if (close.length >= 2) {
          const a2 = agents[close[0].j], a3 = agents[close[1].j];
          if (hypot(a2.x - a3.x, a2.y - a3.y) < linkDist) {
            ctx.beginPath();
            ctx.moveTo(agents[i].x, agents[i].y);
            ctx.lineTo(a2.x, a2.y);
            ctx.lineTo(a3.x, a3.y);
            ctx.closePath();
            ctx.fillStyle = `rgba(${rgb[agents[i].role]}, ${paper ? '0.026' : '0.036'})`;
            ctx.fill();
          }
        }
      }

      // Draw Fading Kinematic Trails + Directional Agent Glyphs
      agents.forEach((a) => {
        const c = rgb[a.role];
        if (a.trail.length > 1) {
          for (let k = 1; k < a.trail.length; k++) {
            const al = (k / a.trail.length) * (paper ? 0.16 : 0.24);
            ctx.beginPath();
            ctx.moveTo(a.trail[k - 1].x, a.trail[k - 1].y);
            ctx.lineTo(a.trail[k].x, a.trail[k].y);
            ctx.strokeStyle = `rgba(${c}, ${al.toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.stroke();
          }
        }

        const heading = atan2(a.vy, a.vx);
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(heading);
        // Tiny directional drone/agent arrow glyph
        ctx.beginPath();
        ctx.moveTo(6, 0);
        ctx.lineTo(-4, -3.5);
        ctx.lineTo(-2.2, 0);
        ctx.lineTo(-4, 3.5);
        ctx.closePath();
        ctx.fillStyle = `rgba(${c}, ${paper ? '0.45' : '0.62'})`;
        ctx.fill();
        ctx.restore();
      });
    }

    function clamp(v, lo, hi) { return max(lo, min(hi, v)); }
    requestAnimationFrame(renderBg);
  }

  // ========================================================================
  // 2. Fancy Branching Career Trajectory (with Roles & Dual Appointment Fork)
  // ========================================================================
  const journeyData = {
    sjtu: {
      en: '<span><b>Tenure-Track Assistant Professor</b> · <a href="https://jhc.sjtu.edu.cn/about/overview/" target="_blank" rel="noopener">John Hopcroft Center</a>, School of Computer Science, Shanghai Jiao Tong University.</span><span class="c-loc">2026.01 – PRESENT · SHANGHAI</span>',
      zh: '<span><b>长聘教轨助理教授</b> · 上海交通大学计算机学院<a href="https://jhc.sjtu.edu.cn/about/overview/" target="_blank" rel="noopener">约翰·霍普克罗夫特计算机科学中心</a>。</span><span class="c-loc">2026年1月 – 至今 · 上海</span>',
    },
    shailab: {
      en: '<span><b>Joint Researcher</b> · Physical Intelligence Center, Shanghai AI Laboratory. Lead LabOS team.</span><span class="c-loc">2026.11 – PRESENT · SHANGHAI</span>',
      zh: '<span><b>双聘研究员</b> · 上海人工智能实验室物理智能中心，担任 LabOS 团队负责人。</span><span class="c-loc">2026年11月 – 至今 · 上海</span>',
    },
    huawei: {
      en: '<span><b>Research Scientist</b> · Agent Team, Huawei London Research Center. Multi-agent decision making, zero-shot coordination &amp; real-world agent systems.</span><span class="c-loc">2025.04 – 2025.12 · LONDON, UK</span>',
      zh: '<span><b>研究科学家</b> · 华为伦敦研究中心 Agent 团队，从事多智能体决策、零样本协作与智能体系统研究。</span><span class="c-loc">2025年4月 – 2025年12月 · 伦敦</span>',
    },
    uom: {
      en: '<span><b>Ph.D. in Computer Science</b> · University of Manchester. Supervised by <a href="https://scholar.google.com/citations?user=GqryWPsAAAAJ&hl" target="_blank" rel="noopener">Dr. Wei Pan</a> &amp; co-supervised by <a href="https://scholar.google.co.uk/citations?user=NyoHewcAAAAJ&hl=en" target="_blank" rel="noopener">Prof. Angelo Cangelosi</a>.</span><span class="c-loc">2022.09 – 2025.06 · MANCHESTER, UK</span>',
      zh: '<span><b>计算机科学博士</b> · 曼彻斯特大学（导师：Wei Pan，联合导师：Angelo Cangelosi）。</span><span class="c-loc">2022年9月 – 2025年6月 · 曼彻斯特</span>',
    },
    ucas: {
      en: '<span><b>M.Eng. in Info &amp; Comm Engineering</b> · UCAS with joint training at <a href="https://www.shanghaitech.edu.cn/" target="_blank" rel="noopener">ShanghaiTech University</a> (<a href="https://scholar.google.com/citations?user=wIE1tY4AAAAJ&hl=en" target="_blank" rel="noopener">Prof. Jun Wang</a> &amp; <a href="https://scholar.google.com/citations?user=dC5WplwAAAAJ&hl=zh-CN" target="_blank" rel="noopener">Prof. Yang Yang</a>).</span><span class="c-loc">2019.09 – 2022.06 · SHANGHAI, CN</span>',
      zh: '<span><b>信息与通信工程硕士</b> · 中国科学院大学，上海科技大学联合培养（导师：汪军、杨旸）。</span><span class="c-loc">2019年9月 – 2022年6月 · 上海</span>',
    },
    dut: {
      en: '<span><b>B.Eng. in Digital Media Technology</b> · Dalian University of Technology.</span><span class="c-loc">2015.09 – 2019.06 · DALIAN, CN</span>',
      zh: '<span><b>数字媒体技术工学学士</b> · 大连理工大学。</span><span class="c-loc">2015年9月 – 2019年6月 · 大连</span>',
    },
  };

  let activeStop = 'sjtu';
  const journeyDetailEl = byId('journey-detail');
  const careerNodes = Array.from(document.querySelectorAll('.c-node[data-stop]'));
  function renderJourney() {
    careerNodes.forEach((b) => b.classList.toggle('active', b.dataset.stop === activeStop));
    journeyDetailEl.innerHTML = isZh() ? journeyData[activeStop].zh : journeyData[activeStop].en;
  }
  careerNodes.forEach((btn) => {
    const activate = () => { activeStop = btn.dataset.stop; renderJourney(); };
    btn.addEventListener('click', activate);
    btn.addEventListener('mouseenter', activate);
  });

  // ========================================================================
  // 3. Dual Theme (Follow System + Manual Dark/Paper) & Bilingual Engine
  // ========================================================================
  const themeBtn = byId('theme-toggle');
  const themeLabel = byId('theme-label');
  const themeIcon = byId('theme-icon');
  const sunSvg = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/>';
  const moonSvg = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>';
  const autoSvg = '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none"/>';
  const colorSchemeMQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  let themeMode = 'system'; // 'system' | 'dark' | 'paper'

  function resolveTheme(mode) {
    if (mode === 'dark' || mode === 'paper') return mode;
    return (colorSchemeMQ && !colorSchemeMQ.matches) ? 'paper' : 'dark';
  }

  function applyThemeMode(mode) {
    themeMode = (mode === 'dark' || mode === 'paper' || mode === 'system') ? mode : 'system';
    const resolved = resolveTheme(themeMode);
    html.dataset.theme = resolved;
    html.dataset.themeMode = themeMode;
    if (themeMode === 'system') {
      themeIcon.innerHTML = autoSvg;
      themeLabel.textContent = isZh() ? '跟随系统' : 'Auto';
      themeBtn.title = isZh() ? '当前：跟随系统主题（点击切换手动暗黑）' : 'Theme: System (click for Dark)';
    } else if (themeMode === 'dark') {
      themeIcon.innerHTML = moonSvg;
      themeLabel.textContent = isZh() ? '暗黑' : 'Dark';
      themeBtn.title = isZh() ? '当前：手动暗黑（点击切换暖白）' : 'Theme: Dark (click for Paper)';
    } else {
      themeIcon.innerHTML = sunSvg;
      themeLabel.textContent = isZh() ? '暖白' : 'Paper';
      themeBtn.title = isZh() ? '当前：手动暖白（点击切回跟随系统）' : 'Theme: Paper (click for System)';
    }
    try {
      localStorage.setItem('physicalma-theme-mode', themeMode);
      localStorage.setItem('physicalma-theme', resolved);
      localStorage.setItem('theme', themeMode === 'system' ? 'system' : (themeMode === 'paper' ? 'light' : 'dark'));
    } catch (_) {}
  }

  themeBtn.addEventListener('click', () => {
    const next = themeMode === 'system' ? 'dark' : (themeMode === 'dark' ? 'paper' : 'system');
    applyThemeMode(next);
    const resolved = resolveTheme(next);
    if (next === 'system') {
      showToast(isZh()
        ? `已设为跟随系统（当前：${resolved === 'paper' ? '暖白' : '暗黑'}）`
        : `Theme: Follow System (${resolved === 'paper' ? 'Paper' : 'Dark'})`);
    } else if (next === 'dark') {
      showToast(isZh() ? '已手动切换至暗黑主题' : 'Manual theme: Obsidian Dark');
    } else {
      showToast(isZh() ? '已手动切换至暖白纸感主题' : 'Manual theme: Editorial Paper');
    }
  });

  if (colorSchemeMQ) {
    const onSchemeChange = () => { if (themeMode === 'system') applyThemeMode('system'); };
    if (colorSchemeMQ.addEventListener) colorSchemeMQ.addEventListener('change', onSchemeChange);
    else if (colorSchemeMQ.addListener) colorSchemeMQ.addListener(onSchemeChange);
  }

  const langBtn = byId('lang-toggle');
  const translatables = Array.from(document.querySelectorAll('[data-zh]'));
  translatables.forEach((el) => { el.dataset.enHtml = el.innerHTML; });

  function applyLang(zh) {
    html.lang = zh ? 'zh-CN' : 'en';
    langBtn.textContent = zh ? 'EN' : '中文';
    translatables.forEach((el) => {
      if (el.id === 'theme-label') return;
      el.innerHTML = zh ? el.dataset.zh : el.dataset.enHtml;
    });
    applyThemeMode(themeMode);
    renderJourney();
    syncVideoLabels();
    byId('cmd-input').placeholder = zh
      ? '搜索论文、放大路线图、切换主题、复制邮箱…'
      : 'Search papers, expand roadmap, toggle theme…';
    try { localStorage.setItem('physicalma-lang', zh ? 'zh' : 'en'); } catch (_) {}
  }
  langBtn.addEventListener('click', () => applyLang(!isZh()));

  // Mobile nav
  const menuBtn = byId('mobile-menu-btn');
  const siteNav = byId('site-nav');
  menuBtn.addEventListener('click', () => {
    const open = !siteNav.classList.contains('open');
    siteNav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  siteNav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => siteNav.classList.remove('open')));

  // ========================================================================
  // 4. Roadmap Lightbox, Bento Media & Publications Filter + Expandable TL;DR
  // ========================================================================
  const lightbox = byId('roadmap-lightbox');
  const lightboxImg = byId('lightbox-img');
  const roadmapImg = byId('roadmap-img');
  const roadmapFigure = byId('roadmap-figure');
  const openLightbox = () => { if (!roadmapImg || !lightbox) return; lightboxImg.src = roadmapImg.src; lightbox.classList.add('open'); };
  const closeLightbox = () => { if (lightbox) lightbox.classList.remove('open'); };

  const roadmapPlate = byId('roadmap-plate');
  const roadmapExpand = byId('roadmap-expand');
  const lightboxClose = byId('lightbox-close');
  if (roadmapPlate) {
    roadmapPlate.addEventListener('click', openLightbox);
    roadmapPlate.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(); } });
  }
  if (roadmapExpand) roadmapExpand.addEventListener('click', openLightbox);
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  const videoControllers = [];
  function syncVideoLabels() {
    videoControllers.forEach((fn) => fn());
  }
  document.querySelectorAll('.proof-card, .flagship-card').forEach((card) => {
    const vid = card.querySelector('video');
    const btn = card.querySelector('.video-toggle-btn');
    if (!vid || !btn) return;
    const syncLabel = () => {
      btn.textContent = vid.paused
        ? (isZh() ? '▶ 播放' : '▶ PLAY')
        : (isZh() ? '❚❚ 暂停' : '❚❚ PAUSE');
    };
    videoControllers.push(syncLabel);
    btn.addEventListener('click', () => {
      if (vid.paused) vid.play().then(syncLabel).catch(() => {});
      else { vid.pause(); syncLabel(); }
    });
    card.addEventListener('mouseenter', () => {
      if (vid.paused) vid.play().then(syncLabel).catch(() => {});
    });
    const swBtns = Array.from(card.querySelectorAll('.media-sw-btn'));
    swBtns.forEach((sw) => {
      sw.addEventListener('click', (e) => {
        e.stopPropagation();
        if (sw.classList.contains('active')) return;
        swBtns.forEach((b) => b.classList.remove('active'));
        sw.classList.add('active');
        const nextSrc = sw.dataset.videoSrc;
        const nextPoster = sw.dataset.videoPoster;
        if (nextPoster) vid.poster = nextPoster;
        const srcEl = vid.querySelector('source');
        if (srcEl && nextSrc) srcEl.src = nextSrc;
        else if (nextSrc) vid.src = nextSrc;
        vid.load();
        vid.play().then(syncLabel).catch(syncLabel);
      });
    });
  });

  const filterPills = Array.from(document.querySelectorAll('.filter-pill'));
  const pubRows = Array.from(document.querySelectorAll('.pub-row'));
  const proofCards = Array.from(document.querySelectorAll('.proof-card, .flagship-card'));

  function filterPublications(layer) {
    filterPills.forEach((p) => p.classList.toggle('active', p.dataset.filter === layer));
    pubRows.forEach((row) => {
      const layers = (row.dataset.layers || '').split(/\s+/);
      row.classList.toggle('hidden-row', layer !== 'all' && !layers.includes(layer));
    });
    proofCards.forEach((card) => {
      const layers = (card.dataset.layers || '').split(/\s+/);
      card.classList.toggle('dimmed', layer !== 'all' && !layers.includes(layer));
    });
  }

  filterPills.forEach((p) => p.addEventListener('click', () => filterPublications(p.dataset.filter)));
  document.querySelectorAll('[data-jump-layer]').forEach((el) => {
    el.addEventListener('click', () => filterPublications(el.dataset.jumpLayer));
  });

  pubRows.forEach((row) => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      row.classList.toggle('expanded');
    });
  });

  // Anti-Scraper Email Assembly (No raw '@' address stored in static HTML/JS!)
  const AT = String.fromCharCode(64);
  const assembleEmail = (u, d, t) => `${u}${AT}${d}.${t}`;
  const labEmail = () => assembleEmail('yang.li.cs', 'outlook', 'com');
  const sjtuEmail = () => assembleEmail('yang.li.cs', 'sjtu', 'edu.cn');

  function copyText(text) {
    const done = () => showToast(isZh() ? `已复制 ${text}` : `Copied ${text}`);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(done);
    else done();
  }

  document.querySelectorAll('[data-u][data-d][data-t]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(assembleEmail(btn.dataset.u, btn.dataset.d, btn.dataset.t));
    });
  });

  let selectedTrack = 'Multi-Agent Decision Foundations';
  const trackPills = Array.from(document.querySelectorAll('#track-pills .track-pill'));
  trackPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      trackPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      selectedTrack = pill.dataset.track;
    });
  });

  const applySendBtn = byId('apply-send-btn');
  if (applySendBtn) {
    applySendBtn.addEventListener('click', () => {
      window.location.href = `mailto:${labEmail()}?subject=${encodeURIComponent(`[Application] ${selectedTrack}`)}`;
    });
  }

  // ========================================================================
  // 5. Command Palette (Cmd+K)
  // ========================================================================
  const cmdBackdrop = byId('cmd-backdrop');
  const cmdInput = byId('cmd-input');
  const cmdResults = byId('cmd-results');
  let selectedIdx = 0, visibleCmds = [];

  function buildCommands() {
    const zh = isZh();
    const cmds = [];
    if (roadmapFigure && !roadmapFigure.hidden) {
      cmds.push({ group: zh ? '快捷操作' : 'Actions', label: zh ? '全屏查看研究路线图' : 'Expand Research Roadmap', meta: 'LIGHTBOX', run: openLightbox });
    }
    cmds.push(
      { group: zh ? '快捷操作' : 'Actions', label: zh ? '切换主题（跟随系统 → 暗黑 → 暖白）' : 'Cycle Theme (Auto → Dark → Paper)', meta: 'THEME', run: () => themeBtn.click() },
      { group: zh ? '快捷操作' : 'Actions', label: zh ? '主题：跟随系统自动切换' : 'Theme: Follow System (Auto)', meta: 'AUTO', run: () => { applyThemeMode('system'); showToast(zh ? '主题已设为跟随系统' : 'Theme: Follow System'); } },
      { group: zh ? '快捷操作' : 'Actions', label: zh ? '切换语言 (EN / 中文)' : 'Toggle Language (EN / 中文)', meta: 'LANG', run: () => langBtn.click() },
      { group: zh ? '快捷操作' : 'Actions', label: zh ? '复制实验室申请邮箱 (outlook dot com)' : 'Copy Lab Application Email (outlook dot com)', meta: 'COPY', run: () => copyText(labEmail()) },
      { group: zh ? '快捷操作' : 'Actions', label: zh ? '复制交大学术邮箱 (sjtu dot edu dot cn)' : 'Copy SJTU Academic Email (sjtu dot edu dot cn)', meta: 'COPY', run: () => copyText(sjtuEmail()) },
    );
    pubRows.forEach((row) => {
      const h4 = row.querySelector('h4');
      const a = row.querySelector('.pub-btn');
      const venueEl = row.querySelector('.venue-badge');
      const venue = venueEl ? venueEl.textContent : '';
      if (h4 && a) cmds.push({ group: zh ? '代表论文' : 'Papers', label: h4.textContent.trim(), meta: venue, run: () => window.open(a.href, '_blank') });
    });
    return cmds;
  }

  function renderCmdList(q = '') {
    const term = q.trim().toLowerCase();
    const all = buildCommands();
    visibleCmds = term ? all.filter((c) => `${c.label} ${c.meta}`.toLowerCase().includes(term)) : all;
    selectedIdx = 0;
    cmdResults.innerHTML = '';
    if (!visibleCmds.length) {
      cmdResults.innerHTML = `<div style="padding:16px;text-align:center;color:var(--muted);font-size:13px;">${isZh() ? '无匹配项' : 'No matches'}</div>`;
      return;
    }
    let lastG = null;
    visibleCmds.forEach((item, i) => {
      if (item.group !== lastG) {
        const g = document.createElement('div');
        g.className = 'cmd-group-label';
        g.textContent = item.group;
        cmdResults.appendChild(g);
        lastG = item.group;
      }
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `cmd-item${i === 0 ? ' selected' : ''}`;
      b.innerHTML = `<span>${item.label}</span><small>${item.meta}</small>`;
      b.addEventListener('click', () => { closeCmd(); item.run(); });
      b.addEventListener('mouseenter', () => { selectedIdx = i; highlightCmd(); });
      cmdResults.appendChild(b);
    });
  }
  const highlightCmd = () => cmdResults.querySelectorAll('.cmd-item').forEach((el, i) => el.classList.toggle('selected', i === selectedIdx));
  const openCmd = () => { cmdBackdrop.classList.add('open'); cmdInput.value = ''; renderCmdList(''); setTimeout(() => cmdInput.focus(), 10); };
  const closeCmd = () => cmdBackdrop.classList.remove('open');

  byId('cmd-trigger').addEventListener('click', openCmd);
  cmdBackdrop.addEventListener('click', (e) => { if (e.target === cmdBackdrop) closeCmd(); });
  cmdInput.addEventListener('input', () => renderCmdList(cmdInput.value));

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cmdBackdrop.classList.contains('open') ? closeCmd() : openCmd(); return; }
    if (e.key === 'Escape') { closeLightbox(); closeCmd(); return; }
    if (!cmdBackdrop.classList.contains('open')) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); selectedIdx = (selectedIdx + 1) % Math.max(1, visibleCmds.length); highlightCmd(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); selectedIdx = (selectedIdx - 1 + visibleCmds.length) % Math.max(1, visibleCmds.length); highlightCmd(); }
    else if (e.key === 'Enter' && visibleCmds[selectedIdx]) { e.preventDefault(); const c = visibleCmds[selectedIdx]; closeCmd(); c.run(); }
  });

  // Init (default: follow system theme unless user chose manual dark/paper)
  try {
    const savedMode = localStorage.getItem('physicalma-theme-mode');
    const jekyllTheme = localStorage.getItem('theme');
    let initMode = 'system';
    if (savedMode === 'system' || savedMode === 'dark' || savedMode === 'paper') {
      initMode = savedMode;
    } else if (jekyllTheme === 'dark' || jekyllTheme === 'light' || jekyllTheme === 'system') {
      initMode = jekyllTheme === 'light' ? 'paper' : jekyllTheme;
    }
    applyThemeMode(initMode);
    if (localStorage.getItem('physicalma-lang') === 'zh') applyLang(true);
    else renderJourney();
  } catch (_) {
    applyThemeMode('system'); renderJourney();
  }
})();
