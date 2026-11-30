(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Tema claro / oscuro ---------- */
  const root = document.documentElement;
  const themeBtn = document.querySelector('[data-theme-toggle]');
  const themeLabel = document.querySelector('[data-theme-label]');
  const paintThemeLabel = () => {
    themeLabel.textContent = root.dataset.theme === 'light' ? '☾ Oscuro' : '☀ Claro';
  };
  paintThemeLabel();
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    if (next === 'light') root.dataset.theme = 'light';
    else delete root.dataset.theme;
    try { localStorage.setItem('theme', next); } catch (e) {}
    paintThemeLabel();
  });

  /* ---------- Menú móvil ---------- */
  const menuBtn = document.querySelector('[data-menu-btn]');
  const menu = document.querySelector('[data-menu]');
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.style.overflow = open ? 'hidden' : '';
    document.body.classList.toggle('menu-open', open);
  };
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  /* ---------- Mosaico de capturas ---------- */
  const pool = [
    'fygrad', 'fynit', 'desinfo', 'zapastore', 'arcos',
    'fynit-2', 'fygrad-2', 'desinfo-2', 'zapastore-2', 'arcos-2',
    'fynit-3', 'fygrad-3', 'desinfo-3', 'zapastore-3', 'fynit-4', 'fygrad-4'
  ].map((n) => `assets/img/mosaic/${n}.jpg`);
  document.querySelectorAll('[data-mosaic]').forEach((box) => {
    const cols = window.innerWidth < 760 ? 3 : 5;
    for (let k = 0; k < cols; k++) {
      const col = document.createElement('div');
      col.className = 'col ' + (k % 2 ? 'down' : 'up');
      const imgs = [];
      for (let i = 0; i < 7; i++) imgs.push(pool[(i * 3 + k * 5) % pool.length]);
      imgs.concat(imgs).forEach((src) => {
        const img = document.createElement('img');
        img.src = src; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
        col.appendChild(img);
      });
      box.appendChild(col);
    }
  });

  /* ---------- Marquee: duplicar para loop infinito ---------- */
  const track = document.querySelector('[data-marquee]');
  track.innerHTML += track.innerHTML;
  track.querySelectorAll('span').forEach((s, i, all) => { if (i >= all.length / 2) s.setAttribute('aria-hidden', 'true'); });

  /* ---------- Terminal que se escribe sola ---------- */
  const term = document.querySelector('[data-typewriter]');
  const code = "const dev = {\n  nombre: 'Andre',\n  rol: 'Web Dev · SEO',\n  stack: ['WordPress','React',\n          'Next.js','FastAPI'],\n  ia: 'Claude API',\n  sitios: '50+',\n};";
  const cursor = '<span class="cursor"></span>';
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  if (reduced) {
    term.innerHTML = esc(code) + cursor;
  } else {
    let i = 0;
    const tick = () => {
      term.innerHTML = esc(code.slice(0, i)) + cursor;
      if (i < code.length) { i += 1; setTimeout(tick, 28); }
      else setTimeout(() => { i = 0; tick(); }, 2600);
    };
    tick();
  }

  /* ---------- Aparición al hacer scroll + contadores ---------- */
  const countUp = (el) => {
    const end = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (reduced) { el.textContent = end + suffix; return; }
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / 1400);
      el.textContent = Math.round(end * (1 - Math.pow(1 - t, 3))) + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        e.target.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
  }

  /* ---------- Brillo que sigue al cursor ---------- */
  document.querySelectorAll('.glow-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Galería de proyectos ---------- */
  const galleries = {
    fynit: 'Fynit', alpayana: 'Alpayana DMS', fygrad: 'Fygrad',
    desinfo: 'DesInfo', zapastore: 'ZapaStore', arcos: 'Arcos & Globos'
  };
  const lb = document.querySelector('[data-lightbox]');
  const lbImg = lb.querySelector('[data-lb-img]');
  const lbCap = lb.querySelector('[data-lb-caption]');
  let current = null, idx = 0, opener = null;
  const srcFor = (key, i) => `assets/img/${key}${i ? '-' + (i + 1) : ''}.jpg`;
  const render = () => {
    lbImg.src = srcFor(current, idx);
    lbImg.alt = `${galleries[current]} — captura ${idx + 1}`;
    lbCap.textContent = `${galleries[current]} — ${idx + 1} / 4`;
  };
  const open = (key, btn) => {
    current = key; idx = 0; opener = btn; render();
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
    lb.querySelector('[data-lb-close]').focus();
  };
  const close = () => {
    lb.classList.remove('open');
    document.body.style.overflow = '';
    if (opener) opener.focus();
  };
  const nav = (d) => { idx = (idx + d + 4) % 4; render(); };
  document.querySelectorAll('[data-gallery]').forEach((b) => b.addEventListener('click', () => open(b.dataset.gallery, b)));
  lb.querySelector('[data-lb-close]').addEventListener('click', close);
  lb.querySelector('[data-lb-prev]').addEventListener('click', () => nav(-1));
  lb.querySelector('[data-lb-next]').addEventListener('click', () => nav(1));
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) {
      if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false);
      return;
    }
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') nav(-1);
    if (e.key === 'ArrowRight') nav(1);
  });
  let sx = 0;
  lb.addEventListener('touchstart', (e) => { sx = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) nav(dx < 0 ? 1 : -1);
  }, { passive: true });
})();
