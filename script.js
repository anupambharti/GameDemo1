document.documentElement.classList.add('js');

const header = document.querySelector('[data-header]');
const progress = document.querySelector('.scroll-progress span');
const menuButton = document.querySelector('.menu-button');
const mobileMenu = document.querySelector('#mobile-menu');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function updateScrollUI() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
  progress.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
  header.classList.toggle('scrolled', window.scrollY > 24);
}

updateScrollUI();
window.addEventListener('scroll', updateScrollUI, { passive: true });

function setMenuState(open, returnFocus = false) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  mobileMenu.hidden = !open;

  if (open) {
    mobileMenu.querySelector('a').focus();
  } else if (returnFocus) {
    menuButton.focus();
  }
}

menuButton.addEventListener('click', () => {
  setMenuState(menuButton.getAttribute('aria-expanded') !== 'true');
});

mobileMenu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    setMenuState(false, !link.hash);

    if (link.hash) {
      const destination = document.querySelector(link.hash);
      if (destination) {
        destination.tabIndex = -1;
        requestAnimationFrame(() => destination.focus({ preventScroll: true }));
        destination.addEventListener('blur', () => destination.removeAttribute('tabindex'), { once: true });
      }
    }
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenuState(false, true);
  }
});

document.addEventListener('pointerdown', (event) => {
  if (menuButton.getAttribute('aria-expanded') === 'true' && !header.contains(event.target)) {
    setMenuState(false, mobileMenu.contains(document.activeElement));
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 900 && menuButton.getAttribute('aria-expanded') === 'true') {
    const focusWasInMenu = mobileMenu.contains(document.activeElement);
    setMenuState(false);
    if (focusWasInMenu) header.querySelector('.brand').focus();
  }
}, { passive: true });

const revealItems = document.querySelectorAll('.reveal');

if (reducedMotion.matches || !('IntersectionObserver' in window)) {
  revealItems.forEach((item) => item.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  revealItems.forEach((item) => {
    if (item.getBoundingClientRect().top < window.innerHeight * 0.95) {
      item.classList.add('is-visible');
    } else {
      revealObserver.observe(item);
    }
  });
  document.documentElement.classList.add('reveal-ready');
}

const sections = document.querySelectorAll('main section[id]');
const desktopLinks = document.querySelectorAll('.desktop-nav a');

if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      desktopLinks.forEach((link) => {
        const active = link.getAttribute('href') === `#${entry.target.id}`;
        link.classList.toggle('active', active);
        if (active) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    });
  }, { rootMargin: '-30% 0px -62% 0px' });

  sections.forEach((section) => sectionObserver.observe(section));
}

const stage = document.querySelector('[data-tilt-stage]');
const depthItems = stage.querySelectorAll('[data-depth]');

if (!reducedMotion.matches && window.matchMedia('(pointer: fine)').matches) {
  stage.addEventListener('pointermove', (event) => {
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    depthItems.forEach((item) => {
      const depth = Number(item.dataset.depth || 1);
      item.style.setProperty('--mx', `${x * depth * 18}px`);
      item.style.setProperty('--my', `${y * depth * 14}px`);
    });
  });

  stage.addEventListener('pointerleave', () => {
    depthItems.forEach((item) => {
      item.style.setProperty('--mx', '0px');
      item.style.setProperty('--my', '0px');
    });
  });
}
