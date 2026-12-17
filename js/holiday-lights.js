(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = [
    '.nav', '.catalog-toolbar', '.glass-card', '.donate-hero', '.donate-cards',
    '.donate-note', '.page-loader__inner'
  ];
  const palette = ['red', 'blue', 'green', 'gold'];

  function decorate(element) {
    if (!element || element.classList.contains('ir-garland-frame')) return;
    element.classList.add('ir-garland-frame');
    const lights = document.createElement('span');
    lights.className = 'ir-garland-lights';
    lights.setAttribute('aria-hidden', 'true');

    const rect = element.getBoundingClientRect();
    const width = Math.max(rect.width, element.clientWidth, 260);
    const height = Math.max(rect.height, element.clientHeight, 48);
    const step = 25;
    const topCount = Math.max(8, Math.floor(width / step));
    const sideCount = Math.max(2, Math.floor(height / 30));
    const points = [];
    for (let i = 0; i <= topCount; i++) {
      const x = 3 + (94 * i / topCount);
      points.push([x, 0]);
    }
    for (let i = 1; i <= sideCount; i++) points.push([97, 3 + (94 * i / (sideCount + 1))]);
    for (let i = topCount; i >= 0; i--) {
      const x = 3 + (94 * i / topCount);
      points.push([x, 100]);
    }
    for (let i = sideCount; i >= 1; i--) points.push([3, 3 + (94 * i / (sideCount + 1))]);

    points.forEach(([x, y], index) => {
      const bulb = document.createElement('i');
      bulb.className = `ir-bulb ir-bulb--${palette[index % palette.length]}`;
      bulb.style.left = `${x}%`;
      bulb.style.top = `${y}%`;
      bulb.style.setProperty('--blink-delay', `${(index % 13) * -0.19}s`);
      bulb.style.setProperty('--blink-duration', `${1.25 + (index % 5) * 0.22}s`);
      lights.appendChild(bulb);
    });
    element.appendChild(lights);
  }

  function init() {
    targets.forEach(selector => document.querySelectorAll(selector).forEach(decorate));
    // The catalogue toolbar is injected by upgrade.js; observe it without polling.
    const observer = new MutationObserver(() => {
      document.querySelectorAll('.catalog-toolbar:not(.ir-garland-frame)').forEach(decorate);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    window.setTimeout(() => observer.disconnect(), 12000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
