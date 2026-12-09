/* Academia ICTUS · funciones compartidas */
(function () {
  const cfg = window.ACADEMIA || {};
  const ready = !!(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase);
  const sb = ready ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
    auth: { flowType: 'implicit', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  }) : null;

  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pageUrl = name => new URL(name, location.href).href;

  // solo se permite volver a páginas de la academia (evita redirecciones a otros sitios)
  function safeNext(n) { return /^[a-z-]+\.html(\?[\w=&%-]*)?$/.test(n || '') ? n : 'mis-cursos.html'; }

  function notConfigured() {
    const m = $('main') || document.body;
    m.innerHTML = `<div class="notice"><p class="lbl">CONFIGURACIÓN PENDIENTE</p><h2>Falta conectar la academia</h2>
      <p class="lead" style="margin:0">Abre <code>academia/config.js</code> y pega la dirección y la clave pública de tu proyecto de Supabase. Los pasos están en <code>LEEME.md</code>.</p></div>`;
  }

  async function getSession() {
    const { data } = await sb.auth.getSession();
    return data.session;
  }

  // exige sesión; si no hay, manda a ingresar y luego regresa aquí
  async function requireUser() {
    if (!ready) { notConfigured(); throw new Error('sin-config'); }
    const s = await getSession();
    if (!s) {
      const here = location.pathname.split('/').pop() + location.search;
      location.replace('ingresar.html?next=' + encodeURIComponent(here));
      throw new Error('sin-sesion');
    }
    const { data: profile } = await sb.from('profiles').select('*').eq('id', s.user.id).maybeSingle();
    return { user: s.user, profile: profile || { email: s.user.email, full_name: '', is_admin: false } };
  }

  function header(profile, active) {
    const el = $('#top');
    if (!el) return;
    const name = profile.full_name || profile.email || '';
    el.innerHTML = `<div class="wrap">
      <a class="logo" href="../index.html#ictus" aria-label="Volver a ICTUS"><img src="../img/ictus-naranja.webp" alt="ICTUS"></a>
      <nav>
        <a href="mis-cursos.html" class="${active === 'cursos' ? 'on' : ''}">Mis cursos</a>
        ${profile.is_admin ? `<a href="admin.html" class="${active === 'admin' ? 'on' : ''}">Administrar</a>` : ''}
        <span class="who">${esc(name)}</span>
        <button id="logout" type="button">Salir</button>
      </nav></div>`;
    $('#logout').addEventListener('click', async () => { await sb.auth.signOut(); location.href = 'ingresar.html'; });
  }

  let tt;
  function toast(msg, isErr) {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    t.textContent = msg; t.classList.toggle('err', !!isErr); t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3200);
  }

  function cover(c) {
    if (!c) return '../img/fondo-tela.webp';
    if (/^https:\/\//.test(c)) return c;
    return '../img/' + c.replace(/[^\w.-]/g, '');
  }

  // acepta un enlace de YouTube/Vimeo o el código del video
  function parseVideo(input) {
    const s = String(input || '').trim();
    let m;
    if ((m = s.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([\w]+))?(?:\?h=([\w]+))?/))) {
      const h = m[3] || m[2];
      return { provider: 'vimeo', video_id: h ? `${m[1]}?h=${h}` : m[1] };
    }
    if ((m = s.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/))) return { provider: 'youtube', video_id: m[1] };
    if (/^[\w-]{11}$/.test(s)) return { provider: 'youtube', video_id: s };
    if (/^\d+(\?h=\w+)?$/.test(s)) return { provider: 'vimeo', video_id: s };
    return null;
  }

  function embedUrl(mod) {
    if (mod.provider === 'vimeo') {
      const [id, q] = String(mod.video_id).split('?');
      const h = q && q.startsWith('h=') ? '&' + q : '';
      return `https://player.vimeo.com/video/${encodeURIComponent(id)}?dnt=1${h}`;
    }
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(mod.video_id)}?rel=0&modestbranding=1`;
  }

  function friendlyError(e) {
    const m = (e && (e.message || e.error_description)) || String(e);
    if (/Invalid login credentials/i.test(m)) return 'Correo o contraseña incorrectos.';
    if (/Email not confirmed/i.test(m)) return 'Aún no has activado tu cuenta. Revisa el correo de invitación.';
    if (/rate limit|too many/i.test(m)) return 'Se enviaron demasiados correos seguidos. Espera unos minutos e inténtalo de nuevo.';
    if (/Password should be at least/i.test(m)) return 'La contraseña es muy corta.';
    if (/same.*password|different from the old/i.test(m)) return 'La nueva contraseña debe ser distinta a la anterior.';
    if (/Failed to fetch|NetworkError/i.test(m)) return 'No hay conexión con el servidor. Revisa tu internet.';
    return m;
  }

  window.A = { sb, ready, $, esc, pageUrl, safeNext, notConfigured, getSession, requireUser, header, toast, cover, parseVideo, embedUrl, friendlyError };
})();
