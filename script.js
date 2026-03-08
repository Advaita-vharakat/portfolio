// ===== SKILLS TABS =====
document.querySelectorAll('.skills-nav-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.skills-nav-item').forEach(i => i.classList.remove('active'));
    document.querySelectorAll('.skills-panel').forEach(p => p.classList.remove('active'));
    item.classList.add('active');
    const panel = document.getElementById('panel-' + item.dataset.panel);
    if (panel) panel.classList.add('active');
  });
});

// ===== THEME TOGGLE =====
const html = document.documentElement;
const themeBtn = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
html.setAttribute('data-theme', savedTheme);

themeBtn.addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  try { localStorage.setItem('portfolio-theme', next); } catch(e) {}
});

// ===== CURSOR (desktop) =====
const dot  = document.getElementById('cursorDot');
const ring = document.getElementById('cursorRing');
let mx=0, my=0, rx=0, ry=0;
const isTouch = window.matchMedia('(hover:none) and (pointer:coarse)').matches;

if (!isTouch) {
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  (function loop() {
    dot.style.left = mx+'px'; dot.style.top = my+'px';
    rx += (mx-rx)*.1; ry += (my-ry)*.1;
    ring.style.left = rx+'px'; ring.style.top = ry+'px';
    requestAnimationFrame(loop);
  })();
  document.querySelectorAll('a,button,.skill-chip,.ach-card,.cert-card,.project-card,.pf-btn').forEach(el => {
    el.addEventListener('mouseenter', () => { dot.classList.add('hover'); ring.classList.add('hover'); });
    el.addEventListener('mouseleave', () => { dot.classList.remove('hover'); ring.classList.remove('hover'); });
  });
}

// ===== HAMBURGER =====
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileClose= document.getElementById('mobileClose');
const closeMenu  = () => { hamburger.classList.remove('open'); mobileMenu.classList.remove('open'); document.body.style.overflow=''; };
hamburger.addEventListener('click', () => { hamburger.classList.toggle('open'); mobileMenu.classList.toggle('open'); document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : ''; });
mobileClose.addEventListener('click', closeMenu);
document.querySelectorAll('.mobile-link').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if(e.key==='Escape') closeMenu(); });

// ===== PROJECT FILTERS =====
document.querySelectorAll('.pf-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.pf-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    document.querySelectorAll('.project-card').forEach(card => {
      const tags = card.dataset.tags || '';
      const show = f === 'all' || tags.includes(f);
      card.style.transition = 'opacity .3s, transform .3s';
      card.style.opacity = show ? '1' : '0.15';
      card.style.pointerEvents = show ? 'auto' : 'none';
    });
  });
});

// ===== 3D TILT on carousels =====
if (!isTouch) {
  document.querySelectorAll('.project-carousel').forEach(el => {
    let tiltRaf;
    el.addEventListener('mousemove', e => {
      cancelAnimationFrame(tiltRaf);
      tiltRaf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top)  / r.height - 0.5;
        el.style.transition = 'transform .08s ease';
        el.style.transform = `perspective(700px) rotateY(${x*5}deg) rotateX(${-y*3.5}deg)`;
      });
    });
    el.addEventListener('mouseleave', () => {
      el.style.transition = 'transform .55s ease';
      el.style.transform = 'perspective(700px) rotateY(0) rotateX(0)';
    });
  });
}

// ===== SPOTLIGHT on achievement cards =====
document.querySelectorAll('.ach-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', ((e.clientX - r.left)/r.width*100).toFixed(1)+'%');
    card.style.setProperty('--my', ((e.clientY - r.top)/r.height*100).toFixed(1)+'%');
  });
});

