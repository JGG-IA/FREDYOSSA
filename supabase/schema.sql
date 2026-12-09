-- =====================================================================
--  ACADEMIA ICTUS · Base de datos
--  Pega todo este archivo en Supabase > SQL Editor > New query > Run.
--  Se puede volver a ejecutar sin perder datos.
-- =====================================================================

-- ---------- Tablas ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users on delete cascade,
  email       text unique,
  full_name   text default '',
  is_admin    boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists public.courses (
  id          text primary key,                 -- ej: 'sinapsia' (va en la dirección del curso)
  title       text not null,
  description text default '',
  cover       text default '',                  -- nombre de imagen en /img o dirección completa
  position    int  not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists public.modules (
  id          uuid primary key default gen_random_uuid(),
  course_id   text not null references public.courses on delete cascade,
  position    int  not null default 1,
  title       text not null,
  description text default '',
  provider    text not null default 'youtube' check (provider in ('youtube','vimeo')),
  video_id    text not null,
  created_at  timestamptz not null default now()
);
create index if not exists modules_course_idx on public.modules(course_id, position);

create table if not exists public.enrollments (
  user_id     uuid not null references public.profiles on delete cascade,
  course_id   text not null references public.courses  on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, course_id)
);

create table if not exists public.progress (
  user_id      uuid not null default auth.uid() references public.profiles on delete cascade,
  module_id    uuid not null references public.modules on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, module_id)
);

-- ---------- Funciones ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

-- crea el perfil automáticamente cuando se crea un usuario
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- perfiles de usuarios que ya existían antes de correr este archivo
insert into public.profiles (id, email)
select id, email from auth.users on conflict (id) do nothing;

-- ---------- Seguridad (cada alumno solo ve lo suyo) ----------
alter table public.profiles    enable row level security;
alter table public.courses     enable row level security;
alter table public.modules     enable row level security;
alter table public.enrollments enable row level security;
alter table public.progress    enable row level security;

drop policy if exists "ver perfil propio"      on public.profiles;
drop policy if exists "admin perfiles"         on public.profiles;
create policy "ver perfil propio" on public.profiles for select to authenticated using (id = auth.uid());
create policy "admin perfiles"    on public.profiles for all    to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "ver cursos publicados"  on public.courses;
drop policy if exists "admin cursos"           on public.courses;
-- los cursos publicados se muestran en la página de ICTUS (los videos no: esos están en "modules")
create policy "ver cursos publicados" on public.courses for select to anon, authenticated using (published);
create policy "admin cursos"          on public.courses for all    to authenticated using (public.is_admin()) with check (public.is_admin());

-- los videos solo los ve quien está inscrito en el curso
drop policy if exists "ver modulos inscrito"   on public.modules;
drop policy if exists "admin modulos"          on public.modules;
create policy "ver modulos inscrito" on public.modules for select to authenticated using (
  exists (select 1 from public.enrollments e where e.course_id = modules.course_id and e.user_id = auth.uid()));
create policy "admin modulos"        on public.modules for all    to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "ver inscripciones propias" on public.enrollments;
drop policy if exists "admin inscripciones"       on public.enrollments;
create policy "ver inscripciones propias" on public.enrollments for select to authenticated using (user_id = auth.uid());
create policy "admin inscripciones"       on public.enrollments for all    to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "ver progreso propio"     on public.progress;
drop policy if exists "marcar progreso propio"  on public.progress;
drop policy if exists "borrar progreso propio"  on public.progress;
drop policy if exists "admin ve progreso"       on public.progress;
create policy "ver progreso propio"    on public.progress for select to authenticated using (user_id = auth.uid());
create policy "marcar progreso propio" on public.progress for insert to authenticated with check (
  user_id = auth.uid() and (public.is_admin() or exists (
    select 1 from public.modules m join public.enrollments e on e.course_id = m.course_id
    where m.id = module_id and e.user_id = auth.uid())));
create policy "borrar progreso propio" on public.progress for delete to authenticated using (user_id = auth.uid());
create policy "admin ve progreso"      on public.progress for select to authenticated using (public.is_admin());

-- ---------- Textos y fotos del sitio (panel "Textos y fotos") ----------
create table if not exists public.site_content (
  id          text primary key,
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);
alter table public.site_content enable row level security;
drop policy if exists "todos leen el sitio"  on public.site_content;
drop policy if exists "admin edita el sitio" on public.site_content;
create policy "todos leen el sitio"  on public.site_content for select to anon, authenticated using (true);
create policy "admin edita el sitio" on public.site_content for all    to authenticated using (public.is_admin()) with check (public.is_admin());
insert into public.site_content (id) values ('sitio') on conflict (id) do nothing;

-- carpeta pública para las fotos que se suben desde el panel
insert into storage.buckets (id, name, public) values ('sitio', 'sitio', true) on conflict (id) do nothing;
drop policy if exists "admin sube fotos"   on storage.objects;
drop policy if exists "admin cambia fotos" on storage.objects;
drop policy if exists "admin borra fotos"  on storage.objects;
create policy "admin sube fotos"   on storage.objects for insert to authenticated with check (bucket_id = 'sitio' and public.is_admin());
create policy "admin cambia fotos" on storage.objects for update to authenticated using (bucket_id = 'sitio' and public.is_admin());
create policy "admin borra fotos"  on storage.objects for delete to authenticated using (bucket_id = 'sitio' and public.is_admin());

-- ---------- Primer curso ----------
insert into public.courses (id, title, description, cover, position)
values ('sinapsia', 'Taller SinapsIA', 'Un taller de ICTUS Comunidad Laboral, dictado por Fredy Ossa.', 'sinapsia.webp', 1)
on conflict (id) do nothing;

insert into public.modules (course_id, position, title, provider, video_id)
select 'sinapsia', v.pos, v.title, 'youtube', v.vid
from (values (1, 'Módulo 1', '5l-cFQD8DCE'),
             (2, 'Módulo 2', 'LgF0N7iVMG4'),
             (3, 'Módulo 3', 'BLeeDFqMXBc')) as v(pos, title, vid)
where not exists (select 1 from public.modules m where m.course_id = 'sinapsia' and m.video_id = v.vid);

-- ---------- Hacerte administrador ----------
-- Después de crear tu propio usuario (ver LEEME), cambia el correo y ejecuta solo esta línea:
-- update public.profiles set is_admin = true where email = 'TU-CORREO@ejemplo.com';

-- ============================================================
-- Permisos de acceso a las tablas.
-- Los proyectos nuevos de Supabase ya no los dan solos. Las reglas
-- de seguridad (RLS) de arriba siguen decidiendo qué ve cada quien.
-- ============================================================
grant usage on schema public to anon, authenticated;
grant select on public.courses, public.modules, public.site_content to anon;
grant select, insert, update, delete on public.profiles, public.courses, public.modules,
  public.enrollments, public.progress, public.site_content to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
