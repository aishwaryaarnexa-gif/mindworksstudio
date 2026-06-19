/* ==========================================
   MINDWORKS STUDIO — JavaScript (Redesign)
   - Preloader
   - Sticky header
   - Mobile menu / hamburger
   - Hero image slider (auto + manual)
   - Hero floating particles (canvas)
   - Counter animations
   - Intersection Observer reveals
   - Portfolio filter
   - Contact form
   - Scroll-to-top
   - Active nav link tracking
========================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ── PRELOADER ── */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.classList.add('gone');
      document.body.style.overflow = '';
      runCounters();
    }, 1000);
  });
  document.body.style.overflow = 'hidden';

  /* ── HEADER SCROLL ── */
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
    updateActiveLink();
    toggleScrollTop();
  }, { passive: true });

  /* ── HAMBURGER / MOBILE MENU ── */
  const burger   = document.getElementById('burger');
  const mobMenu  = document.getElementById('mob-menu');
  let menuOpen   = false;

  burger.addEventListener('click', () => {
    menuOpen = !menuOpen;
    mobMenu.classList.toggle('open', menuOpen);
    const sp = burger.querySelectorAll('span');
    if (menuOpen) {
      sp[0].style.transform = 'translateY(7px) rotate(45deg)';
      sp[1].style.opacity   = '0';
      sp[2].style.transform = 'translateY(-7px) rotate(-45deg)';
    } else {
      sp.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  document.querySelectorAll('.mob-link, .mob-cta').forEach(el =>
    el.addEventListener('click', () => {
      menuOpen = false;
      mobMenu.classList.remove('open');
      burger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    })
  );

  /* ── HERO SLIDER ── */
  const slides  = document.querySelectorAll('.hero-img');
  const dots    = document.querySelectorAll('.sd');
  let current   = 0;
  let autoTimer;

  function goTo(idx) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), 4500);
  }
  startAuto();

  document.getElementById('slide-next').addEventListener('click', () => { goTo(current + 1); startAuto(); });
  document.getElementById('slide-prev').addEventListener('click', () => { goTo(current - 1); startAuto(); });
  dots.forEach(d => d.addEventListener('click', () => { goTo(+d.dataset.i); startAuto(); }));

  /* ── HERO PARTICLES (canvas) ── */
  (function createParticles() {
    const wrap = document.getElementById('hero-particles');
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
    wrap.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    const colors = ['#4ade80','#22d3ee','#a855f7','#ec4899','#f97316'];
    const pts = Array.from({ length: 55 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 2 + .5,
      vx: (Math.random() - .5) * .35,
      vy: (Math.random() - .5) * .35,
      c: colors[Math.floor(Math.random() * colors.length)],
      a: Math.random() * .4 + .1,
    }));

    let raf;
    function resize() { canvas.width = wrap.offsetWidth; canvas.height = wrap.offsetHeight; }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = p.a;
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    }
    draw();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else draw();
    });
  })();

  /* ── COUNTER ANIMATION ── */
  function animateNum(el, target, suffix = '', duration = 2000) {
    const start = performance.now();
    const step = now => {
      const prog = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - prog, 4);
      el.textContent = Math.floor(ease * target) + suffix;
      if (prog < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  let heroCounterDone = false;
  function runCounters() {
    if (heroCounterDone) return;
    heroCounterDone = true;
    document.querySelectorAll('.hs-num[data-target]').forEach(el => {
      animateNum(el, +el.dataset.target, '', 2000);
    });
  }

  /* Why-us stat counters — triggered when visible */
  const statDefs = [
    { sel: '.g-wsr .wsr-num', target: 150, suf: '' },
    { sel: '.b-wsr .wsr-num', target: 5,   suf: '' },
    { sel: '.p-wsr .wsr-num', target: 80,  suf: '' },
    { sel: '.o-wsr .wsr-num', target: 100, suf: '' },
  ];
  const statObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      statDefs.forEach(({ sel, target, suf }) => {
        const el = document.querySelector(sel);
        if (el) animateNum(el, target, suf, 1600);
      });
      statObs.disconnect();
    });
  }, { threshold: .5 });
  const whySection = document.getElementById('why');
  if (whySection) statObs.observe(whySection);

  /* ── INTERSECTION OBSERVER — REVEAL ── */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const delay = +(e.target.dataset.revealDelay || 0);
      setTimeout(() => e.target.classList.add('in'), delay);
      revealObs.unobserve(e.target);
    });
  }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
    revealObs.observe(el);
  });

  /* ── ACTIVE NAV LINK ── */
  const secIds = ['home','about','services','portfolio','why','process','contact'];

  function updateActiveLink() {
    let cur = '';
    secIds.forEach(id => {
      const s = document.getElementById(id);
      if (s && window.scrollY >= s.offsetTop - 130) cur = id;
    });
    document.querySelectorAll('.nl').forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + cur);
    });
  }

  /* ── SMOOTH SCROLL ── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      window.scrollTo({ top: target.offsetTop - 76, behavior: 'smooth' });
    });
  });

  /* ── PORTFOLIO FILTER ── */
  document.querySelectorAll('.pf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pf-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.cat;
      document.querySelectorAll('.pf-item').forEach(item => {
        const show = cat === 'all' || item.dataset.cat === cat;
        item.classList.toggle('hidden', !show);
        if (show) item.style.animation = 'fadeUp .4s ease both';
      });
    });
  });

  /* ── SCROLL TOP ── */
  const scrollTopBtn = document.getElementById('scroll-top');
  function toggleScrollTop() {
    scrollTopBtn.classList.toggle('show', window.scrollY > 400);
  }
  scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ── CONTACT FORM ── */
  const form    = document.getElementById('c-form');
  const btnText = document.getElementById('cf-btn-text');
  const submitB = document.getElementById('cf-submit');

  form.addEventListener('submit', e => {
    e.preventDefault();
    btnText.textContent = 'Sending...';
    submitB.disabled = true;
    submitB.style.opacity = '.7';

    setTimeout(() => {
      btnText.textContent = '✓ Message Sent!';
      submitB.style.background = 'linear-gradient(135deg,#4ade80,#22d3ee)';

      setTimeout(() => {
        btnText.textContent = 'Send Message';
        submitB.disabled = false;
        submitB.style.opacity = '';
        submitB.style.background = '';
        form.reset();
      }, 3000);
    }, 1500);
  });

  /* ── SUBTLE CURSOR GLOW ── */
  if (window.matchMedia('(hover: hover)').matches) {
    const glow = document.createElement('div');
    glow.style.cssText = `
      position:fixed;width:350px;height:350px;border-radius:50%;
      pointer-events:none;z-index:0;will-change:left,top;
      background:radial-gradient(circle,rgba(168,85,247,.05) 0%,transparent 70%);
      transform:translate(-50%,-50%);
      transition:left .12s ease,top .12s ease;
    `;
    document.body.appendChild(glow);
    document.addEventListener('mousemove', e => {
      glow.style.left = e.clientX + 'px';
      glow.style.top  = e.clientY + 'px';
    }, { passive: true });
  }

  /* ── HERO PARALLAX (subtle) ── */
  const heroLeft = document.getElementById('hero-left');
  window.addEventListener('scroll', () => {
    if (window.scrollY < window.innerHeight && heroLeft) {
      heroLeft.style.transform = `translateY(${window.scrollY * .12}px)`;
    }
  }, { passive: true });

  console.log('%c✦ Mindworks Studio — Where Creativity Meets Precision ✦',
    'color:#a855f7;font-size:14px;font-weight:bold;padding:6px 0;');
});
