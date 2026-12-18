// Mobile nav
const nav = document.querySelector('.nav');
const toggle = document.querySelector('.nav__toggle');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('.nav__links a').forEach(a =>
  a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  })
);

const still = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 1081px)');

// Swap content with a short fade: out (150ms ease-in), update, in (200ms ease-out)
const swap = (els, update) => {
  if (still.matches) return update();
  els.forEach(el => el.classList.add('is-out'));
  setTimeout(() => {
    update();
    requestAnimationFrame(() => els.forEach(el => el.classList.remove('is-out')));
  }, 150);
};
const preload = srcs => srcs.forEach(s => { const i = new Image(); i.src = s; });

// Values tabs: Innovation / Empowerment / Sustainability
{
  const values = {
    innovation: {
      img: 'assets/tech.png', alt: 'Lines of code on a dark screen',
      title: 'Building what comes next',
      text: 'We turn emerging technology — AI, data platforms and digital infrastructure — into products and systems that give organizations a lasting edge in fast-moving markets.'
    },
    empowerment: {
      img: 'assets/purpose.png', alt: 'Modern white architectural facade',
      title: 'Unlocking human and institutional potential',
      text: 'We harness technology, data, and strategic thinking to build scalable systems that solve complex challenges, unlock growth, and redefine what’s possible for organizations across industries.'
    },
    sustainability: {
      img: 'assets/venture-3.png', alt: 'A smiling woman working among green plants',
      title: 'Growth that lasts for generations',
      text: 'We build enterprises and initiatives that create long-term economic, social and environmental value — so progress across Africa and beyond is inclusive, resilient and responsible.'
    }
  };
  preload(Object.values(values).map(v => v.img));
  const panel = document.getElementById('values-panel');
  const img = panel.querySelector('.purpose__img');
  const h = panel.querySelector('h3');
  const p = panel.querySelector('p');
  const tabs = [...document.querySelectorAll('.badge')];
  const select = (tab, focus) => {
    if (tab.classList.contains('is-active')) return;
    tabs.forEach(t => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tab.focus();
    panel.setAttribute('aria-labelledby', tab.id);
    const v = values[tab.dataset.tab];
    swap([panel], () => { img.src = v.img; img.alt = v.alt; h.textContent = v.title; p.textContent = v.text; });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
}

// Service card slider
{
  const services = [
    { title: 'Enterprise Strategy, Systems Architecture & Transformation Design', text: 'We design enterprise strategies that guide sustainable growth and long-term success.', img: 'assets/enterprise.png', alt: 'Financial district skyscrapers with market ticker' },
    { title: 'Data Intelligence, Analytics & AI Systems', text: 'We turn complex data into clear decisions, with analytics and AI that run reliably at enterprise scale.', img: 'assets/data.png', alt: 'Glowing data blocks on a circuit board' },
    { title: 'Digital Products, Automation & Software Engineering', text: 'We build and automate the platforms modern organizations run on, from first release to scale.', img: 'assets/news-1.png', alt: 'Team working in a bright open-plan office' },
    { title: 'Brand, Media & Growth Marketing', text: 'We craft brands and campaigns that earn attention, build trust and drive measurable growth.', img: 'assets/media.png', alt: 'Fluid iridescent sculpture on deep blue' },
    { title: 'Strategic Partnerships & Capital Advisory', text: 'We connect governments, investors and enterprises to structure partnerships that move markets.', img: 'assets/news-2.png', alt: 'Two business partners shaking hands over a contract' }
  ];
  const card = document.querySelector('.service-card');
  const copy = document.getElementById('svc-copy');
  const title = document.getElementById('svc-title');
  const text = document.getElementById('svc-text');
  const media = card.querySelector('.service-card__media');
  const dots = document.getElementById('svc-dots');
  dots.innerHTML = services.map((_, i) => `<span class="${i ? '' : 'is-on'}"></span>`).join('');
  const imgs = services.map((s, i) => {
    if (i === 0) return media.querySelector('img');
    const im = document.createElement('img');
    im.className = 'service-card__img'; im.src = s.img; im.alt = ''; im.loading = 'lazy';
    media.appendChild(im);
    return im;
  });
  let cur = 0;
  const go = d => {
    const next = (cur + d + services.length) % services.length;
    imgs[cur].classList.remove('is-current'); imgs[cur].alt = '';
    imgs[next].classList.add('is-current'); imgs[next].alt = services[next].alt;
    [...dots.children].forEach((s, i) => s.classList.toggle('is-on', i === next));
    swap([copy, text], () => { title.textContent = services[next].title; text.textContent = services[next].text; });
    cur = next;
  };
  card.querySelectorAll('[data-svc]').forEach(b => b.addEventListener('click', () => go(Number(b.dataset.svc))));
  card.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  });
}

