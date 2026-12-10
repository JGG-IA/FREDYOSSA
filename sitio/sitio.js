/* Sitio Fredy Ossa: lugares, menú, textos editables, cursos y animaciones */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const D = window.SITIO_DEFAULT, cfg = window.ACADEMIA || {};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const online = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
const headers = online ? { apikey: cfg.supabaseAnonKey } : {};
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const IG_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>';

/* ---------- lugares (vistas) ---------- */
const ROUTES = { inicio: 'inicio', ictus: 'ictus', espiritualidad: 'espiritualidad', cursos: 'ictus' };
const TITLES = { inicio: 'Fredy Ossa', ictus: 'ICTUS · Fredy Ossa', espiritualidad: 'Espiritualidad del Trabajo · Fredy Ossa' };
const WIPE = { inicio: ['#1c326c', ''], ictus: ['#fe9d1a', 'img/ictus-blanco.webp'], espiritualidad: ['#f4eee2', 'img/espiritualidad-logo.webp'] };
const wipe = $('#wipe'), wl = $('#wipeLogo');
let current = null;

function show(hash) {
  const h = hash in ROUTES ? hash : 'inicio', v = ROUTES[h];
  const changed = v !== current;
  current = v;
  if (changed) {
    $$('.view').forEach(x => x.classList.toggle('on', x.id === 'v-' + v));
    document.body.dataset.view = v; document.body.dataset.theme = v;
    document.title = TITLES[v];
    $('#favicon').href = { inicio: 'img/favicon-32.png', ictus: 'img/ictus-favicon-32.png', espiritualidad: 'img/esp-favicon-32.png' }[v];
    closeMenu();
    $('meta[name=theme-color]').content = { inicio: '#1c326c', ictus: '#0f1114', espiritualidad: '#f4eee2' }[v];
    $$('.rv').forEach(e => e.classList.remove('in'));
    observe();
  }
  $$('#links [data-v]').forEach(a => a.classList.toggle('on', a.dataset.v === h || (h === 'inicio' && a.dataset.v === 'inicio')));
  if (h === 'cursos') requestAnimationFrame(() => $('#cursos').scrollIntoView({ behavior: changed ? 'instant' : 'smooth' }));
  else if (changed) scrollTo({ top: 0, behavior: 'instant' });
  onScroll();
}

function go(h, e) {
  const v = ROUTES[h];
  const same = v === current;
  if (same || reduce || !e || !e.clientX) { if (location.hash.slice(1) === h) show(h); else location.hash = h; return; }
  wipe.style.setProperty('--cx', e.clientX + 'px'); wipe.style.setProperty('--cy', e.clientY + 'px');
  wipe.style.setProperty('--wc', WIPE[v][0]);
  wl.src = WIPE[v][1]; wl.style.display = WIPE[v][1] ? 'block' : 'none'; wl.style.borderRadius = v === 'espiritualidad' ? '50%' : '0';
  wipe.className = 'wipe'; void wipe.offsetWidth; wipe.classList.add('go');
  setTimeout(() => {
    location.hash = h;
    setTimeout(() => { wipe.style.setProperty('--cx', '50%'); wipe.style.setProperty('--cy', '50%'); wipe.classList.replace('go', 'out'); }, 300);
  }, 700);
}

document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  if (a.dataset.sec) { e.preventDefault(); closeMenu(); const t = document.getElementById(a.dataset.sec); if (t) t.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' }); return; }
  const h = a.getAttribute('href').slice(1);
  if (!(h in ROUTES)) return;
  if (a.matches('.door.ic')) playIntro();
  e.preventDefault(); closeMenu(); go(h, e);
});

/* audio de bienvenida de ICTUS: una vez por sesión del navegador */
function playIntro() {
  try { if (sessionStorage.getItem('ictusIntro')) return; sessionStorage.setItem('ictusIntro', '1'); } catch (_) {}
  const au = new Audio('audio/ictus-intro.mp3');
  au.volume = 0.9;
  au.play().catch(() => {});
}
addEventListener('hashchange', () => show(location.hash.slice(1)));
addEventListener('keydown', e => { if (e.key === 'Escape' && current !== 'inicio') location.hash = 'inicio'; });

