// Participants gallery: an endless loop. The real cards sit between two
// cloned sets; arrows move one card, and after passing the end of the real
// set the track jumps back by one set with the transition switched off.
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('participants-carousel');
  if (!root) return;
  const track = root.querySelector('.carousel__track');
  const prev = document.querySelector('[data-carousel-prev]');
  const next = document.querySelector('[data-carousel-next]');
  const originals = Array.from(track.children);
  const n = originals.length;
  if (!n) return;

  originals.forEach((card, i) => { card.dataset.i = i; });
  const makeClones = () => originals.map((card) => {
    const c = card.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    c.querySelectorAll('a, button').forEach((el) => el.setAttribute('tabindex', '-1'));
    return c;
  });
  track.prepend(...makeClones());
  track.append(...makeClones());

  // "More" opens a card's full affiliation list; a card and its clones
  // share the same state so the loop jump never changes what is shown.
  track.addEventListener('click', (e) => {
    const btn = e.target.closest('.people-card__toggle');
    if (!btn) return;
    const i = btn.closest('.people-card').dataset.i;
    const open = btn.getAttribute('aria-expanded') !== 'true';
    track.querySelectorAll(`.people-card[data-i="${i}"]`).forEach((card) => {
      card.classList.toggle('is-open', open);
      const b = card.querySelector('.people-card__toggle');
      b.setAttribute('aria-expanded', String(open));
      b.textContent = open ? 'Less \u2212' : 'More +';
    });
  });

  let index = n; // first fully visible card = first real card
  const metrics = () => {
    const card = track.children[0].getBoundingClientRect().width;
    const peek = parseFloat(getComputedStyle(root).getPropertyValue('--peek')) || 0;
    return { card, peek };
  };
  const render = (animate = true) => {
    const { card, peek } = metrics();
    track.classList.toggle('is-jumping', !animate);
    track.style.transform = `translateX(${card * peek - index * card}px)`;
    if (!animate) { void track.offsetWidth; track.classList.remove('is-jumping'); }
  };
  const settle = () => {
    if (index >= 2 * n) { index -= n; render(false); }
    else if (index < n) { index += n; render(false); }
  };
  let busy = false;
  const move = (delta) => {
    if (busy) return;
    busy = true;
    index += delta;
    render(true);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const done = () => { busy = false; settle(); };
    if (reduce) { done(); return; }
    track.addEventListener('transitionend', done, { once: true });
    setTimeout(() => { if (busy) done(); }, 700);
  };

  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  root.addEventListener('keydown', (e) => {
    if (e.target !== root) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
  });

  // Swipe on touch screens.
  let x0 = null, y0 = null;
  root.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
  root.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    x0 = y0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
  });

  window.addEventListener('resize', () => render(false));
  render(false);
});
