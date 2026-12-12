/**
 * CyberShield LK — Main Application Script
 * Modular, privacy-first client-side logic for URL scanning (mock + /api/check-url hook),
 * local password strength analysis, Spot the Phish game, flip cards, Academy quizzes,
 * Chart.js dashboard, localStorage account portal, certificate generator, and animations.
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  // =========================================================================
  // 1. STATE & LOCAL STORAGE HELPERS
  // =========================================================================
  const STORAGE_KEYS = {
    THEME: 'cybershield_theme',
    LANG: 'cybershield_lang',
    SESSION: 'cybershield_session',
    USERS: 'cybershield_users',
    PROGRESS: 'cybershield_progress'
  };

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  const defaultProgress = {
    lessons: {},       // { "beginner-0": true, ... }
    quizzes: {},       // { beginner: { score: 3, total: 3, pct: 100, passed: true, date: "..." } }
    phishFound: [],    // ["bank-0", ...]
    reportsCount: 0,
    userScansCount: 0
  };

  let appProgress = readStorage(STORAGE_KEYS.PROGRESS, defaultProgress);
  if (!appProgress.lessons) appProgress = { ...defaultProgress, ...appProgress };

  // =========================================================================
  // 2. TRANSLATIONS (ENGLISH / SINHALA)
  // =========================================================================
  const translations = {
    en: {
      nav_url: 'URL Checker',
      nav_password: 'Password Lab',
      nav_phishing: 'Spot the Phish',
      nav_scams: 'Scam Alerts',
      nav_academy: 'Academy',
      nav_dashboard: 'Dashboard',
      nav_about: 'About',
      nav_account: 'Sign In',
      hero_badge: 'SRI LANKA CYBER DEFENSE INITIATIVE',
      hero_headline: 'Stay safe online, Sri Lanka',
      hero_subtitle:
        'Empowering university students, school learners, families, and small businesses across Sri Lanka to detect phishing links, block OTP scams, and build unbreakable digital habits.',
      hero_cta_url: 'Check a URL',
      hero_cta_learn: 'Start Learning',
      hero_metric_local: 'Client-Side Privacy',
      hero_metric_modules: 'Interactive Labs',
      hero_metric_bilingual: 'Bilingual Support',
      url_title: 'Suspicious URL Checker',
      url_desc:
        'Paste any website, SMS, or WhatsApp link before clicking. Currently powered by local heuristic inspection — ready for seamless backend integration via /api/check-url.',
      url_scan_btn: 'Scan Link',
      pw_title: 'Zero-Knowledge Password Checker',
      pw_desc:
        'Test how resilient your password is against brute-force and dictionary attacks. Runs 100% inside your browser — your password never leaves your device.',
      phish_title: 'Spot the Phish',
      phish_desc:
        'Click on the suspicious red flags inside these safe sample SMS and email messages. Can you spot every trap before clicking?',
      scams_title: 'Common Sri Lankan Scams',
      scams_desc:
        'Click or press Enter on any card to flip and reveal the warning signs and immediate defensive steps.',
      academy_title: 'Cybersecurity Academy',
      academy_desc:
        'Complete interactive lessons across three skill levels and pass the certification quiz to earn your CyberShield LK digital certificate.',
      dash_title: 'Sri Lanka Threat Dashboard',
      dash_desc:
        'Sample telemetry tracking community URL scans, scam categories, and cyber awareness growth across Sri Lanka.',
      portal_title: 'Your Learning Dashboard',
      portal_desc:
        'Track your completed modules, review saved quiz scores, and download your completion certificate. Saved locally in your browser.',
      about_title: 'Why CyberShield LK Matters'
    },
    si: {
      nav_url: 'සබැඳි පරීක්ෂකය',
      nav_password: 'මුරපද පරීක්ෂාව',
      nav_phishing: 'වංචා හඳුනාගන්න',
      nav_scams: 'වංචා අනතුරු',
      nav_academy: 'ඇකඩමිය',
      nav_dashboard: 'දත්ත පුවරුව',
      nav_about: 'අප ගැන',
      nav_account: 'පිවිසෙන්න',
      hero_badge: 'ශ්‍රී ලංකා සයිබර් ආරක්ෂණ වැඩසටහන',
      hero_headline: 'අන්තර්ජාලයේ ආරක්ෂිත වන්න, ශ්‍රී ලංකා',
      hero_subtitle:
        'ශ්‍රී ලංකාවේ විශ්වවිද්‍යාල සිසුන්, පාසල් සිසුන්, පවුල් සහ කුඩා ව්‍යාපාර සඳහා ව්‍යාජ සබැඳි, OTP වංචා සහ සයිබර් තර්ජන හඳුනාගැනීමට මඟ පෙන්වන වේදිකාව.',
      hero_cta_url: 'සබැඳිය පරීක්ෂා කරන්න',
      hero_cta_learn: 'ඉගෙනීම අරඹන්න',
      hero_metric_local: 'පූර්ණ පෞද්ගලිකත්වය',
      hero_metric_modules: 'ප්‍රායෝගික පුහුණු',
      hero_metric_bilingual: 'ද්විභාෂා සහාය',
      url_title: 'සැකසහිත සබැඳි (URL) පරීක්ෂකය',
      url_desc:
        'ඕනෑම වෙබ් අඩවි හෝ WhatsApp/SMS සබැඳියක් ක්ලික් කිරීමට පෙර පරීක්ෂා කරන්න.',
      url_scan_btn: 'පරීක්ෂා කරන්න',
      pw_title: 'ආරක්ෂිත මුරපද පරීක්ෂකය',
      pw_desc:
        'ඔබගේ මුරපදයේ ශක්තිමත්භාවය පරීක්ෂා කරන්න. මෙය 100% ඔබගේ බ්‍රව්සරය තුළ පමණක් ක්‍රියාත්මක වේ.',
      phish_title: 'ව්‍යාජ පණිවිඩ (Phishing) හඳුනාගන්න',
      phish_desc:
        'පහත ආදර්ශ SMS සහ ඊමේල් පණිවිඩ තුළ ඇති සැකසහිත ස්ථාන මත ක්ලික් කරන්න.',
      scams_title: 'ශ්‍රී ලංකාවේ බහුල අන්තර්ජාල වංචා',
      scams_desc:
        'අනතුරු ඇඟවීම් සහ ආරක්ෂිත පියවර බැලීමට ඕනෑම කාඩ්පතක් මත ක්ලික් කරන්න.',
      academy_title: 'සයිබර් ආරක්ෂණ ඇකඩමිය',
      academy_desc:
        'පාඩම් සම්පූර්ණ කර ප්‍රශ්නාවලිය සමත් වී CyberShield LK සහතිකපත්‍රය ලබා ගන්න.',
      dash_title: 'ශ්‍රී ලංකා තර්ජන දත්ත පුවරුව',
      dash_desc:
        'ශ්‍රී ලංකාව පුරා සිදුකළ සබැඳි පරීක්ෂා සහ වංචා ප්‍රවණතා පෙන්වන ආදර්ශ දත්ත.',
      portal_title: 'ඔබගේ ඉගෙනුම් පුවරුව',
      portal_desc:
        'සම්පූර්ණ කළ පාඩම්, ප්‍රශ්නාවලි ලකුණු සහ ඔබගේ සහතිකපත්‍රය මෙහිදී බලාගත හැක.',
      about_title: 'CyberShield LK වැදගත් වන්නේ ඇයි?'
    }
  };

  let currentLang = localStorage.getItem(STORAGE_KEYS.LANG) || 'en';
  if (!translations[currentLang]) currentLang = 'en';

  const langToggleBtn = document.getElementById('lang-toggle');
  const langLabel = document.getElementById('lang-label');

  function applyLanguage(lang, runTyping = false) {
    currentLang = lang;
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
    document.documentElement.lang = lang === 'si' ? 'si' : 'en';

    const dict = translations[lang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (!dict[key]) return;
      // Preserve child SVG icons inside CTA buttons if present
      const spanChild = el.querySelector('span');
      if (spanChild && el.classList.contains('btn')) {
        spanChild.textContent = dict[key];
      } else {
        el.textContent = dict[key];
      }
    });

    if (langLabel) {
      langLabel.textContent = lang === 'en' ? 'EN / සිං' : 'සිං / EN';
    }

    if (runTyping) {
      startTypingHeadline(dict.hero_headline);
    } else {
      const headlineEl = document.getElementById('typing-headline');
      if (headlineEl) headlineEl.textContent = dict.hero_headline;
    }

    updateAccountUI();
  }

  langToggleBtn?.addEventListener('click', () => {
    applyLanguage(currentLang === 'en' ? 'si' : 'en', true);
    showToast(currentLang === 'si' ? 'භාෂාව සිංහලට මාරු කරන ලදී' : 'Language switched to English');
  });

  // =========================================================================
  // 3. THEME TOGGLE (DARK / LIGHT)
  // =========================================================================
  const themeToggleBtn = document.getElementById('theme-toggle');
  let currentTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
  document.documentElement.setAttribute('data-theme', currentTheme);

  themeToggleBtn?.addEventListener('click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem(STORAGE_KEYS.THEME, currentTheme);
    updateChartsTheme();
  });

  // =========================================================================
  // 4. PRELOADER ("scanning system...")
  // =========================================================================
  const preloader = document.getElementById('preloader');
  const preloaderPercent = document.getElementById('preloader-percent');
  const preloaderBarFill = document.getElementById('preloader-bar-fill');

  function runPreloader() {
    if (!preloader) return;
    if (prefersReducedMotion) {
      preloader.classList.add('fade-out');
      startTypingHeadline(translations[currentLang].hero_headline);
      return;
    }

    let pct = 0;
    const timer = setInterval(() => {
      pct += Math.floor(Math.random() * 14) + 8;
      if (pct >= 100) {
        pct = 100;
        clearInterval(timer);
        if (preloaderPercent) preloaderPercent.textContent = '100%';
        if (preloaderBarFill) preloaderBarFill.style.width = '100%';
        setTimeout(() => {
          preloader.classList.add('fade-out');
          startTypingHeadline(translations[currentLang].hero_headline);
        }, 260);
      } else {
        if (preloaderPercent) preloaderPercent.textContent = `${pct}%`;
        if (preloaderBarFill) preloaderBarFill.style.width = `${pct}%`;
      }
    }, 65);
  }

  // =========================================================================
  // 5. TYPING EFFECT HEADLINE
  // =========================================================================
  let typingTimeoutId = null;

  function startTypingHeadline(text) {
    const el = document.getElementById('typing-headline');
    if (!el) return;
    if (typingTimeoutId) clearTimeout(typingTimeoutId);

    if (prefersReducedMotion) {
      el.textContent = text;
      return;
    }

    el.textContent = '';
    let idx = 0;
    function step() {
      if (idx <= text.length) {
        el.textContent = text.slice(0, idx);
        idx += 1;
        typingTimeoutId = setTimeout(step, 48);
      }
    }
    step();
  }

  // =========================================================================
  // 6. SUBTLE MATRIX BACKGROUND CANVAS
  // =========================================================================
  function initMatrixBackground() {
    const canvas = document.getElementById('bg-matrix');
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const chars = '01LKCS$#@%*';
    const fontSize = 14;
    let columns = 0;
    let drops = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columns = Math.floor(canvas.width / fontSize);
      drops = Array.from({ length: columns }, () => Math.random() * -40);
    }

    resize();
    window.addEventListener('resize', resize);

    let lastFrame = 0;
    function draw(ts) {
      if (document.hidden) {
        requestAnimationFrame(draw);
        return;
      }
      if (ts - lastFrame < 65) {
        requestAnimationFrame(draw);
        return;
      }
      lastFrame = ts;

      ctx.fillStyle = currentTheme === 'dark' ? 'rgba(5, 10, 20, 0.14)' : 'rgba(242, 246, 252, 0.22)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px JetBrains Mono, monospace`;
      for (let i = 0; i < drops.length; i += 1) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillStyle = i % 3 === 0 ? '#00d4ff' : '#00ff9d';
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i] += 1;
      }
      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  // =========================================================================
  // 7. THREE.JS HERO 3D ROTATING GLOBE & FLOATING PARTICLES
  // =========================================================================
  function initHeroThreeJS() {
    const container = document.getElementById('hero-canvas-container');
    if (!container || typeof THREE === 'undefined') return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.z = 7.2;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    group.position.x = window.innerWidth > 980 ? 1.8 : 0;
    scene.add(group);

    // Wireframe Cyber Globe
    const globeGeo = new THREE.IcosahedronGeometry(2.15, 2);
    const globeMat = new THREE.MeshBasicMaterial({
      color: 0x00d4ff,
      wireframe: true,
      transparent: true,
      opacity: 0.28
    });
    const globe = new THREE.Mesh(globeGeo, globeMat);
    group.add(globe);

    // Inner Shield Core
    const coreGeo = new THREE.OctahedronGeometry(1.15, 0);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x00ff9d,
      wireframe: true,
      transparent: true,
      opacity: 0.42
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    // Orbital Defense Ring
    const ringGeo = new THREE.TorusGeometry(2.8, 0.025, 16, 100);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x00ff9d,
      transparent: true,
      opacity: 0.45
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 3;
    ring.rotation.y = Math.PI / 6;
    group.add(ring);

    // Floating Particles
    const particleCount = 160;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 14;
      positions[i + 1] = (Math.random() - 0.5) * 9;
      positions[i + 2] = (Math.random() - 0.5) * 8;
    }
    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const partMat = new THREE.PointsMaterial({
      color: 0x00ff9d,
      size: 0.05,
      transparent: true,
      opacity: 0.7
    });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    let mouseX = 0;
    let mouseY = 0;
    if (isFinePointer && !prefersReducedMotion) {
      window.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 0.5;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 0.5;
      });
    }

    window.addEventListener('resize', () => {
      if (!container.clientWidth || !container.clientHeight) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      group.position.x = window.innerWidth > 980 ? 1.8 : 0;
    });

    function animate() {
      if (!prefersReducedMotion) {
        globe.rotation.y += 0.0028;
        globe.rotation.x += 0.001;
        core.rotation.y -= 0.005;
        ring.rotation.z += 0.004;
        particles.rotation.y += 0.0008;
        group.rotation.y += (mouseX - group.rotation.y) * 0.04;
        group.rotation.x += (mouseY - group.rotation.x) * 0.04;
      }
      renderer.render(scene, camera);
      if (!prefersReducedMotion) requestAnimationFrame(animate);
    }

    animate();
  }

  // =========================================================================
  // 8. CUSTOM CURSOR, 3D CARD TILT & MOBILE NAV
  // =========================================================================
  function initCursorAndTilt() {
    if (!prefersReducedMotion && isFinePointer) {
      const dot = document.getElementById('cursor-dot');
      const ring = document.getElementById('cursor-ring');
      if (dot && ring) {
        let rx = 0;
        let ry = 0;
        let mx = 0;
        let my = 0;

        window.addEventListener('mousemove', (e) => {
          mx = e.clientX;
          my = e.clientY;
          dot.style.opacity = '1';
          ring.style.opacity = '1';
          dot.style.left = `${mx}px`;
          dot.style.top = `${my}px`;
        });

        function follow() {
          rx += (mx - rx) * 0.18;
          ry += (my - ry) * 0.18;
          ring.style.left = `${rx}px`;
          ring.style.top = `${ry}px`;
          requestAnimationFrame(follow);
        }
        follow();

        document.addEventListener('mouseover', (e) => {
          const interactive = e.target.closest('a, button, input, select, textarea, .flip-card, .phish-hotspot');
          ring.classList.toggle('hovering', Boolean(interactive));
        });
      }

      // 3D Tilt on hover
      document.querySelectorAll('.tilt-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-3px)`;
        });
        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
        });
      });
    }

    // Mobile Nav Toggle
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    navToggle?.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navMenu?.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle?.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // =========================================================================
  // 9. LENIS SMOOTH SCROLL, SCROLL PROGRESS, GSAP ANIMATIONS & TEXT SCRAMBLE
  // =========================================================================
  let lenisInstance = null;

  function scrambleTextEffect(el) {
    if (!el || prefersReducedMotion || el.dataset.scrambled === 'true') return;
    el.dataset.scrambled = 'true';
    const finalText = el.textContent;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%';
    let iteration = 0;
    const interval = setInterval(() => {
      el.textContent = finalText
        .split('')
        .map((char, index) => {
          if (char === ' ') return ' ';
          if (index < iteration) return finalText[index];
          return chars[Math.floor(Math.random() * chars.length)];
        })
        .join('');
      iteration += Math.max(1, finalText.length / 18);
      if (iteration >= finalText.length) {
        el.textContent = finalText;
        clearInterval(interval);
      }
    }, 32);
  }

  function animateCounter(el) {
    if (!el || el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';
    const target = Number(el.getAttribute('data-target') || 0);
    if (prefersReducedMotion) {
      el.textContent = target.toLocaleString();
      return;
    }
    const duration = 1200;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(tick);
  }

  function initScrollAndAnimations() {
    const progressBar = document.getElementById('scroll-progress');

    function updateScrollProgress() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.round((scrollTop / docHeight) * 100)) : 0;
      if (progressBar) {
        progressBar.style.width = `${pct}%`;
        progressBar.setAttribute('aria-valuenow', String(pct));
      }
    }

    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    updateScrollProgress();

    // Smooth scrolling with Lenis
    if (!prefersReducedMotion && typeof Lenis !== 'undefined') {
      lenisInstance = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });

      if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        lenisInstance.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => {
          lenisInstance.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      } else {
        function raf(time) {
          lenisInstance.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
      }
    }

    // Smooth anchor navigation
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;
        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;
        e.preventDefault();
        if (lenisInstance && !prefersReducedMotion) {
          lenisInstance.scrollTo(targetEl, { offset: -70 });
        } else {
          targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      });
    });

    // GSAP ScrollTrigger Reveals + Scramble + Counters
    if (!prefersReducedMotion && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);

      gsap.utils.toArray('.reveal-up').forEach((el) => {
        gsap.from(el, {
          y: 34,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true
          }
        });
      });

      document.querySelectorAll('.scramble-text').forEach((heading) => {
        ScrollTrigger.create({
          trigger: heading,
          start: 'top 85%',
          once: true,
          onEnter: () => scrambleTextEffect(heading)
        });
      });

      document.querySelectorAll('.counter').forEach((counter) => {
        ScrollTrigger.create({
          trigger: counter,
          start: 'top 90%',
          once: true,
          onEnter: () => animateCounter(counter)
        });
      });
    } else {
      // Fallback for reduced motion or if GSAP fails to load
      document.querySelectorAll('.counter').forEach(animateCounter);
    }
  }

  // =========================================================================
  // 10. URL CHECKER (MOCK + /api/check-url BACKEND HOOK)
  // =========================================================================
  const urlForm = document.getElementById('url-check-form');
  const urlInput = document.getElementById('url-input');
  const urlScanProgress = document.getElementById('url-scan-progress');
  const urlScanStatus = document.getElementById('url-scan-status');
  const urlResultCard = document.getElementById('url-result-card');
  const urlResultIcon = document.getElementById('url-result-icon');
  const urlResultVerdict = document.getElementById('url-result-verdict');
  const urlResultTarget = document.getElementById('url-result-target');
  const urlResultScore = document.getElementById('url-result-score');
  const urlResultSummary = document.getElementById('url-result-summary');
  const urlResultChecks = document.getElementById('url-result-checks');
  const reportUrlBtn = document.getElementById('report-url-btn');

  let lastCheckedUrl = '';

  /**
   * Mock URL threat analysis.
   * Keep all API keys on a backend server; swap USE_LIVE_API to true once `/api/check-url` is deployed.
   */
  const USE_LIVE_API = false;

  async function checkUrlSafety(rawInput) {
    const normalized = /^https?:\/\//i.test(rawInput) ? rawInput.trim() : `https://${rawInput.trim()}`;

    if (USE_LIVE_API) {
      const response = await fetch('/api/check-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalized })
      });
      if (!response.ok) throw new Error('Threat intelligence service unavailable');
      return response.json();
    }

    return mockThreatIntelligenceCheck(normalized);
  }

  function mockThreatIntelligenceCheck(normalizedUrl) {
    let parsed;
    try {
      parsed = new URL(normalizedUrl);
    } catch {
      return {
        url: normalizedUrl,
        verdict: 'dangerous',
        label: 'INVALID / MALFORMED URL',
        score: 12,
        summary: 'This link is malformed or uses deceptive syntax often seen in phishing messages.',
        checks: ['✖ Failed standard URL syntax validation']
      };
    }

    const host = parsed.hostname.toLowerCase();
    const full = parsed.href.toLowerCase();
    const checks = [];
    let riskPoints = 0;

    // 1. Protocol check
    if (parsed.protocol === 'http:') {
      riskPoints += 22;
      checks.push('⚠ Unencrypted HTTP connection (no TLS/HTTPS lock)');
    } else {
      checks.push('✔ Uses HTTPS encryption');
    }

    // 2. Trusted Sri Lankan public domains
    const trustedDomains = ['cert.gov.lk', 'gov.lk', 'cbsl.gov.lk', 'slpost.gov.lk'];
    const isTrustedGov = trustedDomains.some((d) => host === d || host.endsWith(`.${d}`));
    if (isTrustedGov && parsed.protocol === 'https:') {
      checks.push('✔ Verified Sri Lankan .gov.lk domain namespace');
      return {
        url: parsed.href,
        verdict: 'safe',
        label: 'SAFE',
        score: 96,
        summary: 'No phishing indicators found. Always still verify you are on the exact official domain.',
        checks
      };
    }

    // 3. URL Shorteners
    const shorteners = ['bit.ly', 'tinyurl.com', 't.co', 'rb.gy', 'is.gd', 'cutt.ly'];
    if (shorteners.includes(host)) {
      riskPoints += 35;
      checks.push('⚠ Uses a URL shortener that hides the true destination');
    }

    // 4. IP-based URL or @ obfuscation
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || full.includes('@')) {
      riskPoints += 45;
      checks.push('✖ Uses raw IP address or @ redirect trick');
    }

    // 5. High-risk / cheap scam TLDs
    const riskyTlds = ['.xyz', '.top', '.tk', '.ml', '.ga', '.click', '.loan', '.zip'];
    if (riskyTlds.some((tld) => host.endsWith(tld))) {
      riskPoints += 32;
      checks.push('✖ Uses a high-risk top-level domain frequently abused in SMS scams');
    }

    // 6. Lookalike Sri Lankan brand / OTP keywords
    const baitKeywords = [
      'lankabank', 'combank', 'sampath', 'boc', 'peoplesbank', 'hnb',
      'sl-post', 'slpost', 'parcel', 'otp', 'verify', 'claim', 'prize', 'reward', 'wallet-login'
    ];
    const matchedKeywords = baitKeywords.filter((kw) => full.includes(kw) && !host.endsWith('.gov.lk'));
    if (matchedKeywords.length > 0) {
      riskPoints += 45;
      checks.push(`✖ Contains high-risk impersonation/bait keywords (${matchedKeywords.slice(0, 3).join(', ')})`);
    }

    // 7. Excessive hyphens or subdomains
    if ((host.match(/-/g) || []).length >= 2 || host.split('.').length >= 4) {
      riskPoints += 18;
      checks.push('⚠ Unusual number of hyphens or subdomains in domain name');
    }

    const trustScore = Math.max(5, Math.min(98, 95 - riskPoints));

    if (trustScore >= 75) {
      checks.push('✔ No obvious phishing keywords or lookalike patterns detected');
      return {
        url: parsed.href,
        verdict: 'safe',
        label: 'SAFE',
        score: trustScore,
        summary: 'Looks clean under heuristic checks. Continue practicing caution before entering personal credentials.',
        checks
      };
    }

    if (trustScore >= 45) {
      return {
        url: parsed.href,
        verdict: 'suspicious',
        label: 'SUSPICIOUS',
        score: trustScore,
        summary: 'Caution advised! This link hides its destination or lacks proper security signals. Verify via an official app or website.',
        checks
      };
    }

    return {
      url: parsed.href,
      verdict: 'dangerous',
      label: 'DANGEROUS',
      score: trustScore,
      summary: 'High probability of phishing or credential theft! Do NOT open this link or enter any OTP, NIC, or bank details.',
      checks
    };
  }

  document.querySelectorAll('[data-sample-url]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (urlInput) {
        urlInput.value = btn.getAttribute('data-sample-url') || '';
        urlForm?.dispatchEvent(new Event('submit', { cancelable: true }));
      }
    });
  });

  urlForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const raw = urlInput?.value.trim();
    if (!raw) return;

    urlResultCard?.classList.add('hidden');
    urlScanProgress?.classList.remove('hidden');
    if (urlScanStatus) urlScanStatus.textContent = 'Analyzing domain syntax, TLS & Sri Lankan scam heuristics...';

    const delay = prefersReducedMotion ? 120 : 850;
    await new Promise((resolve) => setTimeout(resolve, delay));

    try {
      const res = await checkUrlSafety(raw);
      lastCheckedUrl = res.url;

      urlScanProgress?.classList.add('hidden');
      urlResultCard?.classList.remove('hidden', 'verdict-safe', 'verdict-suspicious', 'verdict-dangerous');
      urlResultCard?.classList.add(`verdict-${res.verdict}`);

      const icons = { safe: '🛡️', suspicious: '⚠️', dangerous: '🚫' };
      if (urlResultIcon) urlResultIcon.textContent = icons[res.verdict] || '🔍';
      if (urlResultVerdict) urlResultVerdict.textContent = res.label;
      if (urlResultTarget) urlResultTarget.textContent = res.url;
      if (urlResultScore) urlResultScore.textContent = `${res.score}/100`;
      if (urlResultSummary) urlResultSummary.textContent = res.summary;

      if (urlResultChecks) {
        urlResultChecks.innerHTML = '';
        res.checks.forEach((txt) => {
          const li = document.createElement('li');
          li.textContent = txt;
          urlResultChecks.appendChild(li);
        });
      }

      appProgress.userScansCount += 1;
      writeStorage(STORAGE_KEYS.PROGRESS, appProgress);
      bumpKpiCounter('kpi-scans', 1);
      if (res.verdict !== 'safe') bumpKpiCounter('kpi-threats', 1);
    } catch {
      urlScanProgress?.classList.add('hidden');
      showToast('Unable to inspect URL right now.');
    }
  });

  reportUrlBtn?.addEventListener('click', () => {
    openReportModal(lastCheckedUrl || urlInput?.value || '');
  });

  // =========================================================================
  // 11. PASSWORD STRENGTH CHECKER (100% LOCAL)
  // =========================================================================
  const pwInput = document.getElementById('pw-input');
  const pwToggleVis = document.getElementById('pw-toggle-vis');
  const pwStrengthFill = document.getElementById('pw-strength-fill');
  const pwStrengthLabel = document.getElementById('pw-strength-label');
  const pwCrackTime = document.getElementById('pw-crack-time');
  const pwLenVal = document.getElementById('pw-len-val');
  const pwEntropyVal = document.getElementById('pw-entropy-val');
  const pwCharsetVal = document.getElementById('pw-charset-val');
  const pwChecklist = document.getElementById('pw-checklist');

  const COMMON_PASSWORDS = [
    'password', '123456', '12345678', 'qwerty', 'admin', 'colombo',
    'srilanka', 'kandy', 'welcome', 'abc123', 'iloveyou', '111111'
  ];

  function formatCrackTime(seconds) {
    if (seconds < 1) return 'Instantly (< 1 sec)';
    if (seconds < 60) return `${Math.round(seconds)} seconds`;
    if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
    if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
    if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
    const years = seconds / 31536000;
    if (years < 1000) return `${Math.round(years)} years`;
    if (years < 1e6) return `${Math.round(years / 1000)}k years`;
    return 'Centuries+';
  }

  function evaluatePasswordLocally(pw) {
    const len = pw.length;
    const hasLower = /[a-z]/.test(pw);
    const hasUpper = /[A-Z]/.test(pw);
    const hasNumber = /[0-9]/.test(pw);
    const hasSymbol = /[^A-Za-z0-9]/.test(pw);
    const lowerPw = pw.toLowerCase();
    const hasCommonPattern =
      len > 0 &&
      (COMMON_PASSWORDS.some((w) => lowerPw.includes(w)) ||
        /(.)\1{2,}/.test(pw) ||
        /1234|2345|3456|abcd|qwer/i.test(pw));

    let charset = 0;
    if (hasLower) charset += 26;
    if (hasUpper) charset += 26;
    if (hasNumber) charset += 10;
    if (hasSymbol) charset += 32;

    let entropy = len > 0 && charset > 0 ? Math.round(len * Math.log2(charset)) : 0;
    if (hasCommonPattern) entropy = Math.max(8, Math.round(entropy * 0.45));

    // Assume 10 billion guesses/sec offline GPU attack
    const guessesPerSec = 1e10;
    const crackSeconds = entropy > 0 ? Math.pow(2, Math.min(entropy, 90)) / guessesPerSec : 0;

    // Update UI rules
    const rules = {
      length: len >= 12,
      upper: hasUpper,
      lower: hasLower,
      number: hasNumber,
      symbol: hasSymbol,
      pattern: len > 0 && !hasCommonPattern
    };

    Object.entries(rules).forEach(([rule, passed]) => {
      const item = pwChecklist?.querySelector(`[data-rule="${rule}"]`);
      item?.classList.toggle('passed', passed);
    });

    if (pwLenVal) pwLenVal.textContent = String(len);
    if (pwEntropyVal) pwEntropyVal.textContent = `${entropy} bits`;
    if (pwCharsetVal) pwCharsetVal.textContent = String(charset);

    if (len === 0) {
      if (pwStrengthFill) {
        pwStrengthFill.style.width = '0%';
        pwStrengthFill.style.backgroundColor = 'transparent';
      }
      if (pwStrengthLabel) {
        pwStrengthLabel.textContent = 'Enter a password';
        pwStrengthLabel.style.color = 'var(--text-secondary)';
      }
      if (pwCrackTime) pwCrackTime.textContent = 'Est. crack time: —';
      return;
    }

    let pct = Math.min(100, Math.round((entropy / 85) * 100));
    let label = 'Weak';
    let color = 'var(--accent-danger)';

    if (entropy >= 75 && rules.length && !hasCommonPattern) {
      label = 'Cyber-Fortress (Very Strong)';
      color = 'var(--accent-green)';
    } else if (entropy >= 55 && !hasCommonPattern) {
      label = 'Strong';
      color = 'var(--accent-blue)';
    } else if (entropy >= 36) {
      label = 'Fair — Add length & symbols';
      color = 'var(--accent-warn)';
    }

    if (pwStrengthFill) {
      pwStrengthFill.style.width = `${Math.max(12, pct)}%`;
      pwStrengthFill.style.backgroundColor = color;
    }
    if (pwStrengthLabel) {
      pwStrengthLabel.textContent = label;
      pwStrengthLabel.style.color = color;
    }
    if (pwCrackTime) {
      pwCrackTime.textContent = `Est. crack time: ${formatCrackTime(crackSeconds)}`;
    }
  }

  pwInput?.addEventListener('input', (e) => {
    evaluatePasswordLocally(e.target.value);
  });

  pwToggleVis?.addEventListener('click', () => {
    if (!pwInput) return;
    const isPassword = pwInput.type === 'password';
    pwInput.type = isPassword ? 'text' : 'password';
    pwToggleVis.textContent = isPassword ? 'HIDE' : 'SHOW';
    pwToggleVis.setAttribute('aria-pressed', String(isPassword));
  });

  // =========================================================================
  // 12. PHISHING AWARENESS: "SPOT THE PHISH" INTERACTIVE GAME
  // =========================================================================
  const PHISH_SCENARIOS = {
    bank: {
      channel: 'EMAIL // INBOX SIMULATION',
      fromLabel: 'From:',
      fromHotspot: {
        id: 'bank-0',
        text: 'security-alert@lankabank-verify.xyz',
        isFlag: true,
        explanation: 'Lookalike domain! Official Sri Lankan banks use their verified .lk or .com domain — never random ".xyz" domains.'
      },
      subject: 'URGENT: Account Suspension Notice #LK902',
      segments: [
        { type: 'text', text: 'Dear Valued Customer, ' },
        {
          type: 'hotspot',
          id: 'bank-1',
          text: 'Your online banking will be permanently suspended within 2 hours',
          isFlag: true,
          explanation: 'Artificial urgency ("2 hours") is used to panic you into acting without verifying.'
        },
        { type: 'text', text: ' due to unverified KYC details. ' },
        {
          type: 'hotspot',
          id: 'bank-safe-1',
          text: 'Please keep your passbook handy',
          isFlag: false,
          explanation: 'Good eye, though mentioning a passbook alone is harmless filler — look closer at the sender, links, and OTP request.'
        },
        { type: 'text', text: ' and click here immediately: ' },
        {
          type: 'hotspot',
          id: 'bank-2',
          text: 'http://lankabank-otp-login.top/kyc',
          isFlag: true,
          explanation: 'Unencrypted HTTP link on a ".top" domain designed to steal your login and OTP.'
        },
        { type: 'text', text: '. You must also ' },
        {
          type: 'hotspot',
          id: 'bank-3',
          text: 'enter your 6-digit SMS OTP and ATM PIN',
          isFlag: true,
          explanation: 'Banks NEVER ask you to enter an ATM PIN or SMS OTP on an emailed link to "unblock" an account.'
        },
        { type: 'text', text: ' to restore access.' }
      ]
    },
    courier: {
      channel: 'SMS // MOBILE MESSAGE SIMULATION',
      fromLabel: 'Sender:',
      fromHotspot: {
        id: 'courier-0',
        text: '+94 77 000 8491 (Unknown Personal Number)',
        isFlag: true,
        explanation: 'Legitimate national or express couriers send alerts from registered sender IDs, not random mobile numbers.'
      },
      subject: 'SL Express Delivery Notice',
      segments: [
        { type: 'text', text: '[SL-POST ALERT] Your parcel #CP8821 could not be delivered due to an ' },
        {
          type: 'hotspot',
          id: 'courier-1',
          text: 'incomplete address and unpaid Rs. 350 customs fee',
          isFlag: true,
          explanation: 'Small-fee bait (Rs. 350) tricks victims into entering full debit/credit card details on a fake payment page.'
        },
        { type: 'text', text: '. Update address within 12 hours at ' },
        {
          type: 'hotspot',
          id: 'courier-2',
          text: 'https://bit.ly/slpost-re-deliver',
          isFlag: true,
          explanation: 'Shortened bit.ly links hide the real scam destination URL.'
        },
        { type: 'text', text: ' or parcel will be returned.' }
      ]
    },
    job: {
      channel: 'WHATSAPP // DIRECT MESSAGE SIMULATION',
      fromLabel: 'Contact:',
      fromHotspot: {
        id: 'job-0',
        text: 'Global HR Desk (Joined WhatsApp yesterday)',
        isFlag: true,
        explanation: 'Legitimate international employers do not recruit blindly via unverified WhatsApp accounts.'
      },
      subject: 'Dubai / Europe Work Visa Sponsorship',
      segments: [
        { type: 'text', text: 'Congratulations! You are selected for a ' },
        {
          type: 'hotspot',
          id: 'job-1',
          text: 'Rs. 650,000/month hotel job in Europe with NO interview or IELTS',
          isFlag: true,
          explanation: 'Unrealistic salary with zero interview or qualification checks is a classic job scam hook.'
        },
        { type: 'text', text: '. Send your passport copy and ' },
        {
          type: 'hotspot',
          id: 'job-2',
          text: 'transfer Rs. 45,000 today for urgent visa stamping fee',
          isFlag: true,
          explanation: 'Asking for upfront money via bank transfer before verified SLBFE checks is a major red flag.'
        },
        { type: 'text', text: ' before slots close tonight.' }
      ]
    }
  };

  let activePhishScenario = 'bank';
  const phishPane = document.getElementById('phish-message-pane');
  const phishFeedbackBox = document.getElementById('phish-feedback-box');
  const phishFoundList = document.getElementById('phish-found-list');
  const phishFoundCount = document.getElementById('phish-found-count');
  const phishTotalCount = document.getElementById('phish-total-count');

  function getScenarioFlagIds(key) {
    const sc = PHISH_SCENARIOS[key];
    const ids = [];
    if (sc.fromHotspot?.isFlag) ids.push(sc.fromHotspot.id);
    sc.segments.forEach((seg) => {
      if (seg.type === 'hotspot' && seg.isFlag) ids.push(seg.id);
    });
    return ids;
  }

  function renderPhishScenario(key) {
    activePhishScenario = key;
    const sc = PHISH_SCENARIOS[key];
    if (!phishPane || !sc) return;

    const flagIds = getScenarioFlagIds(key);
    const foundInScenario = flagIds.filter((id) => appProgress.phishFound.includes(id));

    if (phishFoundCount) phishFoundCount.textContent = String(foundInScenario.length);
    if (phishTotalCount) phishTotalCount.textContent = String(flagIds.length);

    const headerDiv = document.createElement('div');
    headerDiv.className = 'msg-envelope-header';

    const channelSpan = document.createElement('span');
    channelSpan.className = 'mono accent-text';
    channelSpan.textContent = sc.channel;
    headerDiv.appendChild(channelSpan);

    const fromRow = document.createElement('div');
    fromRow.innerHTML = `<strong>${sc.fromLabel}</strong> `;
    const fromBtn = createHotspotButton(sc.fromHotspot);
    fromRow.appendChild(fromBtn);
    headerDiv.appendChild(fromRow);

    const subjRow = document.createElement('div');
    subjRow.innerHTML = `<strong>Subject:</strong> ${sc.subject}`;
    headerDiv.appendChild(subjRow);

    const bodyDiv = document.createElement('div');
    bodyDiv.className = 'msg-body';
    sc.segments.forEach((seg) => {
      if (seg.type === 'text') {
        bodyDiv.appendChild(document.createTextNode(seg.text));
      } else {
        bodyDiv.appendChild(createHotspotButton(seg));
      }
    });

    phishPane.innerHTML = '';
    phishPane.appendChild(headerDiv);
    phishPane.appendChild(bodyDiv);

    renderFoundFlagsList(key);
  }

  function createHotspotButton(spot) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `phish-hotspot${spot.isFlag ? '' : ' safe-spot'}`;
    btn.textContent = spot.text;
    if (appProgress.phishFound.includes(spot.id)) {
      btn.classList.add('found');
    }

    btn.addEventListener('click', () => {
      btn.classList.add('found');
      if (phishFeedbackBox) {
        phishFeedbackBox.className = `feedback-box ${spot.isFlag ? 'flag-hit' : 'safe-hit'}`;
        phishFeedbackBox.innerHTML = `<strong>${spot.isFlag ? '🚨 Red Flag Spotted!' : 'ℹ️ Safe / Neutral Element'}</strong><p>${spot.explanation}</p>`;
      }

      if (spot.isFlag && !appProgress.phishFound.includes(spot.id)) {
        appProgress.phishFound.push(spot.id);
        writeStorage(STORAGE_KEYS.PROGRESS, appProgress);
        renderPhishScenario(activePhishScenario);
        updatePortalUI();
      }
    });

    return btn;
  }

  function renderFoundFlagsList(key) {
    if (!phishFoundList) return;
    const sc = PHISH_SCENARIOS[key];
    const allSpots = [sc.fromHotspot, ...sc.segments.filter((s) => s.type === 'hotspot')];
    const foundFlags = allSpots.filter((s) => s.isFlag && appProgress.phishFound.includes(s.id));

    phishFoundList.innerHTML = '';
    foundFlags.forEach((spot) => {
      const div = document.createElement('div');
      div.className = 'found-flag-pill';
      div.textContent = `✔ ${spot.text}`;
      phishFoundList.appendChild(div);
    });
  }

  document.querySelectorAll('.phish-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.phish-tab').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      const scenario = tab.getAttribute('data-scenario') || 'bank';
      if (phishFeedbackBox) {
        phishFeedbackBox.className = 'feedback-box';
        phishFeedbackBox.innerHTML = '<p class="feedback-placeholder">Select suspicious parts of this message to inspect them.</p>';
      }
      renderPhishScenario(scenario);
    });
  });

  document.getElementById('phish-reset-btn')?.addEventListener('click', () => {
    const flagIds = getScenarioFlagIds(activePhishScenario);
    appProgress.phishFound = appProgress.phishFound.filter((id) => !flagIds.includes(id));
    writeStorage(STORAGE_KEYS.PROGRESS, appProgress);
    renderPhishScenario(activePhishScenario);
    updatePortalUI();
    showToast('Scenario flags reset.');
  });

  // =========================================================================
  // 13. SCAM AWARENESS FLIP CARDS (CLICK + KEYBOARD)
  // =========================================================================
  document.querySelectorAll('.flip-card').forEach((card) => {
    function toggleFlip() {
      const flipped = card.classList.toggle('flipped');
      card.setAttribute('aria-pressed', String(flipped));
    }
    card.addEventListener('click', toggleFlip);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleFlip();
      }
    });
  });

  // =========================================================================
  // 14. CYBERSECURITY ACADEMY & QUIZ ENGINE WITH CONFETTI
  // =========================================================================
  const ACADEMY_COURSES = [
    {
      id: 'beginner',
      level: 'BEGINNER',
      title: 'Digital Hygiene Essentials',
      desc: 'Build strong passphrases, spot suspicious links, and lock down everyday mobile & social accounts.',
      lessons: [
        'Anatomy of a secure HTTPS URL vs. lookalike domain',
        'Creating uncrackable Singlish & multi-word passphrases',
        'Enabling Two-Factor Authentication (2FA) on WhatsApp & Gmail',
        'Safe public Wi-Fi habits for campus and cafés'
      ],
      quiz: [
        {
          q: 'Which of these is the safest way to secure your WhatsApp account against hijacking?',
          options: [
            'Share the 6-digit SMS code only with close friends',
            'Enable Two-Step Verification PIN inside WhatsApp Settings',
            'Use your birthday as your screen lock'
          ],
          correct: 1
        },
        {
          q: 'You receive an SMS from a random +94 mobile number saying you won Rs. 500,000 if you pay a Rs. 500 fee. What is it?',
          options: [
            'A standard prize-tax procedure',
            'A classic advance-fee lottery scam',
            'A government cashback alert'
          ],
          correct: 1
        },
        {
          q: 'Which password is strongest against automated cracking?',
          options: [
            'Colombo123',
            'Password@2026',
            'Kottu!River#Mango94'
          ],
          correct: 2
        }
      ]
    },
    {
      id: 'intermediate',
      level: 'INTERMEDIATE',
      title: 'Phishing, OTP & Social Defense',
      desc: 'Defend against bank caller impersonation, fake courier SMS links, and cloned social media profiles.',
      lessons: [
        'Recognizing urgent psychological triggers in bank SMS scams',
        'Inspecting shortened links and mismatched sender headers',
        'Verifying online sellers before sending bank deposits',
        'How to react within 5 minutes of an accidental click'
      ],
      quiz: [
        {
          q: 'Someone calls claiming to be from your bank’s fraud team and asks for your SMS OTP to stop a fake transaction. You should:',
          options: [
            'Read the OTP quickly so they can block the hacker',
            'Hang up immediately and call the official number on the back of your bank card',
            'Send them a screenshot of your balance'
          ],
          correct: 1
        },
        {
          q: 'Why do scammers use bit.ly or tinyurl links in fake courier SMS messages?',
          options: [
            'To make the message load faster on 4G',
            'To disguise the real malicious domain name',
            'Because Sri Lanka Post requires shortened URLs'
          ],
          correct: 1
        },
        {
          q: 'A cloned Facebook profile of your friend asks for an urgent Rs. 10,000 transfer to a stranger’s account. Best action?',
          options: [
            'Call your friend directly on their real phone number to verify',
            'Transfer half now and half later',
            'Reply with your own bank PIN'
          ],
          correct: 0
        }
      ]
    },
    {
      id: 'advanced',
      level: 'ADVANCED',
      title: 'SME & Campus Cyber Resilience',
      desc: 'Protect small business pages, student devices, cloud drives, and financial workflows from targeted attacks.',
      lessons: [
        'Securing Facebook Business Manager & admin roles for SMEs',
        'Ransomware prevention & 3-2-1 offline backup strategy',
        'Detecting fake invoice & BEC (Business Email Compromise) scams',
        'Incident response checklist & reporting to Sri Lanka CERT|CC'
      ],
      quiz: [
        {
          q: 'What does the 3-2-1 backup rule protect a small Sri Lankan business against?',
          options: [
            'Only slow internet speeds',
            'Ransomware encryption and accidental data loss',
            'Social media algorithm changes'
          ],
          correct: 1
        },
        {
          q: 'An email claims to be from a supplier with an "updated bank account" for a large invoice. What should an SME do?',
          options: [
            'Pay immediately to avoid late fees',
            'Verify the bank change via a known phone number before transferring',
            'Forward the email to everyone in the group chat'
          ],
          correct: 1
        },
        {
          q: 'Which national body coordinates cyber incident response and public advisories in Sri Lanka?',
          options: [
            'Sri Lanka CERT|CC (cert.gov.lk)',
            'Department of Meteorology',
            'Road Development Authority'
          ],
          correct: 0
        }
      ]
    }
  ];

  const academyGrid = document.getElementById('academy-grid');

  function renderAcademy() {
    if (!academyGrid) return;
    academyGrid.innerHTML = '';

    ACADEMY_COURSES.forEach((course) => {
      const completedCount = course.lessons.filter((_, i) => appProgress.lessons[`${course.id}-${i}`]).length;
      const pct = Math.round((completedCount / course.lessons.length) * 100);
      const quizResult = appProgress.quizzes[course.id];

      const card = document.createElement('article');
      card.className = 'glass-card course-card reveal-up';

      card.innerHTML = `
        <span class="course-level-badge mono">${course.level}</span>
        <h3>${course.title}</h3>
        <p class="muted-text small">${course.desc}</p>
        <div class="course-progress-wrap">
          <div class="course-progress-head mono">
            <span>Lessons</span>
            <span>${completedCount}/${course.lessons.length} (${pct}%)</span>
          </div>
          <div class="mini-progress">
            <div class="mini-progress-fill" style="width: ${pct}%"></div>
          </div>
        </div>
        <ul class="lesson-list"></ul>
        <div class="course-card-footer">
          <span class="quiz-status-pill mono ${quizResult?.passed ? 'passed' : ''}">
            ${quizResult ? `Best: ${quizResult.pct}% ${quizResult.passed ? '✔ PASSED' : ''}` : 'Quiz not taken'}
          </span>
          <button type="button" class="btn btn-sm btn-primary" data-take-quiz="${course.id}">
            ${quizResult ? 'Retake Quiz' : 'Take Quiz'}
          </button>
        </div>
      `;

      const listEl = card.querySelector('.lesson-list');
      course.lessons.forEach((lessonTitle, idx) => {
        const key = `${course.id}-${idx}`;
        const li = document.createElement('li');
        li.className = 'lesson-item';
        const checked = Boolean(appProgress.lessons[key]);
        li.innerHTML = `
          <label>
            <input type="checkbox" ${checked ? 'checked' : ''} data-lesson-key="${key}" />
            <span>${lessonTitle}</span>
          </label>
        `;
        li.querySelector('input')?.addEventListener('change', (e) => {
          appProgress.lessons[key] = e.target.checked;
          writeStorage(STORAGE_KEYS.PROGRESS, appProgress);
          renderAcademy();
          updatePortalUI();
        });
        listEl?.appendChild(li);
      });

      card.querySelector('[data-take-quiz]')?.addEventListener('click', () => openQuizModal(course));
      academyGrid.appendChild(card);
    });
  }

  // Quiz Modal Logic
  const quizModal = document.getElementById('quiz-modal');
  const quizLevelTag = document.getElementById('quiz-level-tag');
  const quizModalTitle = document.getElementById('quiz-modal-title');
  const quizBody = document.getElementById('quiz-body');

  function openQuizModal(course) {
    if (!quizModal || !quizBody) return;
    if (quizLevelTag) quizLevelTag.textContent = `${course.level} ASSESSMENT`;
    if (quizModalTitle) quizModalTitle.textContent = course.title;

    const answers = new Array(course.quiz.length).fill(null);

    function renderQuestions() {
      quizBody.innerHTML = '';
      course.quiz.forEach((item, qIdx) => {
        const block = document.createElement('div');
        block.className = 'quiz-question-block';
        block.innerHTML = `<p><strong>Q${qIdx + 1}.</strong> ${item.q}</p>`;

        const optsWrap = document.createElement('div');
        optsWrap.className = 'quiz-options';

        item.options.forEach((optText, oIdx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `quiz-option-btn${answers[qIdx] === oIdx ? ' selected' : ''}`;
          btn.textContent = optText;
          btn.addEventListener('click', () => {
            answers[qIdx] = oIdx;
            optsWrap.querySelectorAll('.quiz-option-btn').forEach((b) => b.classList.remove('selected'));
            btn.classList.add('selected');
          });
          optsWrap.appendChild(btn);
        });

        block.appendChild(optsWrap);
        quizBody.appendChild(block);
      });

      const submitBtn = document.createElement('button');
      submitBtn.type = 'button';
      submitBtn.className = 'btn btn-primary btn-neon btn-full';
      submitBtn.style.marginTop = '20px';
      submitBtn.textContent = 'Submit Assessment';
      submitBtn.addEventListener('click', () => {
        if (answers.some((a) => a === null)) {
          showToast('Please answer all questions before submitting.');
          return;
        }
        let score = 0;
        course.quiz.forEach((item, i) => {
          if (answers[i] === item.correct) score += 1;
        });
        const total = course.quiz.length;
        const pct = Math.round((score / total) * 100);
        const passed = pct >= 67;

        const prev = appProgress.quizzes[course.id];
        if (!prev || pct >= prev.pct) {
          appProgress.quizzes[course.id] = {
            title: course.title,
            score,
            total,
            pct,
            passed,
            date: new Date().toLocaleDateString()
          };
          writeStorage(STORAGE_KEYS.PROGRESS, appProgress);
        }

        showQuizResult(course, score, total, pct, passed);
        renderAcademy();
        updatePortalUI();
      });

      quizBody.appendChild(submitBtn);
    }

    renderQuestions();
    openModal('quiz-modal');
  }

  function showQuizResult(course, score, total, pct, passed) {
    if (!quizBody) return;
    quizBody.innerHTML = `
      <div class="quiz-result-panel">
        <span class="mono" style="color: ${passed ? 'var(--accent-green)' : 'var(--accent-warn)'}">
          ${passed ? '🎉 ASSESSMENT PASSED!' : '⚠️ ALMOST THERE — REVIEW & RETRY'}
        </span>
        <div class="quiz-score-big mono" id="animated-quiz-score">0%</div>
        <p class="muted-text">You scored <strong>${score}</strong> out of <strong>${total}</strong> in ${course.title}.</p>
        <div style="display:flex; gap:12px; justify-content:center; margin-top:20px; flex-wrap:wrap;">
          ${passed ? '<button type="button" class="btn btn-primary btn-neon" id="quiz-open-cert">View Certificate</button>' : ''}
          <button type="button" class="btn btn-outline" data-close-modal="quiz-modal">Close</button>
        </div>
      </div>
    `;

    // Animate score number
    const scoreEl = document.getElementById('animated-quiz-score');
    if (scoreEl) {
      if (prefersReducedMotion) {
        scoreEl.textContent = `${pct}%`;
      } else {
        let cur = 0;
        const stepTimer = setInterval(() => {
          cur += 4;
          if (cur >= pct) {
            cur = pct;
            clearInterval(stepTimer);
          }
          scoreEl.textContent = `${cur}%`;
        }, 20);
      }
    }

    if (passed) {
      launchConfetti();
      document.getElementById('quiz-open-cert')?.addEventListener('click', () => {
        closeModal('quiz-modal');
        openCertificateModal();
      });
    }

    quizBody.querySelector('[data-close-modal="quiz-modal"]')?.addEventListener('click', () => closeModal('quiz-modal'));
  }

  // Lightweight Self-Contained Canvas Confetti
  function launchConfetti() {
    if (prefersReducedMotion) return;
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#00ff9d', '#00d4ff', '#ffd166', '#ffffff'];
    const pieces = Array.from({ length: 95 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      vy: 3 + Math.random() * 4.5,
      vx: (Math.random() - 0.5) * 3.5,
      rot: Math.random() * Math.PI,
      vRot: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    let frames = 0;
    function frame() {
      frames += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (frames < 150) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(frame);
  }

  // =========================================================================
  // 15. SECURITY DASHBOARD (CHART.JS + KPI COUNTERS)
  // =========================================================================
  let chartInstances = [];

  function getChartColors() {
    const isLight = currentTheme === 'light';
    return {
      text: isLight ? '#374a67' : '#9fb2cc',
      grid: isLight ? 'rgba(15, 35, 70, 0.08)' : 'rgba(255, 255, 255, 0.07)',
      green: isLight ? '#009e60' : '#00ff9d',
      blue: isLight ? '#0077cc' : '#00d4ff',
      warn: isLight ? '#d98c00' : '#ffd166',
      danger: isLight ? '#d92648' : '#ff4d6d'
    };
  }

  function initDashboardCharts() {
    if (typeof Chart === 'undefined') return;
    const c = getChartColors();

    const scansCtx = document.getElementById('scansChart');
    const threatsCtx = document.getElementById('threatsChart');
    const scamsCtx = document.getElementById('scamsChart');

    if (scansCtx) {
      chartInstances.push(
        new Chart(scansCtx, {
          type: 'line',
          data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [
              {
                label: 'URLs Scanned',
                data: [1240, 1480, 1390, 1720, 1950, 1610, 2140],
                borderColor: c.blue,
                backgroundColor: 'rgba(0, 212, 255, 0.14)',
                fill: true,
                tension: 0.35
              },
              {
                label: 'Threats Flagged',
                data: [155, 192, 178, 240, 295, 210, 310],
                borderColor: c.danger,
                backgroundColor: 'rgba(255, 77, 109, 0.12)',
                fill: true,
                tension: 0.35
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: c.text } } },
            scales: {
              x: { ticks: { color: c.text }, grid: { color: c.grid } },
              y: { ticks: { color: c.text }, grid: { color: c.grid } }
            }
          }
        })
      );
    }

    if (threatsCtx) {
      chartInstances.push(
        new Chart(threatsCtx, {
          type: 'doughnut',
          data: {
            labels: ['Phishing Links', 'OTP Social Engineering', 'Malware / APK', 'Fake Storefronts'],
            datasets: [
              {
                data: [44, 27, 13, 16],
                backgroundColor: [c.danger, c.warn, c.blue, c.green],
                borderWidth: 0
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '66%',
            plugins: {
              legend: { position: 'bottom', labels: { color: c.text, padding: 14 } }
            }
          }
        })
      );
    }

    if (scamsCtx) {
      chartInstances.push(
        new Chart(scamsCtx, {
          type: 'bar',
          data: {
            labels: [
              'Bank OTP / Caller Scams',
              'Fake Overseas Job Offers',
              'Fake Online Shops',
              'Courier / Parcel SMS',
              'Prize & Lottery SMS',
              'Crypto / Investment Schemes'
            ],
            datasets: [
              {
                label: 'Sample Reported Incidents',
                data: [520, 415, 360, 295, 210, 140],
                backgroundColor: [c.danger, c.warn, c.blue, c.green, '#8b5cf6', '#ec4899'],
                borderRadius: 6
              }
            ]
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { ticks: { color: c.text }, grid: { color: c.grid } },
              y: { ticks: { color: c.text }, grid: { display: false } }
            }
          }
        })
      );
    }
  }

  function updateChartsTheme() {
    if (!chartInstances.length) return;
    const c = getChartColors();
    chartInstances.forEach((chart) => {
      if (chart.options.plugins?.legend?.labels) {
        chart.options.plugins.legend.labels.color = c.text;
      }
      if (chart.options.scales?.x) {
        chart.options.scales.x.ticks.color = c.text;
        if (chart.options.scales.x.grid) chart.options.scales.x.grid.color = c.grid;
      }
      if (chart.options.scales?.y) {
        chart.options.scales.y.ticks.color = c.text;
        if (chart.options.scales.y.grid && chart.options.scales.y.grid.display !== false) {
          chart.options.scales.y.grid.color = c.grid;
        }
      }
      chart.update();
    });
  }

  function bumpKpiCounter(id, delta) {
    const el = document.getElementById(id);
    if (!el) return;
    const cur = Number((el.textContent || '0').replace(/,/g, '')) || Number(el.dataset.target || 0);
    const next = cur + delta;
    el.dataset.target = String(next);
    el.textContent = next.toLocaleString();
  }

  // =========================================================================
  // 16. USER ACCOUNT PORTAL & CERTIFICATE GENERATOR (LOCALSTORAGE)
  // =========================================================================
  let authMode = 'login';
  const authForm = document.getElementById('auth-form');
  const authNameGroup = document.getElementById('auth-name-group');
  const authModalTitle = document.getElementById('auth-modal-title');
  const authSubmitBtn = document.getElementById('auth-submit-btn');
  const authError = document.getElementById('auth-error');
  const authLoggedInPanel = document.getElementById('auth-logged-in-panel');
  const authCurrentUser = document.getElementById('auth-current-user');

  function getSessionUser() {
    return readStorage(STORAGE_KEYS.SESSION, null);
  }

  function setAuthMode(mode) {
    authMode = mode;
    document.querySelectorAll('.auth-tab').forEach((t) => {
      t.classList.toggle('active', t.getAttribute('data-auth-mode') === mode);
    });
    authNameGroup?.classList.toggle('hidden', mode !== 'register');
    if (authModalTitle) {
      authModalTitle.textContent = mode === 'login' ? 'Sign In to CyberShield LK' : 'Create Learner Account';
    }
    if (authSubmitBtn) {
      authSubmitBtn.textContent = mode === 'login' ? 'Sign In' : 'Create Account';
    }
    authError?.classList.add('hidden');
  }

  document.querySelectorAll('.auth-tab').forEach((tab) => {
    tab.addEventListener('click', () => setAuthMode(tab.getAttribute('data-auth-mode') || 'login'));
  });

  function openAuthModal() {
    const user = getSessionUser();
    if (user) {
      authForm?.classList.add('hidden');
      authLoggedInPanel?.classList.remove('hidden');
      if (authCurrentUser) authCurrentUser.textContent = `${user.name} (${user.email})`;
    } else {
      authForm?.classList.remove('hidden');
      authLoggedInPanel?.classList.add('hidden');
    }
    openModal('auth-modal');
  }

  document.getElementById('account-nav-btn')?.addEventListener('click', openAuthModal);
  document.getElementById('portal-auth-btn')?.addEventListener('click', openAuthModal);

  authForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email')?.value.trim().toLowerCase();
    const password = document.getElementById('auth-password')?.value || '';
    const name = document.getElementById('auth-name')?.value.trim() || email?.split('@')[0] || 'Learner';
    const users = readStorage(STORAGE_KEYS.USERS, {});

    if (!email || password.length < 4) {
      if (authError) {
        authError.textContent = 'Enter a valid email and a password of at least 4 characters.';
        authError.classList.remove('hidden');
      }
      return;
    }

    if (authMode === 'register') {
      if (users[email]) {
        if (authError) {
          authError.textContent = 'An account with this email already exists locally. Try Sign In.';
          authError.classList.remove('hidden');
        }
        return;
      }
      users[email] = { name, email, passHint: btoa(password) };
      writeStorage(STORAGE_KEYS.USERS, users);
      writeStorage(STORAGE_KEYS.SESSION, { name, email });
      showToast(`Welcome aboard, ${name}!`);
    } else {
      const existing = users[email];
      if (existing && existing.passHint !== btoa(password)) {
        if (authError) {
          authError.textContent = 'Incorrect password for this local profile.';
          authError.classList.remove('hidden');
        }
        return;
      }
      // Allow quick demo sign-in even if not previously registered
      const profile = existing ? { name: existing.name, email } : { name, email };
      writeStorage(STORAGE_KEYS.SESSION, profile);
      showToast(`Signed in as ${profile.name}`);
    }

    closeModal('auth-modal');
    updateAccountUI();
    updatePortalUI();
  });

  document.getElementById('auth-logout-btn')?.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    closeModal('auth-modal');
    updateAccountUI();
    updatePortalUI();
    showToast('Signed out.');
  });

  function updateAccountUI() {
    const user = getSessionUser();
    const dot = document.getElementById('account-status-dot');
    const navLabel = document.getElementById('account-nav-label');
    if (user) {
      dot?.classList.add('online');
      if (navLabel) navLabel.textContent = user.name.split(' ')[0];
    } else {
      dot?.classList.remove('online');
      if (navLabel) navLabel.textContent = translations[currentLang].nav_account;
    }
  }

  function updatePortalUI() {
    const user = getSessionUser();
    const avatar = document.getElementById('portal-avatar');
    const userName = document.getElementById('portal-user-name');
    const userMeta = document.getElementById('portal-user-meta');
    const authBtn = document.getElementById('portal-auth-btn');

    if (user) {
      const initials = user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      if (avatar) avatar.textContent = initials || 'CS';
      if (userName) userName.textContent = user.name;
      if (userMeta) userMeta.textContent = `${user.email} • Saved in browser localStorage`;
      if (authBtn) authBtn.textContent = 'Account Settings';
    } else {
      if (avatar) avatar.textContent = 'GU';
      if (userName) userName.textContent = 'Guest Learner';
      if (userMeta) userMeta.textContent = 'Sign in to save your name on certificates';
      if (authBtn) authBtn.textContent = 'Sign In / Register';
    }

    const totalLessons = ACADEMY_COURSES.reduce((sum, c) => sum + c.lessons.length, 0);
    const doneLessons = Object.values(appProgress.lessons).filter(Boolean).length;
    const pct = totalLessons ? Math.round((doneLessons / totalLessons) * 100) : 0;

    const overallPctEl = document.getElementById('portal-overall-pct');
    const overallBarEl = document.getElementById('portal-overall-bar');
    const quizzesPassedEl = document.getElementById('portal-quizzes-passed');
    const phishScoreEl = document.getElementById('portal-phish-score');
    const reportsCountEl = document.getElementById('portal-reports-count');
    const savedQuizList = document.getElementById('saved-quiz-list');

    if (overallPctEl) overallPctEl.textContent = `${pct}%`;
    if (overallBarEl) overallBarEl.style.width = `${pct}%`;

    const quizEntries = Object.values(appProgress.quizzes);
    const passedCount = quizEntries.filter((q) => q.passed).length;
    if (quizzesPassedEl) quizzesPassedEl.textContent = `${passedCount} / ${ACADEMY_COURSES.length}`;
    if (phishScoreEl) phishScoreEl.textContent = String(appProgress.phishFound.length);
    if (reportsCountEl) reportsCountEl.textContent = String(appProgress.reportsCount);

    if (savedQuizList) {
      if (quizEntries.length === 0) {
        savedQuizList.innerHTML = '<p class="muted-text">No quiz attempts saved yet. Complete any Academy quiz to record your score.</p>';
      } else {
        savedQuizList.innerHTML = '';
        quizEntries.forEach((entry) => {
          const row = document.createElement('div');
          row.className = 'saved-quiz-row';
          row.innerHTML = `
            <div>
              <strong>${entry.title}</strong>
              <div class="mono muted-text" style="font-size:0.78rem">${entry.date}</div>
            </div>
            <span class="mono" style="color:${entry.passed ? 'var(--accent-green)' : 'var(--accent-warn)'}">
              ${entry.score}/${entry.total} (${entry.pct}%) ${entry.passed ? 'PASSED' : 'RETRY'}
            </span>
          `;
          savedQuizList.appendChild(row);
        });
      }
    }
  }

  // Certificate Canvas Renderer
  const certCanvas = document.getElementById('cert-canvas');
  const certNameInput = document.getElementById('cert-name-input');
  const certEligibilityNote = document.getElementById('cert-eligibility-note');

  function drawCertificate() {
    if (!certCanvas) return;
    const ctx = certCanvas.getContext('2d');
    if (!ctx) return;

    const W = certCanvas.width;
    const H = certCanvas.height;
    const recipient = certNameInput?.value.trim() || getSessionUser()?.name || 'Sri Lankan Cyber Defender';
    const passedCount = Object.values(appProgress.quizzes).filter((q) => q.passed).length;

    // Background
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#050a14');
    bgGrad.addColorStop(1, '#0c1a36');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle Grid Lines
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Outer Neon Border
    const borderGrad = ctx.createLinearGradient(0, 0, W, 0);
    borderGrad.addColorStop(0, '#00ff9d');
    borderGrad.addColorStop(1, '#00d4ff');
    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    // Header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#00ff9d';
    ctx.font = 'bold 18px JetBrains Mono, monospace';
    ctx.fillText('CYBERSHIELD LK // DIGITAL SAFETY INITIATIVE', W / 2, 95);

    ctx.fillStyle = '#eaf2ff';
    ctx.font = 'bold 40px Space Grotesk, sans-serif';
    ctx.fillText('Certificate of Cyber Awareness', W / 2, 155);

    ctx.fillStyle = '#9fb2cc';
    ctx.font = '18px Inter, sans-serif';
    ctx.fillText('THIS CERTIFIES THAT', W / 2, 215);

    // Recipient Name
    ctx.fillStyle = '#00d4ff';
    ctx.font = 'bold 42px Space Grotesk, sans-serif';
    ctx.fillText(recipient, W / 2, 275);

    ctx.strokeStyle = 'rgba(0, 255, 157, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 220, 295);
    ctx.lineTo(W / 2 + 220, 295);
    ctx.stroke();

    ctx.fillStyle = '#d3e0f5';
    ctx.font = '18px Inter, sans-serif';
    ctx.fillText(
      'has demonstrated essential skills in phishing detection, password hygiene,',
      W / 2,
      345
    );
    ctx.fillText(
      'and online scam prevention for a safer digital Sri Lanka.',
      W / 2,
      375
    );

    // Footer Meta
    const dateStr = new Date().toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
    ctx.fillStyle = '#9fb2cc';
    ctx.font = '15px JetBrains Mono, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`DATE: ${dateStr}`, 80, 495);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#00ff9d';
    ctx.fillText(`MODULES PASSED: ${passedCount}/3`, W / 2, 495);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#9fb2cc';
    ctx.fillText('VERIFY: CYBERSHIELD-LK-LOCAL', W - 80, 495);

    if (certEligibilityNote) {
      certEligibilityNote.textContent =
        passedCount > 0
          ? `Verified: ${passedCount}/3 Academy quizzes passed.`
          : 'Preview mode — pass any Academy quiz to unlock full badge.';
    }
  }

  function openCertificateModal() {
    if (certNameInput && !certNameInput.value) {
      certNameInput.value = getSessionUser()?.name || '';
    }
    drawCertificate();
    openModal('cert-modal');
  }

  document.getElementById('open-cert-btn')?.addEventListener('click', openCertificateModal);
  document.getElementById('cert-refresh-btn')?.addEventListener('click', drawCertificate);
  certNameInput?.addEventListener('input', drawCertificate);

  document.getElementById('cert-download-btn')?.addEventListener('click', () => {
    if (!certCanvas) return;
    const link = document.createElement('a');
    link.download = 'CyberShield-LK-Certificate.png';
    link.href = certCanvas.toDataURL('image/png');
    link.click();
    showToast('Certificate downloaded!');
  });

  // =========================================================================
  // 17. REPORT A SCAM MODAL & FAQ ACCORDION
  // =========================================================================
  const reportForm = document.getElementById('report-form');
  const reportUrlField = document.getElementById('report-url');

  function openReportModal(prefillUrl = '') {
    if (reportUrlField) reportUrlField.value = prefillUrl;
    openModal('report-modal');
  }

  document.getElementById('footer-report-btn')?.addEventListener('click', () => openReportModal(''));

  reportForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    appProgress.reportsCount += 1;
    writeStorage(STORAGE_KEYS.PROGRESS, appProgress);
    bumpKpiCounter('kpi-reported', 1);
    updatePortalUI();
    reportForm.reset();
    closeModal('report-modal');
    showToast('Thank you! Scam report logged locally for community awareness.');
  });

  // FAQ Accordion
  document.querySelectorAll('.accordion-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panel = trigger.nextElementSibling;
      trigger.setAttribute('aria-expanded', String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  // =========================================================================
  // 18. MODAL & TOAST UTILITIES
  // =========================================================================
  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove('hidden');
    const focusTarget = modal.querySelector('input, button:not(.modal-close)');
    focusTarget?.focus();
  }

  function closeModal(id) {
    document.getElementById(id)?.classList.add('hidden');
  }

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-close-modal');
      if (targetId) closeModal(targetId);
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.add('hidden');
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach((m) => m.classList.add('hidden'));
    }
  });

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('hidden');
    }, 3200);
  }

  // =========================================================================
  // 19. BOOTSTRAP APPLICATION
  // =========================================================================
  applyLanguage(currentLang, false);
  runPreloader();
  initMatrixBackground();
  initHeroThreeJS();
  initCursorAndTilt();
  initScrollAndAnimations();
  renderPhishScenario('bank');
  renderAcademy();
  initDashboardCharts();
  updateAccountUI();
  updatePortalUI();
});