/* ---------- menú ---------- */
const nav = $('#nav'), mb = $('#menuBtn'), links = $('#links');
function closeMenu() { links.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); mb.textContent = 'Menú'; }
mb.addEventListener('click', () => { const o = links.classList.toggle('open'); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Cerrar' : 'Menú'; });

/* ---------- textos editables ---------- */
async function remoteContent() {
  if (!online) return {};
  try {
    const r = await fetch(`${cfg.supabaseUrl}/rest/v1/site_content?id=eq.sitio&select=data`, { headers });
    if (!r.ok) return {};
    const rows = await r.json();
    return (rows[0] && rows[0].data) || {};
  } catch { return {}; }
}
function merge(remote) {
  const out = JSON.parse(JSON.stringify(D));
  for (const s in out) { const r = remote[s] || {}; for (const k in r) if (typeof r[k] === 'string' && r[k].trim()) out[s][k] = r[k]; }
  return out;
}
// *palabras entre asteriscos* se resaltan
function rich(node, text) {
  node.replaceChildren(...String(text).split(/(\*[^*]+\*)/).filter(Boolean).map(p => /^\*.+\*$/.test(p) ? el('b', null, p.slice(1, -1)) : document.createTextNode(p)));
}
function words(p) {
  const walk = n => [...n.childNodes].forEach(ch => {
    if (ch.nodeType === 3) {
      const f = document.createDocumentFragment();
      ch.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.append(t); else f.append(el('span', 'w', t)); });
      ch.replaceWith(f);
    } else walk(ch);
  });
  walk(p);
}
const plain = s => String(s || '').replace(/\*/g, '');

function fill(C) {
  const get = p => p.split('.').reduce((a, k) => a && a[k], C);
  $$('[data-t]').forEach(e => { e.textContent = plain(get(e.dataset.t)); });
  $$('[data-i]').forEach(e => { const v = get(e.dataset.i); if (v) e.src = v; });
  $$('[data-rich]').forEach(e => { rich(e, get(e.dataset.rich) || ''); if (e.classList.contains('words')) words(e); });
  $$('[data-ig]').forEach(e => {
    const u = String(get(e.dataset.ig) || '').replace(/^@/, '').trim();
    e.href = 'https://www.instagram.com/' + encodeURIComponent(u) + '/'; e.target = '_blank'; e.rel = 'noopener';
    e.textContent = '@' + u; if (e.hasAttribute('data-icon')) e.insertAdjacentHTML('afterbegin', IG_ICON);
  });
  $$('[data-pilares]').forEach(box => {
    const s = C[box.dataset.pilares];
    box.replaceChildren(...[1, 2, 3].map(n => {
      const c = el('article', 'card rv');
      c.append(el('span', 'n', '0' + n), el('h3', null, plain(s[`pilar${n}_titulo`])), el('p', null, plain(s[`pilar${n}_texto`])));
      return c;
    }));
  });
  $$('[data-temas]').forEach(box => box.replaceChildren(...String(C[box.dataset.temas].temas || '').split(',').map(t => t.trim()).filter(Boolean).map(t => el('span', null, t))));

  // nombre en dos líneas, letra por letra
  const nm = $('#name'), parts = plain(C.fredy.nombre).toUpperCase().split(/\s+/);
  nm.setAttribute('aria-label', plain(C.fredy.nombre));
  nm.replaceChildren(...parts.map((w, li) => {
    const wd = el('span', 'wd'); wd.setAttribute('aria-hidden', 'true');
    wd.append(...[...w].map((c, i) => { const s = el('span', 'lt', c); s.style.animationDelay = (.25 + .07 * (i + li * 5)) + 's'; return s; }));
    return wd;
  }));

  // presentación: si es la original, la última parte se escribe sola
  const bio = $('#bio'), b = plain(C.fredy.bio), tail = 'la fe, el trabajo y la vida cotidiana.';
  if (b === plain(D.fredy.bio) && b.endsWith(tail) && !reduce) {
    const t = el('span', 'typed', 'la fe');
    bio.replaceChildren(document.createTextNode(b.slice(0, -tail.length)), t);
    typer(t, ['la fe', 'el trabajo', 'la vida cotidiana']);
  } else bio.textContent = b;
}
function typer(t, list) {
  let i = 0;
  setInterval(() => {
    i = (i + 1) % list.length; const target = list[i]; let s = t.textContent;
    const del = setInterval(() => {
      s = s.slice(0, -1); t.textContent = s;
      if (!s) { clearInterval(del); let k = 0; const add = setInterval(() => { t.textContent = target.slice(0, ++k); if (k >= target.length) clearInterval(add); }, 65); }
    }, 35);
  }, 3400);
}

