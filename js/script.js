// Header scroll effect, mobile navigation, and image loading states
document.addEventListener('DOMContentLoaded', function () {
  const header = document.querySelector('header');
  if (header) {
    let isScrolled = false;
    const onScroll = () => {
      const next = window.scrollY > 50;
      if (next !== isScrolled) {
        isScrolled = next;
        header.classList.toggle('scrolled', next);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('nav a');
  const hamburger = document.querySelector('.hamburger');
  const nav = document.querySelector('nav');
  const body = document.body;

  navLinks.forEach((link, index) => {
    link.style.setProperty('--item-index', index + 1);
    if (link.getAttribute('href') === currentPage) {
      link.classList.add('active');
    }
  });

  if (hamburger && nav) {
    const closeMenu = () => {
      hamburger.classList.remove('active');
      nav.classList.remove('active');
      body.classList.remove('menu-open');
    };

    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      nav.classList.toggle('active');
      body.classList.toggle('menu-open');
    });

    document.addEventListener('click', (e) => {
      if (nav.classList.contains('active') &&
        !nav.contains(e.target) &&
        !hamburger.contains(e.target)) {
        closeMenu();
      }
    });

    navLinks.forEach(link => link.addEventListener('click', closeMenu));
  }

  // Image loading state
  document.querySelectorAll('img').forEach(img => {
    if (img.complete) {
      img.classList.remove('loading');
    } else {
      img.classList.add('loading');
      img.addEventListener('load', () => img.classList.remove('loading'), { once: true });
      img.addEventListener('error', () => img.classList.remove('loading'), { once: true });
    }
  });

  new DynamicShowcase();
});

// Copyright protection for images
document.addEventListener('contextmenu', (e) => {
  if (e.target && e.target.tagName === 'IMG') {
    e.preventDefault();
  }
});

document.addEventListener('dragstart', (e) => {
  if (e.target && e.target.tagName === 'IMG') {
    e.preventDefault();
  }
});

// ─── Liquid Glass Cursor Glow ─────────────────────────────────────────────────
// Single fixed orb clipped to the section between the nearest visible border lines.
// Caches layout geometry and sleeps rAF when idle for 0% idle CPU usage.
(function initLiquidGlass() {
  if (!document.body || !window.matchMedia) return;

  // Disable on mobile/touch devices and for reduced-motion preferences
  if (
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    ('ontouchstart' in window && navigator.maxTouchPoints > 0)
  ) {
    return;
  }

  const COLORS = {
    light: { header: [37, 99, 235], footer: [29, 78, 216], card: [14, 165, 233], hero: [37, 99, 235], section: [96, 165, 250] },
    dark: { header: [96, 165, 250], footer: [59, 130, 246], card: [45, 212, 191], hero: [96, 165, 250], section: [147, 197, 253] }
  };

  const ORB_R = 240;
  const LERP = 0.10;
  const LINE_DIST = 120;
  const BLUR = 90;

  const orb = document.createElement('div');
  orb.id = 'lg-orb';
  orb.style.cssText = [
    'position:fixed', 'top:0', 'left:0',
    'width:' + (ORB_R * 2) + 'px', 'height:' + (ORB_R * 2) + 'px',
    'border-radius:50%', 'pointer-events:none', 'z-index:0',
    'opacity:0', 'filter:blur(' + BLUR + 'px)',
    'transition:opacity 0.35s ease', 'will-change:transform'
  ].join(';');
  document.body.appendChild(orb);

  const lineGlow = document.createElement('div');
  lineGlow.id = 'lg-line';
  lineGlow.style.cssText = [
    'position:fixed', 'left:0', 'top:0', 'width:100%', 'height:3px',
    'pointer-events:none', 'z-index:0', 'opacity:0',
    'transition:opacity 0.2s ease', 'filter:blur(3px)', 'will-change:transform'
  ].join(';');
  document.body.appendChild(lineGlow);

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let orbX = mouseX;
  let orbY = mouseY;
  let visible = false;
  let rafId = null;

  // Cached layout data (refreshed only on scroll/resize)
  let cachedLines = [];
  let headerRect = null;
  let footerRect = null;
  let heroRect = null;
  let layoutDirty = true;

  const headerEl = document.querySelector('header');
  const footerEl = document.querySelector('footer');
  const heroEl = document.querySelector('.home-hero,.hero');
  const borderEls = Array.from(document.querySelectorAll('section,.projects,.character-section,hr'));

  function isDark() { return document.documentElement.dataset.theme === 'dark'; }
  function rgb(zone) { return (isDark() ? COLORS.dark : COLORS.light)[zone] || COLORS.light.section; }
  function rgba(zone, a) { const c = rgb(zone); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

  function refreshLayout() {
    layoutDirty = false;
    const vh = window.innerHeight;
    const lines = [];

    headerRect = headerEl ? headerEl.getBoundingClientRect() : null;
    footerRect = footerEl ? footerEl.getBoundingClientRect() : null;
    heroRect = heroEl ? heroEl.getBoundingClientRect() : null;

    if (headerRect && headerRect.bottom > -10 && headerRect.bottom < vh + 10) {
      lines.push({ y: headerRect.bottom, zone: 'header' });
    }
    if (footerRect && footerRect.top > -10 && footerRect.top < vh + 10) {
      lines.push({ y: footerRect.top, zone: 'footer' });
    }

    for (let i = 0; i < borderEls.length; i++) {
      const el = borderEls[i];
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      if (el.tagName === 'HR') {
        lines.push({ y: r.top + r.height / 2, zone: 'section' });
        continue;
      }
      const s = window.getComputedStyle(el);
      if ((parseFloat(s.borderBottomWidth) || 0) >= 0.5 && s.borderBottomStyle !== 'none') {
        lines.push({ y: r.bottom, zone: 'section' });
      }
      if ((parseFloat(s.borderTopWidth) || 0) >= 0.5 && s.borderTopStyle !== 'none') {
        lines.push({ y: r.top, zone: 'section' });
      }
    }

    lines.sort((a, b) => a.y - b.y);
    const deduped = [];
    for (let i = 0; i < lines.length; i++) {
      if (!deduped.length || lines[i].y - deduped[deduped.length - 1].y > 4) {
        deduped.push(lines[i]);
      }
    }
    cachedLines = deduped;
  }

  function getZone(x, y) {
    if (headerRect && y >= headerRect.top && y <= headerRect.bottom) return 'header';
    if (footerRect && y >= footerRect.top && y <= footerRect.bottom) return 'footer';
    if (heroRect && x >= heroRect.left && x <= heroRect.right && y >= heroRect.top && y <= heroRect.bottom) return 'hero';
    return 'section';
  }

  let lastZone = '';
  let lastDark = null;

  function renderFrame() {
    rafId = null;
    if (!visible || document.hidden) return;
    if (layoutDirty) refreshLayout();

    const dx = mouseX - orbX;
    const dy = mouseY - orbY;
    orbX += dx * LERP;
    orbY += dy * LERP;

    orb.style.transform = 'translate3d(' + (orbX - ORB_R) + 'px,' + (orbY - ORB_R) + 'px,0)';

    const zone = getZone(orbX, orbY);
    const dark = isDark();
    if (zone !== lastZone || dark !== lastDark) {
      lastZone = zone;
      lastDark = dark;
      orb.style.mixBlendMode = dark ? 'screen' : 'normal';
      orb.style.background = 'radial-gradient(circle at center,' + rgba(zone, 0.38) + ' 0%,' + rgba(zone, 0.20) + ' 35%,' + rgba(zone, 0.07) + ' 65%,transparent 90%)';
    }

    const vh = window.innerHeight;
    let topY = 0, bottomY = vh;
    let nearDist = Infinity, nearY = null, nearZone = zone;

    for (let i = 0; i < cachedLines.length; i++) {
      const ln = cachedLines[i];
      if (ln.y <= orbY && ln.y > topY) topY = ln.y;
      if (ln.y > orbY && ln.y < bottomY) bottomY = ln.y;
      const d = Math.abs(ln.y - orbY);
      if (d < LINE_DIST && d < nearDist) {
        nearDist = d;
        nearY = ln.y;
        nearZone = ln.zone;
      }
    }

    const cT = Math.max(-150, topY - (orbY - ORB_R));
    const cB = Math.max(-150, (orbY + ORB_R) - bottomY);
    orb.style.clipPath = 'inset(' + cT + 'px -100px ' + cB + 'px -100px)';

    if (nearY !== null) {
      const a = 1 - nearDist / LINE_DIST;
      const pct = Math.max(0, Math.min(100, (orbX / window.innerWidth) * 100)).toFixed(1);
      lineGlow.style.opacity = (a * 0.75).toFixed(3);
      lineGlow.style.transform = 'translate3d(0,' + (nearY - 1) + 'px,0)';
      lineGlow.style.height = Math.round(2 + 2 * a) + 'px';
      lineGlow.style.background = 'radial-gradient(ellipse 350px 8px at ' + pct + '% 50%,' + rgba(nearZone, a * 0.85) + ' 0%,' + rgba(nearZone, a * 0.35) + ' 50%,transparent 100%)';
      lineGlow.style.boxShadow = '0 0 ' + Math.round(8 * a) + 'px ' + Math.round(3 * a) + 'px ' + rgba(nearZone, a * 0.4);
    } else {
      lineGlow.style.opacity = '0';
    }

    // Keep animating only while orb is still catching up to the cursor
    if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function scheduleRender() {
    if (!rafId && visible && !document.hidden) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  const markLayoutDirty = () => {
    layoutDirty = true;
    scheduleRender();
  };

  window.addEventListener('scroll', markLayoutDirty, { passive: true });
  window.addEventListener('resize', markLayoutDirty, { passive: true });

  const HIDE_SELECTOR = '.card, .dynamic-showcase-card, .skill-card, .cert-card, .category-card, .featured-card, .stat-item, .skills-grid, .certs-grid';

  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;

    const target = e.target;
    if (target && target.closest) {
      const hoveredCard = target.closest('.card');
      if (hoveredCard) {
        const r = hoveredCard.getBoundingClientRect();
        hoveredCard.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        hoveredCard.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }

      if (target.closest(HIDE_SELECTOR)) {
        if (visible) {
          visible = false;
          orb.style.opacity = '0';
          lineGlow.style.opacity = '0';
        }
        return;
      }
    }

    if (!visible) {
      visible = true;
      orb.style.opacity = '1';
    }
    scheduleRender();
  }, { passive: true });

  document.addEventListener('mouseleave', function () {
    visible = false;
    orb.style.opacity = '0';
    lineGlow.style.opacity = '0';
  });
})();

// Dynamic Showcase Rotation for Home Screen
const SHOWCASE_ITEMS = [
  {
    type: 'Mechanical Design',
    title: 'CAD & Mechanical Design',
    desc: 'Precision 3D modeling, parametric mechanical assemblies, and technical engineering drawings.',
    icon: 'fa-solid fa-compass-drafting',
    color: '#60a5fa',
    link: 'projects-cad.html',
    linkText: 'Explore CAD Portfolio'
  },
  {
    type: 'Hardware & Control',
    title: 'Embedded Systems & Robotics',
    desc: 'Microcontroller programming, sensor/actuator interfacing.',
    icon: 'fa-solid fa-microchip',
    color: '#2dd4bf',
    link: 'projects-arduino.html',
    linkText: 'Explore Electronics'
  },
  {
    type: 'Software & Simulation',
    title: 'C# & Unity Interactive Dev',
    desc: 'Developing interactive real-time physics, and custom systems architecture using Unity & C#.',
    icon: 'fa-brands fa-unity',
    color: '#818cf8',
    link: 'projects-games.html',
    linkText: 'Explore Interactive Work'
  },
  {
    type: 'Profile',
    title: 'Mechatronics Engineer',
    desc: 'Mechatronics Engineering student integrating mechanical design, robotics, and software systems.',
    icon: 'fa-solid fa-user-gear',
    color: '#2563eb',
    link: 'about.html',
    linkText: 'View About Me',
    secondaryLink: 'https://www.linkedin.com/in/karimabdelnour26/',
    secondaryText: 'LinkedIn'
  },
  {
    type: 'Credential',
    title: 'SOLIDWORKS CAD Certified',
    desc: '3D CAD for Education Specialization earned from Dassault Systèmes & Coursera.',
    icon: 'fa-solid fa-certificate',
    color: '#38bdf8',
    link: 'about.html#certifications',
    linkText: 'View Credentials'
  }
];

class DynamicShowcase {
  constructor() {
    this.container = document.getElementById('dynamic-showcase');
    if (!this.container) return;

    this.content = this.container.querySelector('.showcase-content');
    this.icon = document.getElementById('showcase-icon');
    this.title = document.getElementById('showcase-title');
    this.desc = document.getElementById('showcase-desc');
    this.link = document.getElementById('showcase-link');
    this.linkText = document.getElementById('showcase-link-text');
    this.secondaryLink = document.getElementById('showcase-secondary-link');
    this.secondaryText = document.getElementById('showcase-secondary-text');
    this.glow = document.getElementById('showcase-glow');
    this.dotsContainer = document.getElementById('showcase-dots');
    this.progress = document.getElementById('showcase-progress');

    this.prevBtn = document.getElementById('showcase-prev');
    this.nextBtn = document.getElementById('showcase-next');

    this.currentIndex = 0;
    this.timer = null;
    this.duration = 5000;
    this.isPaused = false;

    this.init();
  }

  init() {
    if (this.dotsContainer) {
      this.dotsContainer.innerHTML = '';
      SHOWCASE_ITEMS.forEach((_, idx) => {
        const dot = document.createElement('div');
        dot.className = 'showcase-dot' + (idx === 0 ? ' active' : '');
        dot.addEventListener('click', () => this.goTo(idx));
        this.dotsContainer.appendChild(dot);
      });
    }

    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => {
        this.goTo((this.currentIndex - 1 + SHOWCASE_ITEMS.length) % SHOWCASE_ITEMS.length);
      });
    }
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => {
        this.goTo((this.currentIndex + 1) % SHOWCASE_ITEMS.length);
      });
    }

    this.container.addEventListener('mouseenter', () => {
      this.isPaused = true;
      if (this.progress) this.progress.style.transition = 'none';
    });
    this.container.addEventListener('mouseleave', () => {
      this.isPaused = false;
      this.startProgress();
    });

    this.renderCurrent(false);
    this.startCycle();
  }

  goTo(index) {
    if (index === this.currentIndex) return;
    this.currentIndex = index;
    this.renderCurrent(true);
    this.resetTimer();
  }

  renderCurrent(animate = true) {
    const item = SHOWCASE_ITEMS[this.currentIndex];

    const applyContent = () => {
      if (this.icon) {
        this.icon.innerHTML = `<i class="${item.icon}"></i>`;
        this.icon.style.color = item.color;
        this.icon.style.background = `${item.color}22`;
      }
      if (this.title) this.title.textContent = item.title;
      if (this.desc) this.desc.textContent = item.desc;
      if (this.link && this.linkText) {
        this.link.href = item.link || '#';
        this.linkText.textContent = item.linkText || 'Explore';
        if (item.target) {
          this.link.setAttribute('target', item.target);
          this.link.setAttribute('rel', 'noopener noreferrer');
        } else {
          this.link.removeAttribute('target');
          this.link.removeAttribute('rel');
        }
      }
      if (this.secondaryLink) {
        if (item.secondaryLink) {
          this.secondaryLink.href = item.secondaryLink;
          if (this.secondaryText) this.secondaryText.textContent = item.secondaryText || 'LinkedIn';
          this.secondaryLink.style.display = 'inline-flex';
        } else {
          this.secondaryLink.style.display = 'none';
        }
      }
      if (this.glow) {
        this.glow.style.background = `radial-gradient(circle, ${item.color}33 0%, transparent 70%)`;
      }

      if (this.dotsContainer) {
        Array.from(this.dotsContainer.children).forEach((dot, idx) => {
          dot.classList.toggle('active', idx === this.currentIndex);
          dot.style.background = idx === this.currentIndex ? item.color : '';
        });
      }
    };

    if (animate && this.content) {
      this.content.style.opacity = '0';
      this.content.style.transform = 'scale(0.96)';
      setTimeout(() => {
        applyContent();
        this.content.style.opacity = '1';
        this.content.style.transform = 'scale(1)';
      }, 240);
    } else {
      applyContent();
    }
  }

  startProgress() {
    if (!this.progress) return;
    this.progress.style.transition = 'none';
    this.progress.style.width = '0%';
    setTimeout(() => {
      if (!this.progress || this.isPaused) return;
      this.progress.style.transition = `width ${this.duration}ms linear`;
      this.progress.style.width = '100%';
    }, 50);
  }

  startCycle() {
    this.startProgress();
    this.timer = setInterval(() => {
      if (this.isPaused || document.hidden) return;
      this.currentIndex = (this.currentIndex + 1) % SHOWCASE_ITEMS.length;
      this.renderCurrent(true);
      this.startProgress();
    }, this.duration);
  }

  resetTimer() {
    clearInterval(this.timer);
    this.startCycle();
  }
}
