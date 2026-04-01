/* ═══════════════════════════════════════════════════
   EASTER 2026 · script.js
   "Resurrection Morning" — Interactions & Animation
   ═══════════════════════════════════════════════════ */

'use strict';

/* ────────────────────────────────────────────────────
   1. SPRING PETAL / PARTICLE SYSTEM
   ──────────────────────────────────────────────────── */
(function initPetals() {
  const canvas = document.getElementById('petalCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H;
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  /* Petal shapes: tiny filled ellipses at random tilt */
  class Petal {
    constructor(fresh = false) {
      this.reset(fresh);
    }
    reset(fresh = false) {
      this.x    = Math.random() * W;
      this.y    = fresh ? Math.random() * H : -20;
      this.w    = Math.random() * 9 + 4;
      this.h    = this.w * (Math.random() * .4 + .4);
      this.rot  = Math.random() * Math.PI * 2;
      this.rotV = (Math.random() - .5) * .03;
      this.vy   = Math.random() * .8 + .3;
      this.vx   = (Math.random() - .5) * .5;
      this.wave = Math.random() * Math.PI * 2;
      this.life = 0;
      this.maxLife = H / this.vy + Math.random() * 200;

      /* Palette: soft blush, sage, warm white, gold */
      const palettes = [
        { r: 242, g: 196, b: 188, a: .55 }, // blush
        { r: 200, g: 219, b: 196, a: .5  }, // sage
        { r: 255, g: 245, b: 230, a: .6  }, // warm white
        { r: 220, g: 180, b: 100, a: .35 }, // soft gold
        { r: 232, g: 137, b: 122, a: .35 }, // rose
      ];
      this.col = palettes[Math.floor(Math.random() * palettes.length)];
    }
    update() {
      this.wave += .015;
      this.x   += this.vx + Math.sin(this.wave) * .4;
      this.y   += this.vy;
      this.rot += this.rotV;
      this.life++;
      if (this.y > H + 20) this.reset();
    }
    draw() {
      const { r, g, b, a } = this.col;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, this.w, this.h, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
      ctx.fill();
      ctx.restore();
    }
  }

  const COUNT = 55;
  const petals = Array.from({ length: COUNT }, () => new Petal(true));

  function loop() {
    ctx.clearRect(0, 0, W, H);
    petals.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }
  loop();
})();


/* ────────────────────────────────────────────────────
   2. NAVIGATION — scroll glass effect + mobile menu
   ──────────────────────────────────────────────────── */
(function initNav() {
  const nav    = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const links  = document.getElementById('navLinks');

  /* Scrolled state */
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  /* Hamburger toggle */
  toggle?.addEventListener('click', () => {
    const open = toggle.classList.toggle('open');
    links?.classList.toggle('open', open);
  });

  /* Close on link click */
  links?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      toggle?.classList.remove('open');
      links.classList.remove('open');
    });
  });
})();


/* ────────────────────────────────────────────────────
   3. SCROLL REVEAL ANIMATIONS
   ──────────────────────────────────────────────────── */
(function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });

  els.forEach(el => io.observe(el));
})();


/* ────────────────────────────────────────────────────
   4. HERO STAGGER ENTRY
   ──────────────────────────────────────────────────── */
(function heroEntry() {
  const targets = [
    document.querySelector('.hero-pills'),
    document.querySelector('.h1-top'),
    document.querySelector('.h1-main'),
    document.querySelector('.hero-sub'),
    document.querySelector('.hero-btns'),
  ].filter(Boolean);

  targets.forEach((el, i) => {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(22px)';
    el.style.transition = `opacity .8s cubic-bezier(.22,1,.36,1), transform .8s cubic-bezier(.22,1,.36,1)`;
    el.style.transitionDelay = `${.2 + i * .12}s`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.style.opacity   = '1';
      el.style.transform = 'translateY(0)';
    }));
  });
})();


/* ────────────────────────────────────────────────────
   5. PARALLAX — ghost text & auras drift on scroll
   ──────────────────────────────────────────────────── */
