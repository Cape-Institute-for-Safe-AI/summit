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
    c.querySelectorAll('a, summary').forEach((el) => el.setAttribute('tabindex', '-1'));
    return c;
  });
  track.prepend(...makeClones());
  track.append(...makeClones());

  // Size an open "More" panel to the space above its toggle, and keep the
  // open/closed state identical across a card and its clones.
  const fit = (d) => {
    const card = d.closest('.people-card');
    const panel = d.querySelector('p');
    const pad = parseFloat(getComputedStyle(card).paddingTop) || 0;
    const room = d.getBoundingClientRect().top - card.getBoundingClientRect().top - pad - 8;
    panel.style.maxHeight = `${Math.max(80, room)}px`;
  };
  track.addEventListener('toggle', (e) => {
    const d = e.target;
    if (!(d instanceof HTMLDetailsElement)) return;
    if (d.open) fit(d);
    const i = d.closest('.people-card').dataset.i;
    track.querySelectorAll(`.people-card[data-i="${i}"] details`).forEach((o) => {
      if (o !== d && o.open !== d.open) o.open = d.open;
    });
  }, true);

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

  window.addEventListener('resize', () => { render(false); track.querySelectorAll('details[open]').forEach(fit); });
  render(false);
});
