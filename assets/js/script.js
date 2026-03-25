// Theme toggle and preference handling

const themeToggle = document.getElementById('themeToggle');
const htmlElement = document.documentElement;
let themeTransitionTimer;

function runThemeTransitionWindow() {
  htmlElement.classList.add('theme-transitioning');

  const rawDuration = getComputedStyle(htmlElement).getPropertyValue('--transition-duration').trim();
  const durationMs = rawDuration.endsWith('ms') ? parseFloat(rawDuration) : parseFloat(rawDuration) * 1000;
  const safeDurationMs = Number.isFinite(durationMs) ? durationMs : 300;

  window.clearTimeout(themeTransitionTimer);
  themeTransitionTimer = window.setTimeout(() => {
    htmlElement.classList.remove('theme-transitioning');
  }, safeDurationMs);
}

// Initialize theme on page load
function initializeTheme() {
  const savedTheme = localStorage.getItem('theme');
  let theme;

  if (savedTheme) {
    // Use saved preference
    theme = savedTheme;
  } else {
    // Check system preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    theme = prefersDark ? 'dark' : 'light';
  }

  setTheme(theme, { animate: false });
}

function setTheme(theme, options = {}) {
  const { animate = true } = options;
  if (animate) {
    runThemeTransitionWindow();
  }

  htmlElement.setAttribute('data-theme', theme);
  if (themeToggle) {
    const label = theme === 'dark' ? 'Toggle light mode' : 'Toggle dark mode';
    themeToggle.setAttribute('aria-label', label);
    themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
  }
  localStorage.setItem('theme', theme);
  window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
}

function toggleTheme() {
  const currentTheme = htmlElement.getAttribute('data-theme') || 'light';
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  setTheme(newTheme);
}

if (themeToggle) {
  themeToggle.addEventListener('click', toggleTheme);
}

// Watch system preference changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  if (!localStorage.getItem('theme')) {
    setTheme(e.matches ? 'dark' : 'light');
  }
});

// Initialize on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeTheme);
} else {
  initializeTheme();
}


// Mobile nav toggle

const navToggle = document.querySelector('.nav-toggle');
const navbar = document.querySelector('.navbar');
const navItems = document.querySelectorAll('.navbar a');

if (navToggle && navbar) {
  navToggle.addEventListener('click', () => {
    const isOpen = navbar.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navItems.forEach(link => {
    link.addEventListener('click', () => {
      if (navbar.classList.contains('open')) {
        navbar.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });
}


// Loading screen and scroll restoration

window.addEventListener('beforeunload', () => {
  sessionStorage.setItem('scrollPos', String(window.scrollY));
});

let revealScrollDirection = 'down';
let lastRevealScrollY = window.scrollY;

window.addEventListener('scroll', () => {
  const nextScrollY = window.scrollY;
  revealScrollDirection = nextScrollY >= lastRevealScrollY ? 'down' : 'up';
  lastRevealScrollY = nextScrollY;
}, { passive: true });

function initFadeUp() {
  const fadeEls = Array.from(document.querySelectorAll('.fade-up'));

  fadeEls.forEach((el, index) => {
    const delay = (index % 6) * 70;
    el.style.setProperty('--reveal-delay', `${delay}ms`);
  });

  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.setAttribute('data-reveal-from', revealScrollDirection === 'up' ? 'up' : 'down');
        entry.target.classList.add('is-visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -10% 0px' });

  fadeEls.forEach(el => {
    const inView = el.getBoundingClientRect().top < window.innerHeight * 0.8;
    if (inView) {
      el.setAttribute('data-reveal-from', 'down');
      el.classList.add('is-visible');
    } else {
      fadeObserver.observe(el);
    }
  });
}

window.addEventListener('load', () => {
  // Initialize theme first
  const currentTheme = htmlElement.getAttribute('data-theme') || 'light';
  updateCanvasColors(currentTheme);
  
  const savedPos = sessionStorage.getItem('scrollPos');
  if (savedPos) {
    window.scrollTo({ top: Number(savedPos), left: 0, behavior: 'auto' });
  }

  const pageLoader = document.getElementById('pageLoader');
  const loaderDelay = 800;

  setTimeout(() => {
    if (pageLoader) {
      pageLoader.classList.add('is-hidden');
    }
    document.body.classList.remove('loading');
    initFadeUp();
  }, loaderDelay);
});


// Active Navbar

const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('nav a');

window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').slice(1) === current) {
            link.classList.add('active');
        }
    });
});


