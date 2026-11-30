// Shared behavior for the static pages.
const themeToggle = document.querySelector('#theme-toggle');

function readTheme() {
  try {
    return localStorage.getItem('synapse-theme') || 'light';
  } catch {
    return 'light';
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem('synapse-theme', theme);
  } catch {
    // The selected theme still works for this page when storage is unavailable.
  }
}

let theme = readTheme();
document.documentElement.dataset.theme = theme;

themeToggle?.addEventListener('click', () => {
  theme = theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  saveTheme(theme);
});

const menuButton = document.querySelector('.mobile-toggle');
const nav = document.querySelector('#primary-nav');

menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  nav?.classList.toggle('open', !open);
});

nav?.addEventListener('click', event => {
  if (!event.target.closest('a')) return;
  menuButton?.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
});

document.querySelectorAll('.theme-carousel').forEach(carousel => {
  let images;
  try {
    images = JSON.parse(carousel.dataset.images);
  } catch {
    return;
  }
  if (!Array.isArray(images)) return;

  const image = carousel.querySelector('.theme-slide-image');
  const frame = image?.closest('.theme-image-frame');
  const placeholder = carousel.querySelector('.theme-image-placeholder');
  const filename = placeholder?.querySelector('code');
  const english = document.documentElement.lang === 'en';
  const status = carousel.querySelector('.theme-slide-status');
  if (!image || !frame || !placeholder || !filename || !status) return;

  if (images.length === 0) {
    placeholder.querySelector('strong').textContent = english ? 'No preview is available for this profile.' : 'За този профил няма визуализация';
    filename.textContent = '';
    carousel.querySelector('.theme-carousel-controls')?.remove();
    return;
  }

  let active = 0;
  function show(index) {
    active = (index + images.length) % images.length;
    const path = `${document.body.dataset.root || ''}assets/screenshots/themes/${images[active]}`;
    filename.textContent = '';
    frame.classList.remove('has-image');
    placeholder.hidden = false;
    placeholder.querySelector('strong').textContent = english ? 'Loading preview…' : 'Зареждане на визуализацията…';
    image.alt = `${carousel.dataset.themeName} — ${active + 1}`;
    image.src = path;
    status.textContent = `${active + 1} / ${images.length}`;
    carousel.querySelectorAll('[data-slide-to]').forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.slideTo) === active));
    });
  }

  image.addEventListener('load', () => {
    frame.classList.add('has-image');
    placeholder.hidden = true;
  });
  image.addEventListener('error', () => {
    frame.classList.remove('has-image');
    placeholder.hidden = false;
    placeholder.querySelector('strong').textContent = english ? 'Preview temporarily unavailable.' : 'Визуализацията временно не е налична';
  });
  carousel.querySelectorAll('[data-slide-step]').forEach(button => {
    button.addEventListener('click', () => show(active + Number(button.dataset.slideStep)));
  });
  carousel.querySelectorAll('[data-slide-to]').forEach(button => {
    button.addEventListener('click', () => show(Number(button.dataset.slideTo)));
  });
  if (images.length === 1) carousel.querySelector('.theme-carousel-controls')?.remove();
  show(0);
});

document.querySelectorAll('.screenshot-image').forEach(image => {
  const frame = image.closest('.screenshot-placeholder-frame');
  image.addEventListener('load', () => frame?.classList.add('has-image'));
  image.addEventListener('error', () => image.remove());
  if (image.complete && image.naturalWidth > 0) frame?.classList.add('has-image');
});
