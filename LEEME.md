# Sitio Fredy Ossa + Academia ICTUS

**Sitio publicado:** https://jgg-ia.github.io/FREDYOSSA/  
**Código:** https://github.com/JGG-IA/FREDYOSSA (GitHub Pages, rama `main`). Cada cambio que se sube a GitHub aparece en el sitio en uno o dos minutos.

## Qué hay en esta carpeta

| Carpeta / archivo | Para qué sirve |
|---|---|
| `index.html` | El sitio: Inicio (Fredy Ossa), ICTUS con sus cursos, y Espiritualidad del Trabajo |
| `sitio/` | Estilo, funcionamiento y **textos de fábrica** del sitio (`contenido.js`) |
| `img/` | Fotos y logos |
| `academia/ingresar.html` | Ingreso de alumnos con correo y contraseña |
| `academia/clave.html` | Donde el alumno crea (o cambia) su contraseña |
| `academia/mis-cursos.html` | Los cursos de cada alumno, con su avance |
| `academia/curso.html` | El reproductor del curso, con los módulos y "Marcar como visto" |
| `academia/admin.html` | Panel del equipo: alumnos, cursos y **textos y fotos del sitio** |
| `academia/config.js` | Aquí se pegan los datos de Supabase (paso 3) |
| `supabase/schema.sql` | La base de datos: se pega en Supabase (paso 2) |

Las cuentas, contraseñas y permisos los maneja **Supabase**, un servicio con plan gratuito. Cada alumno solo puede ver los videos de los cursos en los que está inscrito.

---

## Puesta en marcha (una sola vez, unos 20 minutos)

### 1. Crear el proyecto en Supabase
1. Entra a **supabase.com** y crea una cuenta.
2. Elige **New project**, ponle un nombre (por ejemplo `academia-ictus`), una contraseña para la base de datos (guárdala) y la región más cercana (por ejemplo *South America (São Paulo)*).

### 2. Crear la base de datos
1. En el menú de la izquierda abre **SQL Editor** y elige **New query**.
2. Abre `supabase/schema.sql`, copia todo el contenido, pégalo y pulsa **Run**.
   Esto crea las tablas, los permisos, la carpeta de fotos y el **Taller SinapsIA** con sus 3 módulos.
   Si algún día actualizamos este archivo, se puede volver a ejecutar completo: no borra nada.

### 3. Conectar la página con Supabase
1. En Supabase ve a **Project Settings → API**.
2. Copia **Project URL** y la clave **anon public** (si ves la pestaña *Legacy API Keys*, tómala de ahí; empieza por `eyJ`).
3. Pégalas en `academia/config.js`:
   ```js
   supabaseUrl: 'https://xxxxxxxx.supabase.co',
   supabaseAnonKey: 'eyJhbGciOi...'
   ```
   La clave *anon* es pública por diseño. **Nunca** pongas la clave *service_role*.

### 4. Decirle a Supabase cuál es tu sitio
En **Authentication → URL Configuration**:
- **Site URL:** la dirección de tu sitio, por ejemplo `https://fredyossa.com`
- **Redirect URLs:** agrega `https://fredyossa.com/academia/clave.html`
  (para probar en tu computador agrega también `http://localhost:8765/academia/clave.html`)

### 5. Crear tu usuario administrador
1. En **Authentication → Users** pulsa **Add user → Create new user**, escribe tu correo y una contraseña, y marca **Auto Confirm User**.
2. En **SQL Editor** ejecuta esta línea con tu correo:
   ```sql
   update public.profiles set is_admin = true where email = 'tu-correo@ejemplo.com';
   ```
3. Entra a `academia/ingresar.html` con ese correo. Verás el botón **Administrar** arriba.

