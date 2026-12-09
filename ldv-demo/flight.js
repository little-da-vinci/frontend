/*
 * Little Da Vinci — demo v4: máy bay mẫu B (nhìn ngang) + pager theo chặng.
 *
 * <section data-stage data-park="...">:
 *   logo    máy bay nằm trong logo (chặng 1), chưa hiện
 *   tr / tl đậu góc trên phải / trái (<div class="pad" data-pad>)
 *   cabin   chặng phóng to vào thân máy bay (chặng 4)
 *   runway  đường băng (chặng 7)
 *
 * Mỗi lần chuyển chặng: máy bay lượn XUỐNG rồi lượn LÊN thành một đường cong
 * duy nhất, rời màn hình về phía chỗ đậu kế tiếp rồi vào lại từ phía kia.
 * Mũi máy bay nghiêng nhẹ theo đường bay, quay đầu khi đổi hướng.
 */
(() => {
  'use strict';

  const sections = Array.from(document.querySelectorAll('[data-stage]'));
  if (!sections.length) return;
  const N = sections.length;
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduce = () => reduceMQ.matches;
  const parkOf = i => sections[i].getAttribute('data-park') || 'tr';

  // Như đã thống nhất: chỗ đậu góc phải → máy bay vào từ mép phải; góc trái,
  // đường băng, logo → vào từ mép trái. Khi rời chặng, máy bay bay về phía mép
  // mà nó sẽ xuất hiện ở chặng kế tiếp (EXIT = ENTRY của chặng đến).
  const ENTRY = { logo: 'left', tr: 'right', tl: 'left', runway: 'left' };
  const EXIT = ENTRY;
  const FACE = { logo: 1, tr: -1, tl: 1, runway: 1, cabin: 1 };   // 1 = mũi sang phải; đậu theo hướng vừa bay vào

  const TAKEOFF_MS = 1300;
  const LANDING_MS = 1700;
  const ZOOMIN_MS = 1200;
  const REVEAL_MS = 850;
  const ZOOMOUT_MS = 700;
  const ZLAND_MS = 1600;
  const SETTLE_MS = 140;
  const ZOOM_MAX = 15;

  const PLANE_SVG = '<svg viewBox="2 2 198 116"><path d="M160 94 C136 64 88 20 14 12 Q27.4 19.7 26 35 Q41.2 40.1 43 56 Q57.9 58.4 62 73 Q77.2 72.5 84 86 Q96.6 83.6 104 94 L130 98 Z" fill="#CAF200" stroke="#17112D" stroke-width="1.6" stroke-linejoin="round"/><path d="M20.6 12.8 L26 35 M55.3 20.7 L43 56 M87.2 34.0 L62 73 M112.8 49.6 L84 86 M133.0 65.6 L104 94 M150.4 94.5 L126.9 70.6 L93.3 46.1 L50.3 26.7 L30.4 21.4" stroke="#17112D" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".85"/><path d="M22 97 L10 70 Q10 67 14 67 L22 67 L54 91 Z" fill="#CAF200" stroke="#17112D" stroke-width="1.6" stroke-linejoin="round"/><path d="M20 97 C32 92 48 90 66 90 L158 90 C176 90 190 95 196 102 C190 109 176 113 158 113 L72 113 C52 113 34 108 20 101 Z" fill="#fff" stroke="#17112D" stroke-width="1.6" stroke-linejoin="round"/><path d="M30 104.5 C60 107 120 106.5 192 104.6 L191 107 C120 109 60 109.5 33 107 Z" fill="#CAF200"/><path d="M30 101 L8 106 Q6 108 9 108 L22 108 L50 104 Z" fill="#CAF200" stroke="#17112D" stroke-width="1.6" stroke-linejoin="round"/><g fill="#17112D"><rect x="74" y="96.5" width="5" height="6.5" rx="2.5"/><rect x="83" y="96.5" width="5" height="6.5" rx="2.5"/><rect x="92" y="96.5" width="5" height="6.5" rx="2.5"/><rect x="101" y="96.5" width="5" height="6.5" rx="2.5"/><rect x="110" y="96.5" width="5" height="6.5" rx="2.5"/><rect x="119" y="96.5" width="5" height="6.5" rx="2.5"/><rect x="128" y="96.5" width="5" height="6.5" rx="2.5"/><rect x="137" y="96.5" width="5" height="6.5" rx="2.5"/><rect x="146" y="96.5" width="5" height="6.5" rx="2.5"/><rect x="62" y="95" width="6" height="12" rx="2"/><path d="M170 95.5 Q181 96 188 100.5 L173 100.5 Q169 98 170 95.5Z"/></g></svg>';

  let plane = document.querySelector('.plane');
  if (!plane) {
    plane = document.createElement('div');
    plane.className = 'plane';
    plane.setAttribute('aria-hidden', 'true');
    document.body.appendChild(plane);
  }
  plane.innerHTML = '<div class="plane__shadow">' + PLANE_SVG + '</div><div class="plane__body">' + PLANE_SVG + '</div>';
  const planeBody = plane.querySelector('.plane__body');
  const planeShadow = plane.querySelector('.plane__shadow');

  let veil = document.querySelector('.zoomveil');
  if (!veil) {
    veil = document.createElement('div');
    veil.className = 'zoomveil';
    veil.setAttribute('aria-hidden', 'true');
    document.body.appendChild(veil);
  }

  /* ---------- Rail ---------- */
  let rail = document.querySelector('.rail');
  if (!rail) {
    rail = document.createElement('nav');
    rail.className = 'rail';
    rail.setAttribute('aria-label', 'Các chặng trên trang');
    document.body.appendChild(rail);
  }
  rail.innerHTML = '';
  const railDots = sections.map((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rail__dot';
    const label = s.getAttribute('data-stage') || ('Chặng ' + (i + 1));
    b.setAttribute('aria-label', 'Chặng ' + String(i + 1).padStart(2, '0') + ': ' + label);
    b.title = label;
    b.addEventListener('click', () => goTo(i));
    rail.appendChild(b);
    return b;
  });

  /* ---------- Hình học ---------- */
  let G = null;
  const headerH = () => (header ? header.getBoundingClientRect().height : 0);
  function layout() {
    const sy = window.scrollY;
    const hh = headerH();
    const vh = window.innerHeight;
    const tops = sections.map(s => s.getBoundingClientRect().top + sy - hh);
    const pads = sections.map(s => {
      const p = s.querySelector('[data-pad]');
      if (!p) return null;
      const target = p.querySelector('.pad__ring') || p;
      const r = target.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 + sy, el: p };
    });
    const lg = document.querySelector('.brand img');
    const lr = lg ? lg.getBoundingClientRect() : null;
    const logo = lr ? { x: lr.left + lr.width * 0.55, y: lr.top + lr.height * 0.4 } : { x: 60, y: 36 };
    G = { hh, vh, vw: window.innerWidth, avail: vh - hh, tops, pads, logo };
  }

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const easeIn = t => t * t;
  const easeOut = t => 1 - (1 - t) * (1 - t);
  const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  function bez(P, t) {
    const u = 1 - t;
    return {
      x: u * u * u * P[0].x + 3 * u * u * t * P[1].x + 3 * u * t * t * P[2].x + t * t * t * P[3].x,
      y: u * u * u * P[0].y + 3 * u * u * t * P[1].y + 3 * u * t * t * P[2].y + t * t * t * P[3].y,
    };
  }
  function bezD(P, t) {
    const u = 1 - t;
    return {
      x: 3 * u * u * (P[1].x - P[0].x) + 6 * u * t * (P[2].x - P[1].x) + 3 * t * t * (P[3].x - P[2].x),
      y: 3 * u * u * (P[1].y - P[0].y) + 6 * u * t * (P[2].y - P[1].y) + 3 * t * t * (P[3].y - P[2].y),
    };
  }
  const tiltOf = d => clamp(Math.atan2(d.y, Math.abs(d.x) + 1e-3) * 180 / Math.PI * 0.55, -20, 20);

  // độ võng của đường lượn (mức "Vừa" trong bản thử), không để chạm đáy màn hình
  const dip = y => clamp(Math.min(G.vh * 0.36, G.vh - 90 - y), 50, 300);

  // cất cánh: võng xuống rồi ngóc lên, ra khỏi mép
  function takeoffPath(S, side) {
    const dir = side === 'right' ? 1 : -1;
    const exitX = side === 'right' ? G.vw + 160 : -160;
    const dist = Math.abs(exitX - S.x);
    const A = dip(S.y);
    return [
      { x: S.x, y: S.y },
      { x: S.x + dir * dist * 0.3, y: S.y + A },
      { x: S.x + dir * dist * 0.66, y: S.y + A * 0.95 },
      { x: exitX, y: S.y - G.vh * 0.05 },
    ];
  }
  // hạ cánh: vào từ mép, võng xuống rồi ngóc lên đậu vào chỗ
  function landingPath(E, type, side) {
    const dir = side === 'left' ? 1 : -1;
    const startX = side === 'left' ? -160 : G.vw + 160;
    const dist = Math.abs(E.x - startX);
    if (type === 'runway') {
      const y0 = Math.max(G.hh + 60, E.y - G.vh * 0.5);
      return [
        { x: startX, y: y0 },
        { x: startX + dir * dist * 0.35, y: y0 + 10 },
        { x: E.x - dir * dist * 0.35, y: E.y - 6 },
        { x: E.x, y: E.y },
      ];
    }
    // đoạn vào ngắn từ mép cùng phía: võng xuống rồi ngóc lên đậu vào chỗ
    const y0 = clamp(E.y - 10, G.hh + 30, G.vh - 140);
    const A = clamp(Math.min(G.vh * 0.2, G.vh - 100 - E.y), 40, 170);
    return [
      { x: startX, y: y0 },
      { x: startX + dir * dist * 0.35, y: y0 + A },
      { x: E.x - dir * dist * 0.3, y: E.y + A * 0.85 },
      { x: E.x, y: E.y },
    ];
  }

  function home(k, sy) {
    const t = parkOf(k);
    if (t === 'logo') return { x: G.logo.x, y: G.logo.y, vis: 0, face: 1, hidden: true };
    if (t === 'cabin') return { x: G.vw / 2, y: G.vh / 2, vis: 0, face: 1, hidden: true };
    const p = G.pads[k];
    if (!p) return null;
    const y = p.y - sy;
    const vis = clamp((y - G.hh + 10) / 40, 0, 1) * clamp((G.vh + 30 - y) / 40, 0, 1);
    return { x: p.x, y, vis, face: FACE[t] || 1 };
  }

  function viewIndex(sy) {
    const mid = sy + G.avail / 2;
    let k = 0;
    G.tops.forEach((t, i) => { if (t <= mid) k = i; });
    const maxScroll = document.documentElement.scrollHeight - G.vh;
    if (sy >= maxScroll - 2) {
      for (let i = N - 1; i > k; i--) if (G.tops[i] <= sy + G.avail - 40) { k = i; break; }
    }
    return k;
  }

  let activeIndex = -1;
  function setActive(i) {
    if (i === activeIndex) return;
    activeIndex = i;
    railDots.forEach((d, k) => d.toggleAttribute('aria-current', k === i));
    sections.forEach((s, k) => s.classList.toggle('is-current', k === i));
  }
  let landedIdx = -2;
  function landedOn(k) {
    if (k === landedIdx) return;
    landedIdx = k;
    G.pads.forEach((p, j) => p && p.el.classList.toggle('is-landed', j === k));
  }

  /* ---------- Trạng thái chuyến bay ---------- */
  const F = {
    mode: 'parked', target: 0, t0: 0, from: null, sy0: 0, exitSide: 'right',
    waitUntil: 0, lockUntil: 0, pos: null, faceS: 1,
    away: false, intro: false, introDone: false, fromZoom: false, veil: 0,
  };
  let lastScrollT = 0, loopOn = false, wobbleTimer = 0, busyUntil = 0;

  function scheduleWobble(first) {
    clearTimeout(wobbleTimer);
    if (reduce()) return;
    wobbleTimer = setTimeout(() => {
      if (F.mode === 'parked' && !document.hidden && F.pos && F.pos.vis > 0.9) {
        plane.classList.remove('is-wobble'); void plane.offsetWidth; plane.classList.add('is-wobble');
      }
      scheduleWobble(false);
    }, first ? 1600 : 4500 + Math.random() * 3500);
  }
  plane.addEventListener('animationend', () => plane.classList.remove('is-wobble'));

  function visibleSpot() {
    const p = home(F.target, window.scrollY);
    const ok = p && !p.hidden;
    return {
      x: ok ? clamp(p.x, 60, G.vw - 60) : G.vw * 0.8,
      y: clamp(ok ? p.y : G.hh + 70, G.hh + 60, G.vh - 100),
      face: ok ? p.face : 1, vis: 1,
    };
  }
  function jumpTo(i) {
    const top = Math.min(G.tops[i], document.documentElement.scrollHeight - G.vh);
    window.scrollTo({ top, behavior: 'instant' });
  }
  function takeoffLead() {
    if (reduce()) return 0;
    if (F.mode === 'parked') return F.away ? 0 : TAKEOFF_MS * 0.85;
    if (F.mode === 'landing') return TAKEOFF_MS * 0.85;
    if (F.mode === 'takeoff') return Math.max(0, TAKEOFF_MS * 0.85 - (performance.now() - F.t0));
    return 0;
  }

  function fly(k) {
    if (!G) layout();
    k = clamp(k, 0, N - 1);
    if (reduce()) { F.mode = 'parked'; F.target = k; render(); return; }
    if (k === F.target) return;
    if (F.mode === 'zoomin' || F.mode === 'zoomout' || F.mode === 'reveal') return;
    const now = performance.now();
    clearTimeout(wobbleTimer);
    plane.classList.remove('is-wobble');
    const prev = parkOf(F.target), next = parkOf(k);
    F.introDone = true; F.intro = false;

    if (next === 'cabin') {
      let S;
      const p = home(F.target, window.scrollY);
      if (F.mode === 'parked' && p && !p.hidden && p.vis > 0.5 && !F.away) S = { x: p.x, y: p.y };
      else if (F.mode !== 'parked' && F.pos && F.pos.vis > 0.5) S = { x: F.pos.x, y: F.pos.y };
      else S = visibleSpot();
      F.from = S; F.mode = 'zoomin'; F.t0 = now; F.target = k; F.away = false; F.fromZoom = false;
      startLoop();
      return;
    }
    if (prev === 'cabin') {
      F.mode = 'zoomout'; F.t0 = now; F.target = k; F.away = false;
      root.classList.add('cabin-leave');
      startLoop();
      return;
    }

    if (F.mode === 'parked' && F.away) {
      F.away = false; F.mode = 'wait';
    } else if (F.mode === 'parked' || F.mode === 'landing') {
      let from;
      if (F.mode === 'parked' && prev === 'logo') from = { x: G.logo.x, y: G.logo.y, fixed: true, kind: 'logo' };
      else {
        const seen = F.pos && F.pos.vis > 0.5;
        from = Object.assign({}, seen ? F.pos : visibleSpot(), { kind: seen ? 'seen' : 'spot' });
      }
      F.from = from; F.sy0 = window.scrollY; F.exitSide = EXIT[next] || 'left';
      F.mode = 'takeoff'; F.t0 = now;
    }
    F.target = k; F.fromZoom = false;
    F.waitUntil = now + 240; F.lockUntil = now + 200;
    startLoop();
  }

  function startLoop() { if (loopOn) return; loopOn = true; requestAnimationFrame(tick); }
  function tick(now) { render(now); if (F.mode !== 'parked') requestAnimationFrame(tick); else loopOn = false; }

  // face: hướng mũi (1/-1), đổi hướng mượt như máy bay quay đầu; tilt: độ chúi/ngóc
  function draw(x, y, alt, face, tilt, small, vis = 1, zoom = 1) {
    F.faceS += (face - F.faceS) * 0.2;
    if (Math.abs(face - F.faceS) < 0.02) F.faceS = face;
    const fs = Math.abs(F.faceS) < 0.08 ? 0.08 * Math.sign(F.faceS || face) : F.faceS;
    F.pos = { x, y, alt, face, vis, zoom };
    const sc = (1 + alt * 0.14) * zoom;
    plane.style.opacity = String(vis);
    plane.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    planeBody.style.transform = `translate(-56%, -84%) scaleX(${fs.toFixed(3)}) rotate(${tilt.toFixed(2)}deg) scale(${sc})`;
    const so = 10 + alt * (small ? 22 : 36);
    planeShadow.style.transform = `translate(-56%, calc(-84% + ${so}px)) scaleX(${fs.toFixed(3)}) rotate(${tilt.toFixed(2)}deg) scale(${(1 - alt * 0.12) * zoom}) scaleY(.5)`;
    planeShadow.style.opacity = String(zoom > 1.6 ? 0 : 0.22 - alt * 0.12);
    plane.classList.toggle('is-flying', alt > 0.05);
  }
  function hidePlane() {
    plane.style.opacity = '0';
    plane.classList.remove('is-flying');
    F.pos = { x: 0, y: 0, vis: 0, face: F.faceS >= 0 ? 1 : -1 };
  }

  function render(now) {
    if (!G) layout();
    now = now || performance.now();
    const sy = window.scrollY;
    const small = G.vw < 768;
    const view = viewIndex(sy);
    setActive(view);
    const zoomy = F.mode === 'zoomin' || F.mode === 'zoomout' || F.mode === 'reveal';
    if (F.mode === 'parked' && view !== F.target) fly(view);
    else if (!zoomy && F.mode !== 'parked' && view !== F.target && now > F.lockUntil && now - lastScrollT > SETTLE_MS) F.target = view;
    F.veil = 0;

    if (F.mode === 'takeoff') {
      const t = clamp((now - F.t0) / TAKEOFF_MS, 0, 1);
      const S = F.from.fixed ? F.from : Object.assign({}, F.from, { y: F.from.y - (sy - F.sy0) });
      const P = takeoffPath(S, F.exitSide);
      const e = easeInOut(t);
      const pos = bez(P, e);
      const d = bezD(P, clamp(e, 0.02, 0.98));
      const face = F.exitSide === 'right' ? 1 : -1;
      const tilt = tiltOf(d) * clamp(t / 0.15, 0, 1);
      const fromLogo = F.from.kind === 'logo';
      const zoom = fromLogo ? lerp(0.25, 1, easeOut(clamp(t / 0.3, 0, 1))) : 1;
      const vis = fromLogo ? clamp(t / 0.1, 0, 1) : (F.from.kind === 'spot' ? clamp(t / 0.15, 0, 1) : 1);
      draw(pos.x, pos.y, Math.min(1, t * 2), face, tilt, small, vis, zoom);
      landedOn(-1);
      if (t >= 1) {
        if (F.intro && parkOf(F.target) === 'logo') { F.intro = false; F.away = true; F.mode = 'parked'; hidePlane(); }
        else { F.mode = 'wait'; F.waitUntil = Math.max(F.waitUntil, now); }
      }
    } else if (F.mode === 'wait') {
      hidePlane(); landedOn(-1);
      if (now >= F.waitUntil && now - lastScrollT > SETTLE_MS) { F.mode = 'landing'; F.t0 = now; }
    } else if (F.mode === 'zoomin') {
      const t = clamp((now - F.t0) / ZOOMIN_MS, 0, 1);
      const S = F.from, pe = easeInOut(t);
      const zoom = Math.pow(ZOOM_MAX, easeIn(t));
      draw(lerp(S.x, G.vw / 2, pe), lerp(S.y, G.vh / 2, pe), 0, 1, 0, small, 1, zoom);
      F.veil = clamp((t - 0.35) / 0.65, 0, 1);
      landedOn(-1);
      if (t >= 1) {
        jumpTo(F.target);
        root.classList.add('cabin-arrive');
        setTimeout(() => root.classList.remove('cabin-arrive'), REVEAL_MS + 200);
        F.mode = 'reveal'; F.t0 = now;
      }
    } else if (F.mode === 'reveal') {
      const t = clamp((now - F.t0) / REVEAL_MS, 0, 1);
      draw(G.vw / 2, G.vh / 2, 0, 1, 0, small, 1 - clamp(t / 0.3, 0, 1), ZOOM_MAX);
      F.veil = 1 - easeOut(t);
      landedOn(-1);
      if (t >= 1) { F.mode = 'parked'; hidePlane(); }
    } else if (F.mode === 'zoomout') {
      const t = clamp((now - F.t0) / ZOOMOUT_MS, 0, 1);
      hidePlane(); F.faceS = 1;
      F.veil = easeIn(t);
      landedOn(-1);
      if (t >= 1) {
        jumpTo(F.target);
        root.classList.remove('cabin-leave');
        F.mode = 'landing'; F.t0 = now; F.fromZoom = true;
      }
    }

    if (F.mode === 'landing') {
      const type = parkOf(F.target);
      const E = home(F.target, sy);
      if (!E) { F.mode = 'parked'; hidePlane(); F.fromZoom = false; }
      else {
        const dur = F.fromZoom ? ZLAND_MS : LANDING_MS;
        const t = clamp((now - F.t0) / dur, 0, 1);
        let pos, face, tilt, alt, zoom = 1, vis = 1;
        if (F.fromZoom) {
          const e = easeOut(t);
          const c = { x: G.vw / 2, y: G.vh / 2 };
          const P = [c, { x: lerp(c.x, E.x, 0.3), y: c.y + 60 }, { x: lerp(c.x, E.x, 0.75), y: E.y + 70 }, { x: E.x, y: E.y }];
          pos = bez(P, e);
          face = t < 0.45 ? 1 : E.face;
          tilt = tiltOf(bezD(P, clamp(e, 0.02, 0.98))) * (1 - clamp((t - 0.7) / 0.3, 0, 1));
          alt = 0;
          zoom = 1 + 7 * Math.pow(1 - e, 2.2);
          F.veil = 1 - clamp(t / 0.5, 0, 1);
        } else {
          const side = ENTRY[type] || 'left';
          const P = landingPath(E, type, side);
          const e = type === 'runway' ? easeOut(t) : easeInOut(t);
          pos = bez(P, e);
          const d = bezD(P, clamp(e, 0.02, 0.98));
          const moving = side === 'left' ? 1 : -1;
          face = t < 0.92 ? moving : E.face;
          tilt = tiltOf(d) * (1 - clamp((t - 0.8) / 0.2, 0, 1));
          alt = 1 - e;
        }
        if (E.hidden) {
          zoom *= lerp(1, 0.2, easeIn(clamp((t - 0.55) / 0.45, 0, 1)));
          vis = 1 - clamp((t - 0.8) / 0.2, 0, 1);
        }
        draw(pos.x, pos.y, alt, face, tilt, small, vis, zoom);
        landedOn(-1);
        if (t >= 1) { F.mode = 'parked'; F.fromZoom = false; if (!E.hidden) scheduleWobble(true); }
      }
    }

    if (F.mode === 'parked') {
      const p = home(F.target, sy);
      if (!p || p.hidden || F.away) { hidePlane(); landedOn(-1); }
      else { draw(p.x, p.y, 0, p.face, 0, small, p.vis); landedOn(F.target); }
    }
    veil.style.opacity = String(F.veil);
  }

  let ticking = false;
  function onScroll() {
    lastScrollT = performance.now();
    if (loopOn || ticking) return;
    ticking = true;
    requestAnimationFrame(t => { ticking = false; render(t); });
  }

  /* ---------- Pager ---------- */
  let lastWheelT = 0, lastMag = 0;

  function currentIndex() {
    const sy = window.scrollY;
    let k = 0;
    G.tops.forEach((t, i) => { if (t <= sy + 4) k = i; });
    return k;
  }
  function goTo(i, opts = {}) {
    if (!G) layout();
    i = clamp(i, 0, N - 1);
    const top = Math.min(G.tops[i], document.documentElement.scrollHeight - G.vh);
    const smooth = !reduce() && opts.smooth !== false;
    const kindFrom = parkOf(F.target), kindTo = parkOf(i);
    const zoomy = smooth && i !== F.target && (kindTo === 'cabin' || kindFrom === 'cabin');
    const focusIt = () => {
      if (!opts.focus) return;
      const h = sections[i].querySelector('h1, h2');
      if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    };
    if (zoomy) {
      // vào/ra khoang: động cơ tự nhảy trang dưới màn che
      busyUntil = performance.now() + (kindTo === 'cabin' ? ZOOMIN_MS + REVEAL_MS : ZOOMOUT_MS + ZLAND_MS) + 100;
      fly(i);
      focusIt();
      return;
    }
    const delay = smooth && i !== F.target ? takeoffLead() : 0;
    busyUntil = performance.now() + (smooth ? 850 + delay : 80);
    if (smooth) fly(i);
    const go = () => window.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
    if (delay) setTimeout(go, delay); else go();
    focusIt();
  }
  function canScrollInside(i, dir) {
    const sy = window.scrollY;
    const r = sections[i].getBoundingClientRect();
    if (dir > 0) return r.bottom > window.innerHeight + 2;
    return sy > G.tops[i] + 2;
  }
  const isTyping = el => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

  function step(dir, ev) {
    const i = currentIndex();
    const sy = window.scrollY;
    const last = N - 1;
    if (dir > 0 && i === last) return false;
    if (dir < 0 && i === last && sy > G.tops[last] + 2) return false;
    if (canScrollInside(i, dir)) return false;
    if (ev) ev.preventDefault();
    if (performance.now() < busyUntil) return true;
    goTo(i + dir);
    return true;
  }

  window.addEventListener('wheel', ev => {
    if (ev.ctrlKey || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
    if (ev.target.closest && ev.target.closest('[data-free-scroll]')) return;
    if (!G) layout();
    const now = performance.now();
    const mag = Math.abs(ev.deltaY);
    const newGesture = now - lastWheelT > 160 || mag > lastMag * 1.6 + 6;
    lastWheelT = now; lastMag = mag;
    if (mag < 2) return;
    const dir = ev.deltaY > 0 ? 1 : -1;
    const i = currentIndex();
    const last = N - 1;
    const inside = (dir > 0 && i === last) ||
      (dir < 0 && i === last && window.scrollY > G.tops[last] + 2) ||
      canScrollInside(i, dir);
    if (inside) return;
    ev.preventDefault();
    if (!newGesture || now < busyUntil) return;
    goTo(i + dir);
  }, { passive: false });

  window.addEventListener('keydown', ev => {
    if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey || isTyping(document.activeElement)) return;
    if (!G) layout();
    const k = ev.key;
    if (k === 'PageDown' || (k === ' ' && !ev.shiftKey) || k === 'ArrowDown') {
      if (k === ' ' && document.activeElement && document.activeElement.matches('button, a, summary')) return;
      step(1, ev);
    } else if (k === 'PageUp' || (k === ' ' && ev.shiftKey) || k === 'ArrowUp') {
      step(-1, ev);
    }
  });

  /* ---------- Cảm ứng ---------- */
  let tx = null, ty = null, tDir = 0, tOwn = false;
  window.addEventListener('touchstart', ev => {
    if (ev.touches.length !== 1) { ty = null; return; }
    tx = ev.touches[0].clientX; ty = ev.touches[0].clientY; tDir = 0; tOwn = false;
  }, { passive: true });
  window.addEventListener('touchmove', ev => {
    if (ty == null) return;
    const dx = tx - ev.touches[0].clientX, dy = ty - ev.touches[0].clientY;
    if (!tDir) {
      if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
      if (Math.abs(dx) > Math.abs(dy)) { ty = null; return; }
      if (document.body.classList.contains('menu-open') ||
          (ev.target.closest && ev.target.closest('[data-free-scroll], input, textarea, select'))) { ty = null; return; }
      if (!G) layout();
      tDir = dy > 0 ? 1 : -1;
      const i = currentIndex(), last = N - 1;
      const native = (tDir > 0 && i === last) ||
        (tDir < 0 && i === 0) ||
        (tDir < 0 && i === last && window.scrollY > G.tops[last] + 2) ||
        canScrollInside(i, tDir);
      tOwn = !native && ev.cancelable;
    }
    if (tOwn) ev.preventDefault();
  }, { passive: false });
  window.addEventListener('touchend', ev => {
    if (tOwn && ty != null) {
      const dy = ty - ev.changedTouches[0].clientY;
      if (Math.abs(dy) > 30 && performance.now() >= busyUntil) goTo(currentIndex() + tDir);
    }
    ty = null; tOwn = false; tDir = 0;
  }, { passive: true });

  /* ---------- Link nội trang & nút "next" ---------- */
  document.addEventListener('click', ev => {
    const next = ev.target.closest('[data-next]');
    if (next) { ev.preventDefault(); goTo(currentIndex() + 1, { focus: true }); return; }
    const a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    const idx = sections.findIndex(s => s === target || s.contains(target));
    closeMenu();
    if (idx === -1) return;
    ev.preventDefault();
    history.replaceState(null, '', '#' + id);
    if (sections[idx] === target) {
      goTo(idx, { focus: true });
    } else {
      busyUntil = performance.now() + 850;
      target.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' });
    }
  });

  function closeMenu() { if (window.LDV && window.LDV.closeMenu) window.LDV.closeMenu(); }
  function headerState() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); }

  /* ---------- Khởi động ---------- */
  function relayout() { layout(); render(); }
  window.addEventListener('scroll', () => { onScroll(); headerState(); }, { passive: true });
  window.addEventListener('resize', relayout);
  window.addEventListener('load', relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  if ('ResizeObserver' in window) new ResizeObserver(() => relayout()).observe(document.body);
  reduceMQ.addEventListener && reduceMQ.addEventListener('change', relayout);

  if (location.hash) {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const idx = t ? sections.findIndex(s => s === t || s.contains(t)) : -1;
    if (idx > 0) requestAnimationFrame(() => { layout(); goTo(idx, { smooth: false }); });
  }
  relayout();
  headerState();
  F.target = viewIndex(window.scrollY);
  if (!reduce()) {
    F.mode = 'parked';
    if (parkOf(F.target) === 'logo') {
      // lần đầu: máy bay trồi ra từ logo, lượn một đường rồi bay khỏi màn hình
      setTimeout(() => {
        if (F.introDone || F.mode !== 'parked' || parkOf(F.target) !== 'logo') return;
        F.introDone = true;
        F.from = { x: G.logo.x, y: G.logo.y, fixed: true, kind: 'logo' };
        F.exitSide = 'right'; F.faceS = 1; F.mode = 'takeoff'; F.t0 = performance.now(); F.intro = true;
        startLoop();
      }, 1100);
    } else {
      F.mode = 'wait'; F.waitUntil = performance.now() + 450; startLoop();
    }
  } else render();
  root.classList.add('flight-ready');
  window.__flight = { goTo, F, get G() { return G; } };
})();

