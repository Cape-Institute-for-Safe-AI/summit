// Participants carousel: arrow buttons scroll the track by one visible page of cards.
document.addEventListener('DOMContentLoaded', () => {
  const track = document.getElementById('participants-carousel');
  if (!track) return;
  const prev = document.querySelector('[data-carousel-prev]');
  const next = document.querySelector('[data-carousel-next]');
  const step = () => {
    const card = track.querySelector('.card');
    if (!card) return track.clientWidth;
    const per = Math.max(1, Math.round(track.clientWidth / card.offsetWidth));
    return card.offsetWidth * per;
  };
  const update = () => {
    const max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max;
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
  });
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
});
