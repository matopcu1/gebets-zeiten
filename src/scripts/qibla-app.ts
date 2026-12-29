/** Qibla-Seite: Kompass sofort, 3D-Globus sobald sichtbar. */
const sec = document.getElementById('qibla');
if (sec) {
  const lat = Number(sec.dataset.lat), lng = Number(sec.dataset.lng), bearing = Number(sec.dataset.bearing);
  import('./fx-compass').then(({ mountCompass }) => mountCompass(sec.querySelector('[data-compass]')!, bearing));
  const globeEl = sec.querySelector<HTMLElement>('[data-globe]');
  if (globeEl) {
    const io = new IntersectionObserver(async ([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const { mountGlobe } = await import('./fx-globe');
      mountGlobe(globeEl, { lat, lng, label: sec.dataset.name! }, { lat: 21.4225, lng: 39.8262, label: sec.dataset.mecca! });
    }, { rootMargin: '200px' });
    io.observe(globeEl);
  }
}