/* ---------- cursos ---------- */
async function courses() {
  const box = $('#courseList');
  let list = window.SITIO_CURSOS_DEFAULT;
  if (online) {
    try {
      const r = await fetch(`${cfg.supabaseUrl}/rest/v1/courses?published=eq.true&select=id,title,description,cover&order=position`, { headers });
      if (r.ok) list = await r.json();
    } catch {}
  }
  if (!list.length) { box.replaceChildren(el('p', 'note', 'Muy pronto abriremos nuevos cursos de formación.')); return; }
  box.replaceChildren(...list.map(c => {
    const a = el('a', 'course rv'); a.href = 'academia/curso.html?c=' + encodeURIComponent(c.id);
    const th = el('div', 'cthumb'), im = el('img'); im.alt = ''; im.loading = 'lazy';
    im.src = /^https:\/\//.test(c.cover || '') ? c.cover : 'img/' + String(c.cover || 'fondo-tela.webp').replace(/[^\w.-]/g, '');
    th.append(im, el('span', 'play'));
    const info = el('div', 'cinfo');
    const lock = el('span', 'lock'); lock.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'; lock.append('Acceso con tu usuario y contraseña');
    const goEl = el('span', 'go'); goEl.innerHTML = '<s>→</s>'; goEl.append(' Entrar al curso');
    info.append(el('span', 'badge', 'Curso en video'), el('h3', null, c.title), el('p', null, c.description || ''), lock, goEl);
    a.append(th, info);
    return a;
  }));
  observe(); bindHover();
}

/* ---------- aparición, barra y palabras ---------- */
let io;
function observe() {
  if (!('IntersectionObserver' in window)) { $$('.rv').forEach(e => e.classList.add('in')); return; }
  io = io || new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .12, rootMargin: '0px 0px -30px 0px' });
  $$('.view.on .rv:not(.in)').forEach((e, i) => { e.style.transitionDelay = e.closest('.trio') ? ([...e.parentNode.children].indexOf(e) * .12) + 's' : '0s'; io.observe(e); });
}
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#bar').style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
  nav.classList.toggle('solid', scrollY > 30);
  $$('.view.on .words').forEach(p => {
    const ws = $$('.w', p), r = p.getBoundingClientRect();
    const prog = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
    const lit = Math.round(prog * ws.length); ws.forEach((w, i) => w.classList.toggle('lit', i < lit));
  });
  if (!reduce) $$('.view.on .par').forEach(im => { im.style.transform = `translateY(${Math.min(scrollY, 900) * .1}px)`; });
  // portada por capas: el nombre se aleja más lento que la familia
  if (current === 'inicio' && !reduce) {
    const st = $('#stage'), y = Math.min(scrollY, innerHeight * 1.2);
    st.style.setProperty('--sy', y + 'px'); st.style.setProperty('--sp', (y / innerHeight).toFixed(3));
  }
}
addEventListener('scroll', onScroll, { passive: true });

/* ---------- puntero: luz, cursor y brillo en tarjetas ---------- */
const cur = $('#cur'), root = document.documentElement; let raf = 0, mx = 0, my = 0;
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  mx = e.clientX; my = e.clientY; cur.classList.add('on');
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    root.style.setProperty('--mx', mx + 'px'); root.style.setProperty('--my', my + 'px');
    cur.style.transform = `translate(${mx}px,${my}px)`;
    if (current === 'inicio' && innerWidth > 980 && !reduce) { const st = $('#stage'); st.style.setProperty('--fx', ((mx / innerWidth - .5) * -16) + 'px'); st.style.setProperty('--fy', ((my / innerHeight - .5) * -8) + 'px'); }
  });
});
document.addEventListener('pointerleave', () => cur.classList.remove('on'));
document.addEventListener('pointerover', e => cur.classList.toggle('big', !!e.target.closest('a,button')));
function bindHover() {
  $$('.door,.card,.course').forEach(c => {
    if (c.dataset.hv) return; c.dataset.hv = 1;
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', (e.clientX - r.left) / r.width * 100 + '%'); c.style.setProperty('--y', (e.clientY - r.top) / r.height * 100 + '%'); });
  });
}

/* ---------- arranque ---------- */
$('#year').textContent = new Date().getFullYear();
(async () => {
  const C = merge(await Promise.race([remoteContent(), new Promise(r => setTimeout(() => r({}), 2500))]));
  fill(C);
  bindHover();
  show(location.hash.slice(1));
  document.body.classList.remove('cargando');
  courses();
})();
}
