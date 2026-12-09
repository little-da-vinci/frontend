import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

interface Point {
  x: number;
  y: number;
}

interface CubicSegment {
  p0: Point;
  c1: Point;
  c2: Point;
  p3: Point;
}

interface FlightElements {
  layer: HTMLElement;
  plane: HTMLElement;
  trailSvg: SVGSVGElement;
  routeGuide: SVGPathElement;
  trailLime: SVGPathElement;
  trailViolet: SVGPathElement;
  trailMask: SVGMaskElement;
  trailMaskPath: SVGPathElement;
  homeAnchor: HTMLElement;
  landAnchor: HTMLElement;
  landBeacon: HTMLElement | null;
  sections: {
    hero: HTMLElement;
    problem: HTMLElement;
    method: HTMLElement;
    mentors: HTMLElement;
    programs: HTMLElement;
    voices: HTMLElement;
    conclude: HTMLElement;
  };
}

interface FlightRoute {
  d: string;
  rawPath: ReturnType<typeof MotionPathPlugin.stringToRawPath>;
  totalLength: number;
  tStops: number[];
  scrollStops: number[];
}

const TAKEOFF_EASE = gsap.parseEase('power1.in');
const LANDING_EASE = gsap.parseEase('power2.out');

function relCenter(el: HTMLElement, base: DOMRect): Point {
  const r = el.getBoundingClientRect();
  return {
    x: r.left - base.left + r.width / 2,
    y: r.top - base.top + r.height / 2,
  };
}

function relBox(el: HTMLElement, base: DOMRect) {
  const r = el.getBoundingClientRect();
  return {
    top: r.top - base.top,
    bottom: r.bottom - base.top,
    height: r.height,
  };
}

function segmentToPathData(seg: CubicSegment): string {
  return `M${seg.p0.x.toFixed(1)},${seg.p0.y.toFixed(1)} C${seg.c1.x.toFixed(1)},${seg.c1.y.toFixed(1)} ${seg.c2.x.toFixed(1)},${seg.c2.y.toFixed(1)} ${seg.p3.x.toFixed(1)},${seg.p3.y.toFixed(1)}`;
}

function segmentsToPathData(segments: CubicSegment[]): string {
  if (segments.length === 0) return '';
  const parts = [`M${segments[0].p0.x.toFixed(1)},${segments[0].p0.y.toFixed(1)}`];
  for (const seg of segments) {
    parts.push(
      `C${seg.c1.x.toFixed(1)},${seg.c1.y.toFixed(1)} ${seg.c2.x.toFixed(1)},${seg.c2.y.toFixed(1)} ${seg.p3.x.toFixed(1)},${seg.p3.y.toFixed(1)}`
    );
  }
  return parts.join(' ');
}

function measureSegmentLength(seg: CubicSegment): number {
  const raw = MotionPathPlugin.stringToRawPath(segmentToPathData(seg));
  MotionPathPlugin.cacheRawPathMeasurements(raw);
  return raw.totalLength ?? 1;
}