// Hero Background Animation

const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");

let w, h;
function resize() {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

/* Palette */
const LIGHT_STAR_COLORS = ["#a8927b", "#8b7355", "#7d5d3b"];
const DARK_STAR_COLORS = ["#fff", "#e0e0e0", "#bfbfbf"];
const LIGHT_SHOOTING_CORE = "#8b7355";
const LIGHT_SHOOTING_TINT = "#c9a961";
const DARK_SHOOTING_CORE = "#e0e0e0";
const DARK_SHOOTING_TINT = "#c9a961";

let STAR_COLORS = LIGHT_STAR_COLORS;
let SHOOTING_CORE = LIGHT_SHOOTING_CORE;
let SHOOTING_TINT = LIGHT_SHOOTING_TINT;

// Update colors based on theme
function updateCanvasColors(theme) {
  if (theme === 'dark') {
    STAR_COLORS = DARK_STAR_COLORS;
    SHOOTING_CORE = DARK_SHOOTING_CORE;
    SHOOTING_TINT = DARK_SHOOTING_TINT;
  } else {
    STAR_COLORS = LIGHT_STAR_COLORS;
    SHOOTING_CORE = LIGHT_SHOOTING_CORE;
    SHOOTING_TINT = LIGHT_SHOOTING_TINT;
  }
  
  // Update existing stars with new colors
  stars.forEach(star => {
    star.color = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];
  });
}

// Listen for theme changes
window.addEventListener('themechange', (e) => {
  updateCanvasColors(e.detail.theme);
});

/* Mouse position */
const mouse = { x: w / 2, y: h / 2 };
window.addEventListener("mousemove", e => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

/* Check reduced motion preference */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Stars with depth layers */
const stars = Array.from({ length: 110 }, () => {
  const depth = Math.random();
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 1.3 + 0.5,
    baseR: 0,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.004 + 0.002,
    sparkle: Math.random() * 0.02,
    depth: depth,
    color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)]
  };
});

/* Shooting star */
let shootingStar = null;
let nextShoot = Date.now() + randomInterval();

// 10–20s interval
function randomInterval() {
  return 10000 + Math.random() * 10000;
}

function createShootingStar() {
  const edge = Math.floor(Math.random() * 4);
  let x, y;

  if (edge === 0) { x = Math.random() * w; y = -60; }
  if (edge === 1) { x = w + 60; y = Math.random() * h; }
  if (edge === 2) { x = Math.random() * w; y = h + 60; }
  if (edge === 3) { x = -60; y = Math.random() * h; }

  const angle = Math.random() * Math.PI * 2;
  const speed = Math.random() * 10 + 12;

  shootingStar = {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: 0,
    maxLife: 40
  };
}

function drawShootingStar() {
  if (!shootingStar) return;

  // Tail
  ctx.strokeStyle = SHOOTING_TINT;
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(shootingStar.x, shootingStar.y);
  ctx.lineTo(
    shootingStar.x - shootingStar.vx * 3,
    shootingStar.y - shootingStar.vy * 3
  );
  ctx.stroke();

  // Core
  ctx.strokeStyle = SHOOTING_CORE;
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(shootingStar.x, shootingStar.y);
  ctx.lineTo(
    shootingStar.x - shootingStar.vx * 1.5,
    shootingStar.y - shootingStar.vy * 1.5
  );
  ctx.stroke();

  ctx.globalAlpha = 1;

  shootingStar.x += shootingStar.vx;
  shootingStar.y += shootingStar.vy;
  shootingStar.life++;

  if (shootingStar.life > shootingStar.maxLife) {
    shootingStar = null;
    nextShoot = Date.now() + randomInterval();
  }
}