// About: type the statement out once it scrolls into view
{
  const el = document.querySelector('[data-type]');
  const full = el.textContent;
  if (!still.matches && 'IntersectionObserver' in window) {
    el.setAttribute('aria-label', full);
    el.innerHTML = `<span class="type-ghost" aria-hidden="true"></span><span class="type-live" aria-hidden="true"><span class="type-text"></span><span class="type-caret"></span></span>`;
    el.querySelector('.type-ghost').textContent = full;
    const out = el.querySelector('.type-text');
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      let n = 0;
      const step = () => {
        n++;
        out.textContent = full.slice(0, n);
        if (n >= full.length) return el.classList.add('is-typed');
        const ch = full[n - 1];
        setTimeout(step, /[,—.]/.test(ch) ? 120 : 14);
      };
      setTimeout(step, 250);
    }, { threshold: 0.5 });
    io.observe(el);
  }
}

// Divisions and partners: background motion runs only while on screen
{
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-live', e.isIntersecting)));
  document.querySelectorAll('.division, .partners').forEach(d => io.observe(d));
}

// Ventures: the active card expands, the others contract
{
  const track = document.getElementById('ventures-track');
  const thumb = document.getElementById('ventures-thumb');
  const cards = [...track.querySelectorAll('.venture')];
  let active = 0;
  const place = () => {
    const bar = thumb.parentElement;
    if (wide.matches) {
      // thumb mirrors the open card's position and width once the flex transition settles
      const c = cards[active];
      thumb.style.width = `${c.offsetWidth / track.clientWidth * 100}%`;
      thumb.style.transform = `translateX(${c.offsetLeft - track.offsetLeft}px)`;
    } else {
      const max = track.scrollWidth - track.clientWidth;
      thumb.style.width = `${track.clientWidth / track.scrollWidth * 100}%`;
      thumb.style.transform = `translateX(${max > 0 ? track.scrollLeft / max * (bar.clientWidth - thumb.offsetWidth) : 0}px)`;
    }
  };
  const open = i => {
    active = i;
    cards.forEach((c, k) => {
      c.classList.toggle('is-active', k === i);
      c.setAttribute('aria-expanded', String(k === i));
    });
    setTimeout(place, 320);
  };
  cards.forEach((c, i) => {
    c.addEventListener('mouseenter', () => { if (wide.matches) open(i); });
    c.addEventListener('focusin', () => { if (wide.matches) open(i); });
    c.addEventListener('click', e => { if (wide.matches && !c.classList.contains('is-active')) { e.preventDefault(); open(i); } });
    c.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); open(i); } });
  });
  document.querySelectorAll('.arrows--lg .arrow-btn').forEach(btn =>
    btn.addEventListener('click', () => {
      const d = Number(btn.dataset.dir);
      if (wide.matches) open((active + d + cards.length) % cards.length);
      else track.scrollBy({ left: d * (cards[0].clientWidth + 16), behavior: 'smooth' });
    })
  );
  track.addEventListener('scroll', place, { passive: true });
  addEventListener('resize', place);
  place();
}

// Scroll reveal
const targets = document.querySelectorAll(
  '.purpose > *, .about__inner > *, .ecosystem__head, .division, .partners__inner > *, .ventures__head, .venture, .news__title, .post, .cta > *'
);
if ('IntersectionObserver' in window) {
  targets.forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  targets.forEach(el => io.observe(el));
}

// Hero: pointer + scroll parallax, eased so it glides rather than tracks
{
  const hero = document.querySelector('.hero');
  const layer = hero.querySelector('.hero__parallax');
  const fine = matchMedia('(pointer: fine)');
  let tx = 0, ty = 0, x = 0, y = 0, sy = 0, raf = 0, visible = true;

  const tick = () => {
    x += (tx - x) * 0.05;
    y += (ty - y) * 0.05;
    layer.style.setProperty('--px', x.toFixed(4));
    layer.style.setProperty('--py', y.toFixed(4));
    layer.style.setProperty('--sy', sy.toFixed(1));
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!raf && visible && !still.matches) raf = requestAnimationFrame(tick); };

  hero.addEventListener('pointermove', e => {
    if (!fine.matches) return;
    const r = hero.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width * 2 - 1;
    ty = (e.clientY - r.top) / r.height * 2 - 1;
    kick();
  });
  hero.addEventListener('pointerleave', () => { tx = ty = 0; kick(); });
  addEventListener('scroll', () => {
    if (!visible || still.matches) return;
    sy = Math.min(scrollY, hero.offsetHeight) * 0.25;  // background moves at a quarter of scroll speed
    kick();
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    hero.classList.toggle('is-paused', !visible);
  }).observe(hero);
}
