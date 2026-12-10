document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  $('#year').textContent = new Date().getFullYear();

  // Theme toggle
  $('#themeToggle').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // Mobile menu
  const links = $('#navLinks'), menuBtn = $('#menuBtn');
  menuBtn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  $$('a', links).forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); }));

  // Scroll progress, back-to-top
  const bar = $('#progress'), toTop = $('#toTop');
  const onScroll = () => {
    const h = document.documentElement;
    bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) * 100 + '%';
    toTop.classList.toggle('show', h.scrollTop > 600);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0 }));

  // Reveal on scroll + animated counters
  const countUp = el => {
    const to = parseFloat(el.dataset.to); if (reduce) return;
    const t0 = performance.now();
    const step = t => { const p = Math.min((t - t0) / 1400, 1); el.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(el.dataset.to.includes('.') ? 1 : 0); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); $$('.count', e.target).forEach(countUp); io.unobserve(e.target);
  }), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));

  // Active nav link
  const secs = $$('main section[id]');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$('a', links).forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => spy.observe(s));

  // Typing effect
  const typed = $('#typed');
  const words = ['learning web development', 'practising Python', 'building with HTML & CSS', 'a calligraphy & cooking enthusiast'];
  if (!reduce) {
    let w = 0, c = 0, del = false;
    const tick = () => {
      const word = words[w];
      typed.textContent = word.slice(0, c);
      if (!del && c === word.length) { del = true; return setTimeout(tick, 1600); }
      if (del && c === 0) { del = false; w = (w + 1) % words.length; }
      c += del ? -1 : 1;
      setTimeout(tick, del ? 35 : 75);
    };
    tick();
  }

  // Project filter
  const chips = $$('.chip'), cards = $$('.project-card');
  chips.forEach(chip => chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.toggle('active', c === chip));
    const f = chip.dataset.filter;
    cards.forEach(card => card.classList.toggle('hide', f !== 'all' && !card.dataset.tags.split(' ').includes(f)));
  }));

    initExtras({ $, $$, reduce, fine });
  if (!fine || reduce) return;

  // 3D tilt + spotlight on cards
  $$('.tilt').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(800px) rotateX(${(.5 - y) * 8}deg) rotateY(${(x - .5) * 8}deg) translateY(-4px)`;
      el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
    });
    el.addEventListener('mouseleave', () => el.style.transform = '');
  });

  // Magnetic buttons
  $$('.magnetic').forEach(b => {
    b.addEventListener('mousemove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .2}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`;
    });
    b.addEventListener('mouseleave', () => b.style.transform = '');
  });

  // Cursor glow
  const glow = $('#glow');
  addEventListener('mousemove', e => { glow.style.opacity = 1; glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });
});

const PROJECTS = {
  1: { t: 'Personal Portfolio Website', d: 'A responsive website introducing me, my education and my skills.', tags: ['HTML','CSS','JavaScript'], step: 2, learn: ['Page structure with HTML','Responsive layouts with CSS','Adding interactivity with JavaScript'] },
  2: { t: 'Python Basic Calculator', d: 'A beginner programming project for practising input, arithmetic operations and conditions.', tags: ['Python'], step: 0, learn: ['Taking user input','Arithmetic operations','Conditions'] },
  3: { t: 'Student Result Dashboard', d: 'A spreadsheet project to practise formulas, organise marks and present results.', tags: ['Excel'], step: 0, learn: ['Formulas','Organising marks','Presenting results'] }
};
const STEPS = ['Planned','Building','Built','Published'];