/* Main animation */
function animate() {
  ctx.clearRect(0, 0, w, h);

  // Stars
  stars.forEach(s => {
    if (!prefersReducedMotion) {
      // update phase for sparkle
      s.phase += s.speed;

      // brightness shimmer
      const opacity =
        1 +
        Math.sin(s.phase) * 0.2 +
        Math.sin(s.phase * 3) * s.sparkle;

      // micro size pulse
      const pulse =
        1 +
        Math.sin(s.phase * 2) * 0.15 +
        Math.sin(s.phase * 6) * s.sparkle;

      // Mouse reactive parallax with depth
      const parallaxStrength = s.depth * 0.005;
      const offsetX = (mouse.x - w/2) * parallaxStrength;
      const offsetY = (mouse.y - h/2) * parallaxStrength;

      ctx.globalAlpha = Math.min(Math.max(opacity * (0.5 + s.depth * 0.5), 0.4), 1);
      ctx.fillStyle = s.color;

      ctx.beginPath();
      ctx.arc(s.x + offsetX * s.r * 50, s.y + offsetY * s.r * 50, s.r * pulse, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Reduced motion: static stars
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  ctx.globalAlpha = 1;

  // Shooting star only if motion allowed
  if (!prefersReducedMotion) {
    if (!shootingStar && Date.now() > nextShoot) createShootingStar();
    drawShootingStar();
  }

  requestAnimationFrame(animate);
}

animate();


// Progress Bars

const skillsSection = document.querySelector('#skills');
const bars = document.querySelectorAll('.progress-bar');

const skillsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.intersectionRatio >= 0.9) {
      bars.forEach(bar => {
        const value = bar.getAttribute('aria-valuenow');
        bar.style.width = value + '%';
      });
      skillsObserver.unobserve(skillsSection);
    }
  });
}, { threshold: 0.9 });

if (skillsSection) skillsObserver.observe(skillsSection);


// Testimonial and form system

document.addEventListener('DOMContentLoaded', () => {
  loadStoredTestimonials();
  setupTestimonialForm();
  setupContactForm();
  setupScrollButtons();
  initAutoResizeTextareas();
  initCharacterCounters();
  initProgressiveFormFlow();
  setupPortfolioFilters();
  setupPortfolioModal();
});

function initProgressiveFormFlow() {
  const forms = [
    document.querySelector('form[name="testimonial"]'),
    document.querySelector('form[name="contact"]')
  ].filter(Boolean);

  forms.forEach(applyProgressiveFlow);
}

function applyProgressiveFlow(form) {
  const fields = Array.from(form.querySelectorAll('.form-box'));
  if (!fields.length) return;

  const requiredFields = fields.filter(field => field.required);
  const submitBtn = form.querySelector('button[type="submit"]');

  const isRequiredFieldValid = (field) => {
    if (!field) return true;

    if (field.tagName === 'SELECT') {
      return field.value.trim() !== '';
    }

    return field.value.trim() !== '' && field.checkValidity();
  };

  const updateFieldLocks = () => {
    fields.forEach((field, index) => {
      const previousRequired = fields
        .slice(0, index)
        .reverse()
        .find(prevField => prevField.required);

      const shouldEnable = !previousRequired || isRequiredFieldValid(previousRequired);
      field.disabled = !shouldEnable;

      if (!shouldEnable) {
        field.value = '';
      }
    });

    if (submitBtn) {
      const readyToSubmit = requiredFields.every(isRequiredFieldValid);
      submitBtn.disabled = !readyToSubmit;
    }
  };

  fields.forEach(field => {
    field.addEventListener('input', updateFieldLocks);
    field.addEventListener('change', updateFieldLocks);
    field.addEventListener('blur', updateFieldLocks);
  });

  form.addEventListener('reset', () => {
    window.requestAnimationFrame(updateFieldLocks);
  });

  updateFieldLocks();
}