### 6. Correos (importante)
Supabase envía los correos de invitación y de "olvidé mi contraseña", pero **su servicio gratuito solo deja enviar unos pocos correos por hora**. Para inscribir alumnos en serie:
- En **Authentication → Emails → SMTP Settings** conecta un servicio de correo (Resend, Brevo o el de tu dominio). Tienen planes gratuitos.
- En **Authentication → Emails → Templates** cambia los textos a español. Los que usa la academia son:
  - **Confirm signup** (la invitación a un alumno nuevo). Asunto: `Tu acceso a la Academia ICTUS`. Cuerpo:
    ```html
    <h2>Bienvenido a la Academia ICTUS</h2>
    <p>Ya tienes acceso a tus cursos. Haz clic para crear tu contraseña:</p>
    <p><a href="{{ .ConfirmationURL }}">Crear mi contraseña</a></p>
    ```
  - **Magic Link** (si se vuelve a invitar a alguien). Usa el mismo texto.
  - **Reset Password** ("Reenviar acceso" y "¿Olvidaste tu contraseña?"). Asunto: `Crea una nueva contraseña`. Cuerpo:
    ```html
    <h2>Academia ICTUS</h2>
    <p>Haz clic para crear una nueva contraseña:</p>
    <p><a href="{{ .ConfirmationURL }}">Crear nueva contraseña</a></p>
    ```

### 7. Publicar el sitio
Sube **toda la carpeta** (menos `supabase/`, que no hace falta) a tu hosting: Netlify, Vercel, Hostinger, cPanel, etc.
Con Netlify es lo más fácil: entra a **app.netlify.com/drop** y arrastra la carpeta. Luego conectas tu dominio.

---

## Uso diario (panel **Administrar**)

1. **Agregar alumno:** escribe nombre y correo y pulsa **Enviar invitación**. Al alumno le llega un correo para crear su contraseña.
2. **Inscribirlo:** en la lista de alumnos, haz clic en el curso para activarlo (se pone naranja). Otro clic lo retira.
3. **Reenviar acceso:** si el alumno perdió el correo o olvidó la contraseña.
4. **Cursos:** en la pestaña *Cursos* puedes crear cursos nuevos y agregar módulos pegando el enlace del video de YouTube o Vimeo. Los cursos publicados aparecen solos en la página de ICTUS.
5. **Textos y fotos:** en la pestaña *Textos y fotos* cambias cualquier texto del sitio (presentación de Fredy, lemas, descripciones, pilares, temas, usuarios de Instagram) y las fotos principales. Pulsa **Guardar** en la sección que cambiaste y recarga el sitio para verlo. Las fotos se ajustan de tamaño solas, y el botón *Usar la original* devuelve la foto de fábrica.

Para resaltar palabras en las descripciones, ponlas entre asteriscos: `crecer desde el *ser*`.

Mientras la academia no esté conectada, el sitio muestra los textos de fábrica de `sitio/contenido.js`.

El alumno entra por **ICTUS → Academia** o con el botón **Ingresar** del menú de ICTUS.

---

## Sobre los videos
- Sube los videos a YouTube como **No listados**: no aparecen en búsquedas ni en el canal, pero **quien tenga el enlace exacto sí los puede ver**. La academia nunca le muestra los enlaces a quien no está inscrito, pero un alumno sí podría copiarlo y compartirlo.
- Si quieres más protección, usa **Vimeo** (plan pago) con la opción *"Ocultar de Vimeo"* y *"Solo en dominios específicos"* con tu dominio. Así el video solo se reproduce dentro de tu sitio. El panel acepta enlaces de Vimeo igual que de YouTube.
- Revisa en YouTube Studio que los videos del *Taller SinapsIA* estén como **No listados** (no **Privados**: un video privado no se puede ver dentro de la academia) y que tengan activada la opción **Permitir insertar**.

## Bueno saber
- En el plan gratuito, Supabase **pausa el proyecto si pasa una semana sin uso**. Se reactiva con un clic desde supabase.com. Con alumnos activos no suele pasar.
- Para probar en tu computador, abre una terminal en esta carpeta, ejecuta `python -m http.server 8765` y entra a `http://localhost:8765`.
