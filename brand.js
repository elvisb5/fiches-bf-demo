window.BRAND = { name: 'Mon Guide de Préparation' };
addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-brand]').forEach(e => e.textContent = BRAND.name);
  document.title = document.title.replace('{brand}', BRAND.name);
  const star = '<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:#FCD116;stroke:none"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6.1L12 16.6 6.6 19.6l1.2-6.1L3.3 9.3l6.1-.7z"/></svg>';
  document.querySelectorAll('img.logo').forEach(i => {
    const s = document.createElement('span');
    s.className = 'logo logo-fallback';
    s.setAttribute('role', 'img');
    s.setAttribute('aria-label', 'Étoile du Burkina Faso');
    s.innerHTML = star;
    i.replaceWith(s);
  });
});