function setupPortfolioFilters() {
  const filters = Array.from(document.querySelectorAll('.portfolio-filter'));
  const items = Array.from(document.querySelectorAll('.portfolio-item'));
  if (!filters.length || !items.length) return;

  const applyFilter = (filterValue) => {
    items.forEach(item => {
      const category = item.dataset.category || 'all';
      const shouldShow = filterValue === 'all' || category === filterValue;
      item.classList.toggle('is-hidden', !shouldShow);
    });
  };

  filters.forEach(filterBtn => {
    filterBtn.addEventListener('click', () => {
      const nextFilter = filterBtn.dataset.filter || 'all';

      filters.forEach(btn => {
        const isActive = btn === filterBtn;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      applyFilter(nextFilter);
    });
  });
}

function setupPortfolioModal() {
  const modal = document.getElementById('portfolioModal');
  if (!modal) return;

  // Keep modal out of section stacking contexts so it always overlays all sections.
  if (modal.parentElement !== document.body) {
    document.body.appendChild(modal);
  }

  const closeBtn = document.getElementById('portfolioModalClose');
  const titleEl = document.getElementById('portfolioModalTitle');
  const summaryEl = document.getElementById('portfolioModalSummary');
  const stackEl = document.getElementById('portfolioModalStack');
  const passwordWrap = document.getElementById('portfolioModalPasswordWrap');
  const passwordEl = document.getElementById('portfolioModalPassword');
  const detailButtons = Array.from(document.querySelectorAll('.portfolio-title-btn'));

  let lastTrigger = null;
  let lockedScrollY = 0;

  const lockPageScroll = () => {
    lockedScrollY = window.scrollY;
    document.documentElement.classList.add('modal-open');
    document.body.classList.add('modal-open');
    document.body.style.position = 'fixed';
    document.body.style.top = `-${lockedScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
  };

  const unlockPageScroll = () => {
    document.documentElement.classList.remove('modal-open');
    document.body.classList.remove('modal-open');
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';
    window.scrollTo(0, lockedScrollY);
  };

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    unlockPageScroll();
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  const openModal = (button) => {
    lastTrigger = button;

    titleEl.textContent = button.dataset.title || 'Project';
    summaryEl.textContent = button.dataset.summary || '';
    stackEl.textContent = button.dataset.stack || 'N/A';

    const password = button.dataset.password;
    if (password) {
      passwordEl.textContent = password;
      passwordWrap.hidden = false;
    } else {
      passwordEl.textContent = '';
      passwordWrap.hidden = true;
    }

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    lockPageScroll();
    if (closeBtn) {
      closeBtn.focus();
    }
  };

  detailButtons.forEach(button => {
    button.addEventListener('click', () => openModal(button));
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  modal.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('[data-modal-close="true"]')) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });
}

function initAutoResizeTextareas() {
  const textareas = document.querySelectorAll('textarea.form-box');
  if (!textareas.length) return;

  textareas.forEach(textarea => {
    const resize = () => {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    };

    resize();
    textarea.addEventListener('input', resize);
  });
}

// Character counters for testimonial and contact forms
function initCharacterCounters() {
  const testimonialInput = document.getElementById('testimonialMessage');
  const testimonialCounter = document.getElementById('testimonialCharCount');
  const contactInput = document.getElementById('contactMessage');
  const contactCounter = document.getElementById('contactCharCount');
  const testimonialForm = document.querySelector('form[name="testimonial"]');
  const contactForm = document.querySelector('form[name="contact"]');

  if (testimonialInput && testimonialCounter) {
    testimonialInput.addEventListener('input', () => {
      testimonialCounter.textContent = testimonialInput.value.length;
    });
  }
  if (contactInput && contactCounter) {
    contactInput.addEventListener('input', () => {
      contactCounter.textContent = contactInput.value.length;
    });
  }

  if (testimonialForm && testimonialCounter) {
    testimonialForm.addEventListener('reset', () => {
      testimonialCounter.textContent = '0';
    });
  }
  if (contactForm && contactCounter) {
    contactForm.addEventListener('reset', () => {
      contactCounter.textContent = '0';
    });
  }
}

function loadStoredTestimonials() {
  const stored = localStorage.getItem('testimonials');
  if (stored) {
    const testimonials = JSON.parse(stored);
    const track = document.querySelector('.testimonials-track');
    
    if (track) {
      testimonials.forEach(testimonial => {
        addTestimonialToMarquee(testimonial, track);
      });
    }
  }
}

function setupTestimonialForm() {
  const form = document.querySelector('form[name="testimonial"]');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const name = formData.get('name');
    const email = formData.get('email');
    const message = formData.get('message');
    const rating = parseInt(formData.get('rating')) || 5;

    const testimonial = { name, email, message, rating, date: new Date().toISOString() };

    // 1. Add to marquee immediately
    const track = document.querySelector('.testimonials-track');
    if (track) {
      addTestimonialToMarquee(testimonial, track);
    }

    // 2. Save to localStorage
    const stored = localStorage.getItem('testimonials') || '[]';
    const testimonials = JSON.parse(stored);
    testimonials.push(testimonial);
    localStorage.setItem('testimonials', JSON.stringify(testimonials));

    // 3. Submit to Netlify Forms
    try {
      await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formData)
      });
    } catch (err) {}

    // Show success micro interaction
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    showFormSuccessFeedback(form, submitBtn, '✓ Review sent!', originalText);
    
    setTimeout(() => {
      resetFormSuccessFeedback(form, submitBtn, originalText);
      form.reset();
    }, 2000);
  });
}

function setupContactForm() {
  const form = document.querySelector('form[name="contact"]');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(form);

    // Submit to Netlify Forms
    try {
      await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formData)
      });
    } catch (err) {}

    // Show success micro interaction
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    showFormSuccessFeedback(form, submitBtn, '✓ Message sent!', originalText);
    
    setTimeout(() => {
      resetFormSuccessFeedback(form, submitBtn, originalText);
      form.reset();
    }, 2000);
  });
}

function showFormSuccessFeedback(form, submitBtn, successText, fallbackText) {
  if (!submitBtn) return;

  submitBtn.textContent = successText || fallbackText;
  submitBtn.disabled = true;
  submitBtn.classList.add('is-success');

  const actionWrap = submitBtn.closest('.input-box-btn');
  if (!actionWrap) return;

  let note = actionWrap.querySelector('.form-success-note');
  if (!note) {
    note = document.createElement('span');
    note.className = 'form-success-note';
    note.textContent = 'Submitted successfully';
    actionWrap.appendChild(note);
  }
  note.classList.add('is-visible');

  if (prefersReducedMotion) {
    return;
  }

  const burst = document.createElement('span');
  burst.className = 'form-confetti';

  for (let i = 0; i < 14; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'form-confetti-piece';
    const angle = (Math.PI * 2 * i) / 14;
    const distance = 22 + Math.random() * 38;
    piece.style.setProperty('--x', `${Math.cos(angle) * distance}px`);
    piece.style.setProperty('--y', `${Math.sin(angle) * distance}px`);
    piece.style.setProperty('--rot', `${Math.random() * 180}deg`);
    burst.appendChild(piece);
  }

  actionWrap.appendChild(burst);
  window.setTimeout(() => burst.remove(), 760);
}

function resetFormSuccessFeedback(form, submitBtn, originalText) {
  if (!submitBtn) return;

  submitBtn.textContent = originalText;
  submitBtn.disabled = false;
  submitBtn.classList.remove('is-success');

  const actionWrap = submitBtn.closest('.input-box-btn');
  if (!actionWrap) return;
  const note = actionWrap.querySelector('.form-success-note');
  if (note) {
    note.classList.remove('is-visible');
  }
}

function addTestimonialToMarquee(testimonial, track) {
  const { name, message, rating } = testimonial;
  const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);

  const escapeHtml = (value) => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const card = document.createElement('div');
  card.className = 'testimonial-card';
  card.innerHTML = `
    <p>"${escapeHtml(message)}"</p>
    <div class="stars"><h2>${stars}</h2></div>
    <h4>- ${escapeHtml(name)}</h4>
  `;

  track.appendChild(card);
}

function setupScrollButtons() {
  const marquee = document.getElementById('testimonials-marquee');
  const scrollLeftBtn = document.getElementById('scrollLeft');
  const scrollRightBtn = document.getElementById('scrollRight');
  
  if (!marquee || !scrollLeftBtn || !scrollRightBtn) return;
  
  const scrollSpeed = 36;
  const scrollAmount = 400;
  let isManualPause = false;
  let lastTime = null;
  let scrollPos = marquee.scrollLeft;
  let scrollDir = 1;
  let manualEndTimer = null;
  let autoEdgePauseUntil = 0;
  let isTouching = false;
  let touchResumeTimer = null;

  const getMaxScroll = () => marquee.scrollWidth - marquee.clientWidth;

  const clearManualEndTimer = () => {
    if (!manualEndTimer) return;
    clearTimeout(manualEndTimer);
    manualEndTimer = null;
  };

  const scheduleManualEndResume = () => {
    if (manualEndTimer) return;
    manualEndTimer = setTimeout(() => {
      scrollDir = -1;
      resumeScroll();
    }, 2000);
  };
  
  const autoScroll = (time) => {
    if (lastTime === null) lastTime = time;
    const delta = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;

    const maxScroll = getMaxScroll();
    if (maxScroll <= 0) {
      scrollPos = 0;
      marquee.scrollLeft = 0;
      requestAnimationFrame(autoScroll);
      return;
    }

    if (!isManualPause) {
      if (time >= autoEdgePauseUntil) {
        scrollPos += scrollSpeed * delta * scrollDir;
      }

      if (scrollPos >= maxScroll && scrollDir === 1) {
        scrollPos = maxScroll;
        scrollDir = -1;
        autoEdgePauseUntil = time + 2000;
      } else if (scrollPos <= 0 && scrollDir === -1) {
        scrollPos = 0;
        scrollDir = 1;
        autoEdgePauseUntil = time + 2000;
      }

      marquee.scrollLeft = scrollPos;
    } else {
      scrollPos = marquee.scrollLeft;
    }

    requestAnimationFrame(autoScroll);
  };
  
  requestAnimationFrame(autoScroll);

  const pauseScroll = () => {
    isManualPause = true;
    scrollPos = marquee.scrollLeft;
  };

  const resumeScroll = () => {
    isManualPause = false;
    clearManualEndTimer();
    if (touchResumeTimer) {
      clearTimeout(touchResumeTimer);
      touchResumeTimer = null;
    }
    lastTime = null;
    scrollPos = marquee.scrollLeft;
  };
  
  scrollLeftBtn.addEventListener('click', () => {
    pauseScroll();
    marquee.scrollTo({
      left: Math.max(0, marquee.scrollLeft - scrollAmount),
      behavior: 'smooth'
    });
    setTimeout(resumeScroll, 350);
  });
  
  scrollRightBtn.addEventListener('click', () => {
    pauseScroll();
    const maxScroll = getMaxScroll();
    marquee.scrollTo({
      left: Math.min(maxScroll, marquee.scrollLeft + scrollAmount),
      behavior: 'smooth'
    });
    setTimeout(resumeScroll, 350);
  });
  
  marquee.addEventListener('mouseenter', pauseScroll);
  marquee.addEventListener('mouseleave', resumeScroll);
  
  marquee.addEventListener('wheel', pauseScroll, { passive: true });
  marquee.addEventListener('touchstart', () => {
    isTouching = true;
    pauseScroll();
  }, { passive: true });
  marquee.addEventListener('touchend', () => {
    isTouching = false;
    if (touchResumeTimer) clearTimeout(touchResumeTimer);
    touchResumeTimer = setTimeout(() => {
      if (!isTouching) resumeScroll();
    }, 250);
  });
  marquee.addEventListener('touchcancel', () => {
    isTouching = false;
    if (touchResumeTimer) clearTimeout(touchResumeTimer);
    touchResumeTimer = setTimeout(() => {
      if (!isTouching) resumeScroll();
    }, 250);
  });
  marquee.addEventListener('scroll', () => {
    if (!isManualPause) return;
    if (isTouching) return;
    if (touchResumeTimer) {
      clearTimeout(touchResumeTimer);
      touchResumeTimer = setTimeout(() => {
        if (!isTouching) resumeScroll();
      }, 250);
    }
    const maxScroll = getMaxScroll();
    if (maxScroll <= 0) return;

    if (marquee.scrollLeft >= maxScroll - 1) {
      scheduleManualEndResume();
    } else {
      clearManualEndTimer();
    }
  }, { passive: true });
}

// Scroll Top Button

const scrollToTopBtn = document.getElementById('scrollToTop');

if (scrollToTopBtn) {
  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
      scrollToTopBtn.classList.add('show');
    } else {
      scrollToTopBtn.classList.remove('show');
    }
  });

  scrollToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}