/* Khoang hành khách chặng 4: mỗi trang 4 ghế (4 góc). Khi có hơn 4 mentor,
 * tự chia trang và trượt qua mỗi 5 giây; dừng khi rê chuột / chạm. */
(() => {
  'use strict';
  const vp = document.querySelector('[data-seats]');
  if (!vp) return;
  const track = vp.querySelector('.seats-track');
  const first = track.querySelector('.seats');
  const items = Array.from(first.children);
  const PER = 4;
  if (items.length <= PER) return;
  const pages = [];
  for (let i = 0; i < items.length; i += PER) {
    const ol = i === 0 ? first : first.cloneNode(false);
    if (i) { ol.removeAttribute('aria-label'); track.appendChild(ol); }
    items.slice(i, i + PER).forEach(li => ol.appendChild(li));
    pages.push(ol);
  }
  const dots = document.createElement('div');
  dots.className = 'seats-dots';
  vp.after(dots);
  let cur = 0, timer = 0;
  const btns = pages.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Hàng ghế ' + (i + 1));
    b.addEventListener('click', () => { show(i); restart(); });
    dots.appendChild(b);
    return b;
  });
  function show(i) {
    cur = (i + pages.length) % pages.length;
    track.style.transform = `translateX(${-100 * cur}%)`;
    btns.forEach((b, k) => b.toggleAttribute('aria-current', k === cur));
    pages.forEach((p, k) => p.toggleAttribute('inert', k !== cur));
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function restart() { clearInterval(timer); if (!reduce) timer = setInterval(() => show(cur + 1), 5000); }
  vp.addEventListener('mouseenter', () => clearInterval(timer));
  vp.addEventListener('mouseleave', restart);
  vp.addEventListener('focusin', () => clearInterval(timer));
  show(0); restart();
})();
