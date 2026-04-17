/**
 * InsightFlow — Main JavaScript
 * Handles: Navigation, Scroll animations, Form submission, Counters
 */

'use strict';

// ─── DOM Ready ───────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileNav();
  initScrollAnimations();
  initDemoForm();
  initCounters();
  initSmoothScroll();
});

// ─── Navbar: Scrolled state ───────────────────────────────────────────────────
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const onScroll = () => {
    if (window.scrollY > 16) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on load
}

// ─── Mobile Navigation ───────────────────────────────────────────────────────
function initMobileNav() {
  const toggle  = document.getElementById('navToggle');
  const links   = document.getElementById('navLinks');
  if (!toggle || !links) return;

  const openNav = () => {
    links.classList.add('open');
    toggle.classList.add('active');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'メニューを閉じる');
    document.body.style.overflow = 'hidden';
  };

  const closeNav = () => {
    links.classList.remove('open');
    toggle.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'メニューを開く');
    document.body.style.overflow = '';
  };

  toggle.addEventListener('click', () => {
    if (links.classList.contains('open')) {
      closeNav();
    } else {
      openNav();
    }
  });

  // Close on nav link click
  links.querySelectorAll('.nav-link, .btn-nav').forEach(link => {
    link.addEventListener('click', closeNav);
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (links.classList.contains('open') &&
        !links.contains(e.target) &&
        !toggle.contains(e.target)) {
      closeNav();
    }
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && links.classList.contains('open')) {
      closeNav();
      toggle.focus();
    }
  });
}

// ─── Scroll-triggered Animations ─────────────────────────────────────────────
function initScrollAnimations() {
  // Mark elements for animation
  const animTargets = [
    { selector: '.hero-badge',       delay: 0   },
    { selector: '.hero-title',       delay: 80  },
    { selector: '.hero-desc',        delay: 160 },
    { selector: '.hero-cta-group',   delay: 240 },
    { selector: '.hero-stats',       delay: 320 },
    { selector: '.hero-mockup',      delay: 400 },
    { selector: '.usecases .section-label',  delay: 0 },
    { selector: '.usecases .section-title',  delay: 80 },
    { selector: '.usecases .section-desc',   delay: 160 },
    { selector: '.product-text',     delay: 0   },
    { selector: '.product-visual',   delay: 120 },
    { selector: '.demo-content',     delay: 0   },
  ];

  // Add fade-up to simple elements
  animTargets.forEach(({ selector, delay }) => {
    document.querySelectorAll(selector).forEach(el => {
      el.classList.add('fade-up');
      el.style.transitionDelay = `${delay}ms`;
    });
  });

  // Add stagger to grid containers
  document.querySelectorAll('.uc-grid, .testi-grid').forEach(el => {
    el.classList.add('stagger-children');
  });

  // Intersection Observer
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  document.querySelectorAll('.fade-up, .stagger-children').forEach(el => {
    observer.observe(el);
  });
}

// ─── Demo Form ────────────────────────────────────────────────────────────────
function initDemoForm() {
  const form    = document.getElementById('demoForm');
  const success = document.getElementById('demoSuccess');
  if (!form || !success) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Basic validation
    let valid = true;
    const requiredFields = form.querySelectorAll('[required]');

    requiredFields.forEach(field => {
      const wrapper = field.closest('.form-group');
      field.classList.remove('error');
      if (wrapper) wrapper.querySelector('.field-error')?.remove();

      if (!field.value.trim()) {
        valid = false;
        showFieldError(field, 'このフィールドは必須です');
      } else if (field.type === 'email' && !isValidEmail(field.value)) {
        valid = false;
        showFieldError(field, '有効なメールアドレスを入力してください');
      }
    });

    if (!valid) return;

    // Simulate API call
    const submitBtn = form.querySelector('[type="submit"]');
    const originalText = submitBtn.innerHTML;

    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg class="spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="12" y1="2" x2="12" y2="6"/>
        <line x1="12" y1="18" x2="12" y2="22"/>
        <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/>
        <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/>
        <line x1="2" y1="12" x2="6" y2="12"/>
        <line x1="18" y1="12" x2="22" y2="12"/>
        <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/>
        <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
      </svg>
      送信中...
    `;

    // Add spinner style
    if (!document.getElementById('spinStyle')) {
      const style = document.createElement('style');
      style.id = 'spinStyle';
      style.textContent = '.spin { animation: spinAnim 0.8s linear infinite; } @keyframes spinAnim { to { transform: rotate(360deg); } }';
      document.head.appendChild(style);
    }

    setTimeout(() => {
      form.style.display = 'none';
      success.classList.add('visible');
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 1200);
  });

  // Real-time validation clear
  form.querySelectorAll('input, select').forEach(field => {
    field.addEventListener('input', () => {
      field.classList.remove('error');
      field.closest('.form-group')?.querySelector('.field-error')?.remove();
    });
  });
}

function showFieldError(field, message) {
  field.classList.add('error');
  const wrapper = field.closest('.form-group');
  if (!wrapper) return;

  const error = document.createElement('span');
  error.className = 'field-error';
  error.textContent = message;
  error.style.cssText = 'font-size:0.75rem;color:#EF4444;margin-top:2px;display:block;';
  wrapper.appendChild(error);

  // Add error style to field
  field.style.borderColor = '#EF4444';
  field.addEventListener('input', () => {
    field.style.borderColor = '';
  }, { once: true });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ─── Animated Counters ────────────────────────────────────────────────────────
function initCounters() {
  const counters = document.querySelectorAll('.stat-num');
  if (!counters.length) return;

  const config = [
    { el: null, from: 0,   to: 2400,  suffix: '+',  duration: 1800, label: '導入企業' },
    { el: null, from: 80,  to: 98,    suffix: '%',  duration: 1200, label: '顧客継続率' },
    { el: null, from: 1,   to: 3.2,   suffix: '×',  duration: 1600, label: '速度向上', decimal: 1 },
  ];

  // Match elements by sibling label
  counters.forEach((el) => {
    const label = el.nextElementSibling?.textContent?.trim() || '';
    const match = config.find(c => c.label === label);
    if (match) match.el = el;
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);

        const match = config.find(c => c.el === entry.target);
        if (!match) return;

        animateCounter(match.el, match.from, match.to, match.suffix, match.duration, match.decimal || 0);
      });
    },
    { threshold: 0.5 }
  );

  config.forEach(c => { if (c.el) observer.observe(c.el); });
}

function animateCounter(el, from, to, suffix, duration, decimal) {
  const start   = performance.now();
  const range   = to - from;

  const step = (now) => {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = easeOutCubic(progress);
    const value    = from + range * eased;

    el.textContent = (decimal > 0 ? value.toFixed(decimal) : Math.round(value)) + suffix;

    if (progress < 1) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

// ─── Smooth Scroll for hash links ────────────────────────────────────────────
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;

      const target = document.querySelector(hash);
      if (!target) return;

      e.preventDefault();

      const navHeight = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-height') || '72'
      );
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;

      window.scrollTo({ top, behavior: 'smooth' });

      // Update URL without scroll
      history.pushState(null, '', hash);
    });
  });
}