function buildRoute(els: FlightElements): FlightRoute {
  const base = els.layer.getBoundingClientRect();
  const w = Math.max(320, base.width);
  const h = Math.max(600, base.height);
  const vh = window.innerHeight;
  const storyDocTop = base.top + window.scrollY;
  const maxScrollY = Math.max(100, document.documentElement.scrollHeight - vh);
  const headerH = document.querySelector('header')?.offsetHeight ?? 84;

  const heroBox = relBox(els.sections.hero, base);
  const problemBox = relBox(els.sections.problem, base);
  const methodBox = relBox(els.sections.method, base);
  const mentorsBox = relBox(els.sections.mentors, base);
  const programsBox = relBox(els.sections.programs, base);
  const concludeBox = relBox(els.sections.conclude, base);

  const leftX = w < 640 ? w * 0.14 : w < 1024 ? w * 0.1 : w * 0.08;
  const rightX = w < 640 ? w * 0.86 : w < 1024 ? w * 0.9 : w * 0.91;

  const w0 = relCenter(els.homeAnchor, base);
  const w1: Point = { x: rightX, y: heroBox.top + heroBox.height * 0.72 };
  const w2: Point = { x: leftX, y: problemBox.bottom - 18 };
  const w3: Point = { x: rightX, y: methodBox.bottom - 18 };
  const w4: Point = { x: leftX, y: mentorsBox.bottom - 12 };
  const w5: Point = { x: rightX, y: programsBox.bottom - 12 };
  const w6: Point = { x: leftX, y: concludeBox.top - 10 };
  const w7 = relCenter(els.landAnchor, base);

  // 7 C1-continuous cubic Bezier segments from Hero takeoff to Conclude touchdown
  const segments: CubicSegment[] = [
    // 0: Hero horizontal launch -> climb crest -> bank vertically downward at right edge
    {
      p0: w0,
      c1: { x: w0.x + w * 0.24, y: w0.y },
      c2: { x: rightX, y: Math.max(heroBox.top + 60, w1.y - Math.min(280, heroBox.height * 0.36)) },
      p3: w1,
    },
    // 1..5: Sweeping vertical-tangent S-curves across stages 02 -> 06
    ...[
      [w1, w2],
      [w2, w3],
      [w3, w4],
      [w4, w5],
      [w5, w6],
    ].map(([a, b]) => {
      const dy = b.y - a.y;
      return {
        p0: a,
        c1: { x: a.x, y: a.y + dy * 0.48 },
        c2: { x: b.x, y: b.y - dy * 0.48 },
        p3: b,
      };
    }),
    // 6: Final sweeping landing flare into #plane-land (arriving dead-level at 0 deg)
    {
      p0: w6,
      c1: { x: w6.x, y: w6.y + (w7.y - w6.y) * 0.68 },
      c2: { x: w7.x - w * 0.34, y: w7.y },
      p3: w7,
    },
  ];

  const d = segmentsToPathData(segments);
  const rawPath = MotionPathPlugin.stringToRawPath(d);
  MotionPathPlugin.cacheRawPathMeasurements(rawPath);

  const segLengths = segments.map(measureSegmentLength);
  const totalSegLen = segLengths.reduce((sum, len) => sum + len, 0) || 1;
  const tStops: number[] = [0];
  let acc = 0;
  for (const len of segLengths) {
    acc += len;
    tStops.push(acc / totalSegLen);
  }
  tStops[tStops.length - 1] = 1;

  // Map each waypoint to the scrollY where that waypoint sits comfortably inside the viewport
  const waypoints = [w0, w1, w2, w3, w4, w5, w6, w7];
  const concludeDocTop = concludeBox.top + storyDocTop;
  const landingDoneScroll = Math.min(maxScrollY, Math.max(120, Math.round(concludeDocTop - headerH + 24)));

  const rawScrollStops = waypoints.map((pt, idx) => {
    if (idx === 0) return 0;
    if (idx === waypoints.length - 1) return landingDoneScroll;
    const targetViewportRatio = idx === 1 ? 0.42 : idx === 6 ? 0.34 : 0.46;
    return Math.round(pt.y + storyDocTop - vh * targetViewportRatio);
  });

  // Ensure strictly increasing scroll milestones within [0, landingDoneScroll]
  const scrollStops: number[] = [0];
  for (let i = 1; i < rawScrollStops.length - 1; i++) {
    const remaining = rawScrollStops.length - 1 - i;
    const minVal = scrollStops[i - 1] + 80;
    const maxVal = Math.max(minVal, landingDoneScroll - remaining * 80);
    scrollStops.push(gsap.utils.clamp(minVal, maxVal, rawScrollStops[i]));
  }
  scrollStops.push(Math.max(scrollStops[scrollStops.length - 1] + 80, landingDoneScroll));

  // Sync SVG coordinate space & paths
  els.trailSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  els.trailMask.setAttribute('x', '-100');
  els.trailMask.setAttribute('y', '-100');
  els.trailMask.setAttribute('width', String(w + 200));
  els.trailMask.setAttribute('height', String(h + 200));

  els.routeGuide.setAttribute('d', d);
  els.trailLime.setAttribute('d', d);
  els.trailViolet.setAttribute('d', d);
  els.trailMaskPath.setAttribute('d', d);

  const totalLength = els.trailMaskPath.getTotalLength() || totalSegLen;

  return {
    d,
    rawPath,
    totalLength,
    tStops,
    scrollStops,
  };
}