(function initParallax() {
  const ghost = document.querySelector('.hero-ghost-text');
  const aura1 = document.querySelector('.aura-1');
  const aura3 = document.querySelector('.aura-3');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (ghost) ghost.style.transform = `translate(-50%, calc(-50% + ${y * .18}px))`;
    if (aura1) aura1.style.transform = `translate(${y * .04}px, ${y * .06}px) scale(1)`;
    if (aura3) aura3.style.transform = `translate(${-y * .03}px, ${y * .04}px) scale(1)`;
  }, { passive: true });
})();


/* ────────────────────────────────────────────────────
   6. TIMELINE — expand / collapse cards
   ──────────────────────────────────────────────────── */
(function initTimeline() {
  document.querySelectorAll('.tl-card').forEach(card => {
    const btn  = card.querySelector('.tl-btn');
    const body = card.querySelector('.tl-body');
    const lbl  = btn?.querySelector('span:first-child');
    if (!btn || !body) return;

    /* Toggle on button click */
    btn.addEventListener('click', () => {
      const open = card.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
      if (lbl) lbl.textContent = open ? 'Less' : 'More';
    });

    /* Also toggle on card click (outside button) */
    card.addEventListener('click', e => {
      if (!e.target.closest('.tl-btn')) btn.click();
    });
  });
})();


/* ────────────────────────────────────────────────────
   7. DAILY REFLECTION — random Bible verse
   ──────────────────────────────────────────────────── */
(function initReflection() {
  const verses = [
    { text: "I am the resurrection and the life. The one who believes in me will live, even though they die.", ref: "John 11:25" },
    { text: "He is not here; he has risen, just as he said. Come and see the place where he lay.", ref: "Matthew 28:6" },
    { text: "For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.", ref: "John 3:16" },
    { text: "But he was pierced for our transgressions, he was crushed for our iniquities; the punishment that brought us peace was on him, and by his wounds we are healed.", ref: "Isaiah 53:5" },
    { text: "Thanks be to God! He gives us the victory through our Lord Jesus Christ.", ref: "1 Corinthians 15:57" },
    { text: "Death has been swallowed up in victory. Where, O death, is your victory? Where, O death, is your sting?", ref: "1 Corinthians 15:54–55" },
    { text: "Very truly I tell you, unless a kernel of wheat falls to the ground and dies, it remains only a single seed. But if it dies, it produces many seeds.", ref: "John 12:24" },
    { text: "For Christ also suffered once for sins, the righteous for the unrighteous, to bring you to God.", ref: "1 Peter 3:18" },
    { text: "Not my will, but yours be done.", ref: "Luke 22:42" },
    { text: "It is finished.", ref: "John 19:30" },
    { text: "Praise be to the God and Father of our Lord Jesus Christ! In his great mercy he has given us new birth into a living hope through the resurrection of Jesus Christ from the dead.", ref: "1 Peter 1:3" },
    { text: "Therefore, if anyone is in Christ, the new creation has come: The old has gone, the new is here!", ref: "2 Corinthians 5:17" },
    { text: "We are more than conquerors through him who loved us.", ref: "Romans 8:37" },
    { text: "And if the Spirit of him who raised Jesus from the dead is living in you, he who raised Christ from the dead will also give life to your mortal bodies.", ref: "Romans 8:11" },
    { text: "Jesus said to her, 'Mary.' She turned toward him and cried out in Aramaic, 'Rabboni!' (which means Teacher).", ref: "John 20:16" },
    { text: "He has risen from the dead and is going ahead of you into Galilee. There you will see him.", ref: "Matthew 28:7" },
    { text: "For I am convinced that neither death nor life, neither angels nor demons — nor anything else in all creation — will be able to separate us from the love of God in Christ Jesus our Lord.", ref: "Romans 8:38–39" },
    { text: "Hosanna! Blessed is he who comes in the name of the Lord! Blessed is the king of Israel!", ref: "John 12:13" },
  ];

  const verseEl = document.getElementById('verseText');
  const refEl   = document.getElementById('verseRef');
  const btn     = document.getElementById('newVerseBtn');
  if (!verseEl || !refEl || !btn) return;

  let current = 0;

  function show(index) {
    verseEl.style.opacity   = '0';
    verseEl.style.transform = 'translateY(8px)';
    refEl.style.opacity     = '0';

    setTimeout(() => {
      verseEl.textContent = verses[index].text;
      refEl.textContent   = verses[index].ref;

      verseEl.style.transition = 'opacity .5s ease, transform .5s ease';
      refEl.style.transition   = 'opacity .5s ease';
      verseEl.style.opacity    = '1';
      verseEl.style.transform  = 'translateY(0)';
      refEl.style.opacity      = '1';
    }, 260);
  }

  btn.addEventListener('click', () => {
    let next;
    do { next = Math.floor(Math.random() * verses.length); } while (next === current);
    current = next;
    show(current);

    /* Press feedback */
    btn.style.transform = 'scale(.97)';
    setTimeout(() => { btn.style.transform = ''; }, 160);
  });
})();


