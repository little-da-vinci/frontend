export function initCabinSeats(): void {
  const vp = document.querySelector<HTMLElement>('[data-seats]');
  if (!vp || vp.dataset.seatsInit === 'true') return;
  vp.dataset.seatsInit = 'true';

  const track = vp.querySelector<HTMLElement>('.seats-track');
  const first = track?.querySelector<HTMLOListElement>('.seats');
  if (!track || !first) return;

  const items = Array.from(first.children);
  const PER = 4;
  if (items.length <= PER) return;

  const pages: HTMLOListElement[] = [];
  for (let i = 0; i < items.length; i += PER) {
    const ol = i === 0 ? first : (first.cloneNode(false) as HTMLOListElement);
    if (i > 0) {
      ol.removeAttribute('aria-label');
      track.appendChild(ol);
    }
    items.slice(i, i + PER).forEach((li) => ol.appendChild(li));
    pages.push(ol);
  }

  const dots = document.createElement('div');
  dots.className = 'seats-dots';
  vp.parentNode?.insertBefore(dots, vp.nextSibling);

  let cur = 0;
  let timer = 0;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const btns = pages.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Hàng ghế ${String(i + 1)}`);
    b.addEventListener('click', () => {
      show(i);
      restart();
    });
    dots.appendChild(b);
    return b;
  });

  function show(i: number): void {
    if (!track) return;
    cur = (i + pages.length) % pages.length;
    track.style.transform = `translateX(${String(-100 * cur)}%)`;
    btns.forEach((b, k) => b.toggleAttribute('aria-current', k === cur));
    pages.forEach((p, k) => p.toggleAttribute('inert', k !== cur));
  }

  function restart(): void {
    window.clearInterval(timer);
    if (!reduce) {
      timer = window.setInterval(() => {
        show(cur + 1);
      }, 5000);
    }
  }

  vp.addEventListener('mouseenter', () => {
    window.clearInterval(timer);
  });
  vp.addEventListener('mouseleave', restart);
  vp.addEventListener('focusin', () => {
    window.clearInterval(timer);
  });

  show(0);
  restart();
}