function initExtras({ $, $$, reduce }) {
  // Colour theme picker
  const pal = $('#pal'), palBtn = $('#palBtn'), root = document.documentElement;
  const markPal = () => $$('button', pal).forEach(b => b.classList.toggle('on', b.dataset.p === (root.dataset.palette || 'saffron')));
  markPal();
  palBtn.addEventListener('click', e => { e.stopPropagation(); pal.hidden = !pal.hidden; palBtn.setAttribute('aria-expanded', !pal.hidden); });
  $$('button', pal).forEach(b => b.addEventListener('click', () => {
    root.dataset.palette = b.dataset.p; markPal();
    try { localStorage.setItem('palette', b.dataset.p); } catch (e) {}
  }));
  document.addEventListener('click', e => { if (!pal.contains(e.target)) { pal.hidden = true; palBtn.setAttribute('aria-expanded', false); } });

  // Emoji burst on monogram click
  const mono = $('.monogram');
  if (mono && !reduce) mono.addEventListener('click', e => {
    const r = mono.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    ['✍','🍳','♫','✨','🐍','✍','🍳','♫','✨','🐍','✨','♫'].forEach((em, i) => {
      const s = document.createElement('span'); s.className = 'burst'; s.textContent = em; s.style.left = x + 'px'; s.style.top = y + 'px';
      document.body.appendChild(s);
      const a = (i / 12) * Math.PI * 2, d = 90 + Math.random() * 80;
      s.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.3) rotate(${Math.random() * 120 - 60}deg)`, opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => s.remove();
    });
  });

  // Skill flip cards
  $$('.skill-flip').forEach(c => {
    const flip = () => c.classList.toggle('on');
    c.addEventListener('click', flip);
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  });

  // Ring charts
  const C = 2 * Math.PI * 52;
  $$('.ring').forEach(r => {
    const fg = $('.fg', r); fg.style.strokeDasharray = C; fg.style.strokeDashoffset = C;
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { fg.style.strokeDashoffset = C * (1 - r.dataset.val / 100); o.disconnect(); } }), { threshold: .5 }).observe(r);
  });

  // Project modal
  const modal = $('#modal'), body = $('#modalBody');
  $$('.project-card').forEach(card => {
    const b = $('.open-btn', card); if (!b) return;
    const open = () => {
      const p = PROJECTS[b.dataset.project];
      body.innerHTML = `<p class="eyebrow">PROJECT ${String(b.dataset.project).padStart(2,'0')}</p><h3>${p.t}</h3><p>${p.d}</p>
        <div class="stepper">${STEPS.map((s,i)=>`<div class="${i<=p.step?'done':''}"><i></i><span>${s}</span></div>`).join('')}</div>
        <h4>What I'm practising</h4><ul>${p.learn.map(x=>`<li>${x}</li>`).join('')}</ul>
        ${p.tags.map(t=>`<span class="tag">${t}</span>`).join('')}`;
      modal.showModal();
    };
    b.addEventListener('click', e => { e.stopPropagation(); open(); });
    card.addEventListener('click', open);
  });
  $('.close', modal).addEventListener('click', () => modal.close());
  [modal, $('#cmd')].forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

  // Command palette
  const cmd = $('#cmd'), input = $('#cmdInput'), list = $('#cmdList');
  const items = [
    ...['Home','About','Education','Skills','Projects','Interests','Contact'].map(n => ({ n: '↓ ' + n, go: () => location.hash = '#' + n.toLowerCase() })),
    { n: '◐ Toggle dark mode', go: () => $('#themeToggle').click() },
    { n: '↗ Open GitHub', go: () => open('https://github.com/tanyaaeiry1211-stack', '_blank', 'noopener') },
    { n: '↗ Open LinkedIn', go: () => open('https://www.linkedin.com/in/tanya-sharma-1b9789455/', '_blank', 'noopener') }
  ];
  let sel = 0, shown = items;
  const draw = () => { list.innerHTML = shown.map((it,i)=>`<li class="${i===sel?'sel':''}" data-i="${i}">${it.n}</li>`).join('') || '<li>No match</li>'; };
  const run = i => { const it = shown[i]; if (!it) return; cmd.close(); it.go(); };
  const openCmd = () => { input.value = ''; shown = items; sel = 0; draw(); cmd.showModal(); input.focus(); };
  $('#cmdBtn').addEventListener('click', openCmd);
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cmd.open ? cmd.close() : openCmd(); } });
  input.addEventListener('input', () => { shown = items.filter(i => i.n.toLowerCase().includes(input.value.toLowerCase())); sel = 0; draw(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, shown.length - 1); draw(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); draw(); e.preventDefault(); }
    if (e.key === 'Enter') run(sel);
  });
  list.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) run(+li.dataset.i); });

  // Particle network
  const cv = $('#net'); if (!cv || reduce) return;
  const ctx = cv.getContext('2d'); let W, H, pts = [], mouse = { x: -999, y: -999 }, vis = true;
  const size = () => { W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight; pts = Array.from({ length: Math.min(70, W / 14 | 0) }, () => ({ x: Math.random()*W, y: Math.random()*H, vx: (Math.random()-.5)*.4, vy: (Math.random()-.5)*.4 })); };
  size(); addEventListener('resize', size);
  cv.parentElement.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  cv.parentElement.addEventListener('mouseleave', () => mouse.x = -999);
  new IntersectionObserver(es => vis = es[0].isIntersecting).observe(cv);
  (function frame() {
    requestAnimationFrame(frame); if (!vis) return;
    const col = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = ctx.strokeStyle = col;
    pts.forEach((p, i) => {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 120) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; }
      p.x = (p.x + p.vx + W) % W; p.y = (p.y + p.vy + H) % H;
      ctx.globalAlpha = .6; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 7); ctx.fill();
      for (let k = i + 1; k < pts.length; k++) { const q = pts[k], l = Math.hypot(p.x - q.x, p.y - q.y); if (l < 110) { ctx.globalAlpha = (1 - l / 110) * .35; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } }
    });
  })();
}