function scrollToPathProgress(virtualScroll: number, route: FlightRoute): number {
  const { scrollStops, tStops } = route;
  const lastIdx = scrollStops.length - 1;
  if (virtualScroll <= scrollStops[0]) return 0;
  if (virtualScroll >= scrollStops[lastIdx]) return 1;

  for (let i = 0; i < lastIdx; i++) {
    const s0 = scrollStops[i];
    const s1 = scrollStops[i + 1];
    if (virtualScroll >= s0 && virtualScroll <= s1) {
      const u = (virtualScroll - s0) / Math.max(1, s1 - s0);
      let eased = u;
      if (i === 0) {
        eased = TAKEOFF_EASE(u) * 0.35 + u * 0.65;
      } else if (i === lastIdx - 1) {
        eased = LANDING_EASE(u);
      }
      return tStops[i] + (tStops[i + 1] - tStops[i]) * eased;
    }
  }
  return 1;
}

function initStageNavigation(stopIds: string[]) {
  const dots = Array.from(document.querySelectorAll<HTMLElement>('.flight-rail .dot'));

  function setActiveDot(index: number) {
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
  }

  stopIds.forEach((id, index) => {
    const section = document.getElementById(id);
    if (!section) return;

    ScrollTrigger.create({
      trigger: section,
      start: 'top 45%',
      end: 'bottom 45%',
      onEnter: () => setActiveDot(index),
      onEnterBack: () => setActiveDot(index),
    });
  });

  document.addEventListener('click', (event) => {
    const trigger = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-jump]');
    const targetId = trigger?.dataset.jump;
    if (!targetId) return;

    const target = document.getElementById(targetId);
    if (!target) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
  });
}

function mountFlightChoreography(els: FlightElements) {
  let route = buildRoute(els);
  const state = { progress: 0 };
  let lastProgress = -1;

  gsap.set(els.plane, {
    xPercent: -50,
    yPercent: -50,
    transformOrigin: '50% 50%',
  });

  function renderAtProgress(rawProgress: number, force = false) {
    const p = gsap.utils.clamp(0, 1, rawProgress);
    if (!force && Math.abs(p - lastProgress) < 0.00005) return;
    lastProgress = p;

    const endScroll = route.scrollStops[route.scrollStops.length - 1];
    const t = scrollToPathProgress(p * endScroll, route);
    const sample = MotionPathPlugin.getPositionOnPath(route.rawPath, t, true) as {
      x: number;
      y: number;
      angle: number;
    };

    // Keep nose crisp & dead-level when parked at takeoff or final touchdown
    let rotation = sample.angle;
    if (t < 0.003) {
      rotation = 0;
    } else if (t > 0.96) {
      const flare = 1 - gsap.utils.clamp(0, 1, (t - 0.96) / 0.038);
      rotation = t >= 0.996 ? 0 : sample.angle * flare;
    }

    // Smooth aerodynamic bank-roll so the side-profile plane stays right-side up when heading left
    const rad = (rotation * Math.PI) / 180;
    const bankY = Math.tanh(Math.cos(rad) * 5.2);

    // Subtle altitude scale: 1.0 on ground (takeoff/touchdown), 0.82 during mid-page cruise
    let altitudeScale = 0.82;
    if (t < 0.1) {
      altitudeScale = 1 - 0.18 * (t / 0.1);
    } else if (t > 0.88) {
      altitudeScale = 0.82 + 0.18 * ((t - 0.88) / 0.12);
    }

    gsap.set(els.plane, {
      x: sample.x,
      y: sample.y,
      rotation,
      scaleX: altitudeScale,
      scaleY: altitudeScale * bankY,
      opacity: 1,
    });

    // Reveal the dashed contrail cleanly behind the plane from takeoff to touchdown
    const visibleLength = route.totalLength * t;
    const hiddenLength = Math.max(0, route.totalLength - visibleLength);
    els.trailMaskPath.style.strokeDasharray = `${visibleLength.toFixed(1)} ${(hiddenLength + 40).toFixed(1)}`;
    els.trailMaskPath.style.strokeDashoffset = '0';

    const trailOpacity = t < 0.003 ? 0.35 : 1;
    els.trailSvg.style.opacity = String(trailOpacity);

    els.landBeacon?.classList.toggle('is-landed', t >= 0.985);
  }

  const tween = gsap.to(state, {
    progress: 1,
    ease: 'none',
    onUpdate: () => renderAtProgress(state.progress),
    scrollTrigger: {
      start: 0,
      end: () => route.scrollStops[route.scrollStops.length - 1],
      scrub: 0.35,
      invalidateOnRefresh: true,
    },
  });

  const onRefreshInit = () => {
    route = buildRoute(els);
  };

  const onRefresh = () => {
    renderAtProgress(state.progress, true);
  };

  ScrollTrigger.addEventListener('refreshInit', onRefreshInit);
  ScrollTrigger.addEventListener('refresh', onRefresh);

  // Sync immediately for current scroll position (supports mid-page reload / hash jump)
  const initialEnd = route.scrollStops[route.scrollStops.length - 1] || 1;
  state.progress = gsap.utils.clamp(0, 1, window.scrollY / initialEnd);
  renderAtProgress(state.progress, true);

  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
    ScrollTrigger.removeEventListener('refreshInit', onRefreshInit);
    ScrollTrigger.removeEventListener('refresh', onRefresh);
    gsap.set(els.plane, { opacity: 0 });
    els.trailSvg.style.opacity = '0';
    els.landBeacon?.classList.remove('is-landed');
  };
}

