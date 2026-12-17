/* The Happy Frog — interactions */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Salad bar (data from the client's current site) ---------- */
  const salads = [
    ['Asian', 'asian', ['Vegan', 'GF*', 'DF']],
    ['Brown Rice', 'brownrice', ['Vegan', 'GF', 'DF']],
    ['Buddha Bowl', 'buddha', ['Vegan', 'GF', 'DF']],
    ['Fruit Salad', 'fruit', ['GF', 'Vegan*', 'DF*']],
    ['Gado Gado', 'gado', ['GF', 'DF']],
    ['Greek', 'greek', ['GF']],
    ['Green Power', 'greenpower', ['Vegan', 'GF', 'DF']],
    ['Moroccan Chickpea', 'moroccan', ['Vegan', 'GF', 'DF']],
    ['Quinoa Tabbouleh', 'tabouleh', ['Vegan', 'GF', 'DF']],
    ['Rainbow', 'rainbow', ['Vegan', 'GF', 'DF']],
    ['Red Salad', 'red', ['Vegan', 'GF', 'DF']],
    ['Rocket & Pear', 'rocketpear', ['GF']],
    ['Soba Noodle', 'soba', ['Vegan', 'DF']],
    ['Thai', 'thai', ['Vegan', 'GF', 'DF']],
    ['Vegan Pasta', 'veganpasta', ['Vegan', 'DF']],
    ['Vegan Potato', 'veganpotato', ['Vegan', 'GF', 'DF']],
    ['Waldorf', 'waldorf', ['Vegan', 'GF', 'DF']],
  ];
  const grid = document.getElementById('saladGrid');
  if (grid) {
    grid.innerHTML = salads.map(([name, img, tags]) => {
      const t = tags.map(x => x.endsWith('*')
        ? `<span class="opt" title="Option available">${x.slice(0, -1)} option</span>`
        : `<span>${x}</span>`).join('');
      return `<li class="salad reveal" data-tags="${tags.join(' ')}">
        <img class="salad__img" src="assets/img/salad-${img}.webp" alt="${name} salad" loading="lazy">
        <h3>${name}</h3><div class="salad__tags">${t}</div></li>`;
    }).join('');

    document.querySelectorAll('.chip').forEach(chip => chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach(c => c.classList.toggle('is-active', c === chip));
      const f = chip.dataset.filter;
      grid.querySelectorAll('.salad').forEach(el => {
        // strict match only: "option" items are not counted as fully compliant
        const show = f === 'all' || el.dataset.tags.split(' ').includes(f);
        el.classList.toggle('is-hidden', !show);
        el.classList.remove('is-pop');
        if (show && !reduce) { void el.offsetWidth; el.classList.add('is-pop'); }
      });
    }));
  }

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => {
    // stagger siblings
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 6) * 0.08}s`);
    io.observe(el);
  });

  /* ---------- Floating dock: show once the hero info strip has scrolled away ---------- */
  const dock = document.getElementById('dock');
  const heroFacts = document.getElementById('heroFacts');
  const footer = document.querySelector('.footer');
  let pastHero = false, atFooter = false;
  let scrollingDown = false, lastY = scrollY;
  const syncDock = () => dock.classList.toggle('is-shown', pastHero && !atFooter && !scrollingDown);
  // tuck the dock away while reading downwards so it never sits on top of content; bring it back on scroll up
  addEventListener('scroll', () => {
    const y = scrollY, dy = y - lastY;
    if (Math.abs(dy) > 6) { scrollingDown = dy > 0; lastY = y; syncDock(); }
  }, { passive: true });
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; syncDock(); }).observe(heroFacts);
  new IntersectionObserver(([e]) => { atFooter = e.isIntersecting; syncDock(); }).observe(footer);

  /* ---------- Live open/closed status (Coffs Harbour time) ---------- */
  const hours = { 1: [7.5, 18], 2: [7.5, 18], 3: [7.5, 18], 4: [7.5, 18], 5: [7.5, 18], 6: [8, 15] };
  const fmt = h => { const hh = Math.floor(h), m = Math.round((h - hh) * 60), ap = hh >= 12 ? 'pm' : 'am';
    return `${((hh + 11) % 12) + 1}${m ? ':' + String(m).padStart(2, '0') : ''}${ap}`; };
  function sydneyNow() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-AU', {
      timeZone: 'Australia/Sydney', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
    }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    return { day, t: +p.hour + +p.minute / 60 };
  }
  function updateStatus() {
    const { day, t } = sydneyNow();
    const today = hours[day];
    let open = false, msg;
    if (today && t >= today[0] && t < today[1]) { open = true; msg = `Open now · until ${fmt(today[1])}`; }
    else {
      // find next opening
      for (let i = 0; i < 7; i++) {
        const d = (day + i) % 7, h = hours[d];
        if (!h || (i === 0 && t >= h[0])) continue;
        msg = `Closed · opens ${i === 0 ? '' : i === 1 ? 'tomorrow ' : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d] + ' '}${fmt(h[0])}`;
        break;
      }
    }
    document.querySelectorAll('[data-status]').forEach(el => {
      el.classList.toggle('is-open', open);
      el.classList.toggle('is-closed', !open);
    });
    document.querySelectorAll('[data-status-text]').forEach(el => el.textContent = msg);
    document.querySelectorAll('[data-status-short]').forEach(el => el.textContent = open ? 'Open now' : 'Closed');
    document.querySelectorAll('[data-today-hours]').forEach(el =>
      el.textContent = today && t < today[1] ? `Today ${fmt(today[0])} – ${fmt(today[1])} · all hours →` : 'See all opening hours →');
    document.querySelectorAll('.hours tr').forEach(tr =>
      tr.classList.toggle('is-today', tr.dataset.days.split(',').includes(String(day))));
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  /* ---------- Hero bowls follow the pointer ---------- */
  const hero = document.querySelector('.hero');
  const bowls = document.querySelectorAll('.bowl');
  if (!reduce && matchMedia('(pointer:fine)').matches) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      bowls.forEach(b => {
        const d = +b.dataset.depth;
        b.style.transform = `translate(${x * d}px, ${y * d}px)`;
      });
    });
  }

  /* ---------- Marquee: duplicate track for seamless loop ---------- */
  const track = document.querySelector('.marquee__track');
  if (track) track.innerHTML += track.innerHTML;

  /* ---------- Shop aisle: hover/tap a category to swap the photo; gently auto-cycles until touched ---------- */
  const aisleItems = [...document.querySelectorAll('.aisle__item')];
  const aisleImgs = [...document.querySelectorAll('.aisle__img')];
  const aisleCap = document.getElementById('aisleCap');
  if (aisleItems.length) {
    let current = 0, touched = false, inView = false;
    aisleItems.forEach(it => { const im = new Image(); im.src = it.dataset.img; }); // preload
    const show = i => {
      if (i === current) return;
      current = i;
      const it = aisleItems[i];
      aisleItems.forEach(b => { const on = b === it; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); });
      const front = aisleImgs.find(im => im.classList.contains('is-front'));
      const back = aisleImgs.find(im => im !== front);
      back.src = it.dataset.img; back.alt = it.dataset.alt;
      const swap = () => {
        back.classList.add('is-front'); back.removeAttribute('aria-hidden');
        front.classList.remove('is-front'); front.setAttribute('aria-hidden', 'true'); front.alt = '';
        aisleCap.innerHTML = it.querySelector('.aisle__name').innerHTML;
      };
      (back.decode ? back.decode() : Promise.resolve()).then(swap, swap);
    };
    aisleItems.forEach((it, i) => {
      it.addEventListener('mouseenter', () => { touched = true; show(i); });
      it.addEventListener('focus', () => { touched = true; show(i); });
      it.addEventListener('click', () => { touched = true; show(i); });
    });
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: 0.4 })
      .observe(document.querySelector('.aisle'));
    if (!reduce) setInterval(() => {
      if (!touched && inView && matchMedia('(min-width: 901px)').matches) show((current + 1) % aisleItems.length);
    }, 3200);
  }

  document.getElementById('year').textContent = new Date().getFullYear();
})();