// ===== CAROUSELS =====
document.querySelectorAll('.project-card').forEach(card => {
  const track = card.querySelector('.carousel-track');
  if (!track) return;
  const slides  = track.querySelectorAll('.carousel-slide');
  const dots    = card.querySelectorAll('.carousel-dot');
  const prevBtn = card.querySelector('.carousel-prev');
  const nextBtn = card.querySelector('.carousel-next');
  let cur = 0, timer;

  const go = idx => {
    cur = (idx + slides.length) % slides.length;
    track.style.transform = `translateX(-${cur*100}%)`;
    dots.forEach((d,i) => d.classList.toggle('active', i===cur));
  };
  const startAuto = () => { clearInterval(timer); timer = setInterval(() => go(cur+1), 4500); };
  const stopAuto  = () => clearInterval(timer);

  if (prevBtn) prevBtn.addEventListener('click', () => { go(cur-1); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { go(cur+1); startAuto(); });
  dots.forEach((d,i) => d.addEventListener('click', () => { go(i); startAuto(); }));

  // Touch swipe
  let tx=0;
  track.addEventListener('touchstart', e => { tx = e.touches[0].clientX; stopAuto(); }, { passive:true });
  track.addEventListener('touchend',   e => { const dx = e.changedTouches[0].clientX-tx; if(Math.abs(dx)>38) go(dx<0?cur+1:cur-1); startAuto(); }, { passive:true });

  card.addEventListener('mouseenter', stopAuto);
  card.addEventListener('mouseleave', startAuto);
  startAuto();
});

// ===== STAT NUMBER COUNTER =====
function countUp(el, target, suffix, dur) {
  let start = 0;
  const step = target / (dur/16);
  const t = setInterval(() => {
    start += step;
    if (start >= target) { el.textContent = target + suffix; clearInterval(t); }
    else el.textContent = Math.floor(start) + suffix;
  }, 16);
}

// ===== SCROLL REVEAL =====
const ro = new IntersectionObserver((entries) => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => {
        e.target.classList.add('visible');
        // Trigger counters inside hero stats
        e.target.querySelectorAll && e.target.querySelectorAll('.stat-num[data-target]').forEach(el => {
          if (!el.dataset.counted) {
            el.dataset.counted = '1';
            countUp(el, +el.dataset.target, el.dataset.suffix||'', 1200);
          }
        });
      }, i * 75);
      ro.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => ro.observe(el));

// ===== SMOOTH NAV WITH OFFSET =====
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      const offset = document.querySelector('nav').offsetHeight + 12;
      window.scrollTo({ top: target.getBoundingClientRect().top + scrollY - offset, behavior: 'smooth' });
    }
  });
});

// ===== ACTIVE NAV LINK ON SCROLL =====
const secIds = ['about','education','skills','projects','achievements','certifications','contact'];
const navAnchors = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let cur = '';
  secIds.forEach(id => {
    const s = document.getElementById(id);
    if (s && scrollY >= s.offsetTop - 140) cur = id;
  });
  navAnchors.forEach(a => {
    const active = a.getAttribute('href') === '#' + cur;
    a.classList.toggle('active', active);
  });
}, { passive: true });

// ===== PARTICLE BURST on achievement click =====
document.querySelectorAll('.ach-card').forEach(card => {
  card.addEventListener('click', e => {
    const colors = ['#00c9ab','#e8524a','#6c5ce7','#ffffff'];
    for (let i=0; i<10; i++) {
      const p = document.createElement('span');
      const angle = (i/10)*Math.PI*2;
      const dist  = 35 + Math.random()*35;
      p.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;width:4px;height:4px;border-radius:50%;pointer-events:none;z-index:9999;background:${colors[i%colors.length]};transform:translate(-50%,-50%);`;
      document.body.appendChild(p);
      p.animate([
        { transform:'translate(-50%,-50%) scale(1)', opacity:1 },
        { transform:`translate(calc(-50% + ${Math.cos(angle)*dist}px),calc(-50% + ${Math.sin(angle)*dist}px)) scale(0)`, opacity:0 }
      ],{ duration:550, easing:'cubic-bezier(0,0,0.2,1)' }).onfinish = ()=>p.remove();
    }
  });
});