/* ────────────────────────────────────────────────────
   8. PRAYER FORM — validate, add to wall
   ──────────────────────────────────────────────────── */
(function initPrayer() {
  const form    = document.getElementById('prayerForm');
  const nameEl  = document.getElementById('prayerName');
  const reqEl   = document.getElementById('prayerRequest');
  const wall    = document.getElementById('prayerWall');
  const msgEl   = document.getElementById('formMsg');
  if (!form || !wall) return;

  /* XSS-safe HTML escape */
  const esc = s => s
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = nameEl.value.trim();
    const req  = reqEl.value.trim();

    /* Validate */
    if (!name)       { setMsg('Please enter your name.', 'err'); nameEl.focus(); return; }
    if (!req)        { setMsg('Please share your prayer request.', 'err'); reqEl.focus(); return; }
    if (req.length < 10) { setMsg('Please write a bit more (at least 10 characters).', 'err'); reqEl.focus(); return; }

    /* Build card */
    const bubble = document.createElement('div');
    bubble.className = 'p-bubble';
    bubble.innerHTML = `
      <div class="pb-meta">
        <strong>${esc(name)}</strong>
        <time>Just now</time>
      </div>
      <p>${esc(req)}</p>
    `;
    wall.insertBefore(bubble, wall.firstChild);
    bubble.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    form.reset();
    setMsg('🕊 Your prayer has been lifted up.', 'ok');
    setTimeout(() => setMsg('', ''), 3500);
  });

  function setMsg(text, type) {
    msgEl.textContent = text;
    msgEl.style.color = type === 'err' ? '#c95f4e' : '#5a7a54';
  }
})();


/* ────────────────────────────────────────────────────
   9. COUNTDOWN — Easter Sunday April 5, 2026
   ──────────────────────────────────────────────────── */
(function initCountdown() {
  const dEl = document.getElementById('cd-days');
  const hEl = document.getElementById('cd-hours');
  const mEl = document.getElementById('cd-minutes');
  const sEl = document.getElementById('cd-seconds');
  const msg = document.getElementById('countdownMessage');
  if (!dEl) return;

  /* Next upcoming Easter from list */
  function nextEaster() {
    const now = new Date();
    const dates = [
      new Date('2026-04-05T06:00:00'),
      new Date('2027-03-28T06:00:00'),
      new Date('2028-04-16T06:00:00'),
    ];
    return dates.find(d => d > now) ?? dates.at(-1);
  }

  const target = nextEaster();
  const pad    = n => String(n).padStart(2, '0');
  let prev = {};

  function flip(el, val) {
    if (val !== prev[el.id]) {
      el.textContent = val;
      el.classList.remove('flip');
      void el.offsetWidth;
      el.classList.add('flip');
      prev[el.id] = val;
    }
  }

  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      [dEl, hEl, mEl, sEl].forEach(el => el.textContent = '00');
      if (msg) msg.textContent = '🌸 He Is Risen! Happy Easter Sunday!';
      return;
    }
    flip(dEl, pad(Math.floor(diff / 86400000)));
    flip(hEl, pad(Math.floor((diff % 86400000) / 3600000)));
    flip(mEl, pad(Math.floor((diff % 3600000)  / 60000)));
    flip(sEl, pad(Math.floor((diff % 60000)    / 1000)));
  }

  tick();
  setInterval(tick, 1000);
})();


/* ────────────────────────────────────────────────────
   10. FOOTER YEAR
   ──────────────────────────────────────────────────── */
(function () {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = new Date().getFullYear();
})();