export function initFlightPlane() {
  if (!document.body.classList.contains('is-home')) return;

  const layer = document.getElementById('flightLayer');
  const plane = document.getElementById('flightPlane');
  const trailSvg = document.getElementById('flightTrail') as SVGSVGElement | null;
  const routeGuide = document.getElementById('flightRouteGuide') as SVGPathElement | null;
  const trailLime = document.getElementById('flightTrailLime') as SVGPathElement | null;
  const trailViolet = document.getElementById('flightTrailViolet') as SVGPathElement | null;
  const trailMask = document.getElementById('flightTrailMask') as SVGMaskElement | null;
  const trailMaskPath = document.getElementById('flightTrailMaskPath') as SVGPathElement | null;
  const homeAnchor = document.getElementById('plane-home');
  const landAnchor = document.getElementById('plane-land');
  const landBeacon = document.getElementById('plane-land-beacon');

  const hero = document.getElementById('hero');
  const problem = document.getElementById('problem');
  const method = document.getElementById('method');
  const mentors = document.getElementById('mentors');
  const programs = document.getElementById('programs');
  const voices = document.getElementById('voices');
  const conclude = document.getElementById('conclude');

  if (!plane) return;

  const stopIds: string[] = plane.dataset.stops ? JSON.parse(plane.dataset.stops) : [];
  initStageNavigation(stopIds);

  if (
    !layer ||
    !trailSvg ||
    !routeGuide ||
    !trailLime ||
    !trailViolet ||
    !trailMask ||
    !trailMaskPath ||
    !homeAnchor ||
    !landAnchor ||
    !hero ||
    !problem ||
    !method ||
    !mentors ||
    !programs ||
    !voices ||
    !conclude
  ) {
    return;
  }

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () =>
    mountFlightChoreography({
      layer,
      plane,
      trailSvg,
      routeGuide,
      trailLime,
      trailViolet,
      trailMask,
      trailMaskPath,
      homeAnchor,
      landAnchor,
      landBeacon,
      sections: {
        hero,
        problem,
        method,
        mentors,
        programs,
        voices,
        conclude,
      },
    })
  );

  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
