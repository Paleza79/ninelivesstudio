# NineLives Studio

Sitio React + Vite. El código, las imágenes publicadas y las instrucciones para Codex están en este repositorio.

- Repositorio: https://github.com/Paleza79/ninelivesstudio
- Rama de producción: `production-9lives`
- Sitio principal: https://www.ninelivesstudio.com.au
- Vercel: proyecto `ninelivesstudio`, equipo `savethedatesmx-3436s-projects`

## Empezar en otra computadora

Instala Git y Node.js 24 LTS. Autentícate en GitHub con una cuenta que tenga acceso al repositorio privado; iniciar sesión en ChatGPT no concede acceso a GitHub ni descarga archivos.

```sh
git clone --branch production-9lives https://github.com/Paleza79/ninelivesstudio.git
cd ninelivesstudio
npm ci
npm run dev
```

Abre esta carpeta como proyecto en Codex. Codex encontrará `AGENTS.md` con las instrucciones del proyecto. Vite muestra en la terminal la dirección local.

La página pública y el formulario de consultas WhatsApp pueden trabajarse sin credenciales. Para disponibilidad, reservas con base de datos, pagos y administración, configura las variables locales descritas en `.env.example`. No uses credenciales de producción para pruebas que escriban reservas o cobren pagos.

## Variables locales

Copia `.env.example` a `.env.local` y completa únicamente los valores necesarios mediante los accesos autorizados a los servicios. Los archivos `.env.local` no se sincronizan por GitHub. Las variables de producción ya se administran en Vercel.

Las variables con prefijo `VITE_` son visibles en el navegador: nunca pongas claves secretas de Stripe ni claves service-role de Supabase en ellas. La configuración heredada `VITE_ADMIN_PASSWORD` no constituye autenticación segura del servidor.

## Cambiar de computadora

Antes de salir, guarda el trabajo mediante commit y push a la rama de trabajo. En la otra computadora, descarga los cambios antes de continuar. Si la carpeta tiene cambios locales, revísalos antes de actualizar.

```sh
git status
git fetch origin
git switch production-9lives
git pull --ff-only origin production-9lives
npm ci
```

Para trabajo nuevo sin publicar todavía:

```sh
git switch -c codex/nombre-del-cambio
```

## Publicación

Los commits enviados a `production-9lives` disparan el despliegue automático de producción en nuestro Vercel. La rama histórica `main` se conserva, pero no es el sitio actual. Integra cambios revisados en `production-9lives` solo cuando el usuario autorice publicarlos.

```sh
npm run build
git diff --check
```

Comprueba el estado del despliegue en GitHub/Vercel y la página real después del push. No es necesario iniciar sesión en Vercel en cada computadora para publicar mediante GitHub. No hacen falta las carpetas locales de la Mac original ni el ZIP original para ejecutar el sitio publicado.

## Carrusel de Instagram (activación pendiente)

El componente bajo Google Reviews lee `/api/instagram`, una función de Vercel
que consulta las últimas 12 publicaciones con Instagram API with Instagram Login.
La respuesta se almacena en caché durante 15 minutos. Fotos y portadas de reels
enlazan a la publicación original. Si la conexión falla o está sin configurar,
se muestra un enlace al perfil, sin imágenes ficticias.

Antes de activar en producción:

1. En una app de Meta de la empresa, conectar la cuenta profesional
   `ninelivesstudio.au` con el permiso de lectura `instagram_business_basic`.
2. Verificar que el ID obtenido corresponde a esa cuenta y configurar
   `INSTAGRAM_USER_ID` e `INSTAGRAM_ACCESS_TOKEN` como variables **del servidor**
   en Vercel, proyecto `ninelivesstudio`, equipo `savethedatesmx-3436s-projects`.
   No pegar tokens en el chat, el repositorio ni variables `VITE_`.
3. Completar la renovación de tokens antes de dar por terminada la integración:
   los tokens de larga duración caducan a los 60 días. La renovación y su
   almacenamiento persistente todavía no están implementados; no prometer una
   conexión permanente con solo estas dos variables.
4. Probar con la cuenta real, verificar fotos y enlaces en móvil/escritorio,
   comprobar el fallback ante revocación y desplegar cuando esté autorizado.

`npm run dev` sirve el frontend; para ejecutar también la función local utilizar
`vercel dev` con las variables del servidor configuradas localmente. La ruta API
no se sirve con Vite solo. Las pruebas del endpoint usan respuestas simuladas:
`node --test tests/instagram.test.js`.

Documentación oficial:
https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/get-started
https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login

## Vídeo temporal de portada

Desde el 4 de diciembre de 2026, la vista previa usa
`public/videos/hero-temporary-women.mp4` (8 segundos, generado con IA y aprobado
por Laura), con `public/images/hero-temporary-women.jpg` como imagen de carga.
Se reemplazará por un vídeo propio de Laura de 12 segundos cuando esté disponible.
Las rutas se configuran en el componente `Hero` de `src/App.jsx`.

## Estado de integraciones

La disponibilidad actual consulta reservas de Supabase; no lee eventos de Google Calendar. La sincronización de Google Calendar queda pendiente. Instagram sigue sin activar: validar el flujo de autenticación compatible con la app de Meta antes de configurar credenciales; la sección muestra un enlace al perfil cuando no hay publicaciones disponibles.

## Google Calendar → disponibilidad (activación del servidor pendiente)

Configurar GOOGLE_CALENDAR_CLIENT_EMAIL, GOOGLE_CALENDAR_PRIVATE_KEY y GOOGLE_CALENDAR_ID en Vercel, solo servidor. La cuenta técnica necesita lectura del calendario privado de ninelivesstudioau@gmail.com. No incluir claves en Git ni en el frontend.

La API /api/calendar?month=YYYY-MM devuelve solo fecha, horas y espacios afectados, nunca títulos, clientes ni descripciones. Expande recurrencias y interpreta Australia/Melbourne con horario de verano. Los eventos marcados como libres o cancelados no bloquean. Los títulos reconocen Cyclorama/Studio 01, Green/Chroma/Studio 02, Paper/Backdrop/Studio 03, Full Studio/Studio 04 y Upstairs/Studio 05. Full Studio bloquea planta baja, no Upstairs; un título sin espacio reconocible bloquea todos por precaución. Se combinan los bloqueos con Supabase. Si alguna fuente configurada falla, no se anuncia disponibilidad.

Lectura al cargar cada mes o fecha, sin caché HTTP; no modifica eventos de Google. El flujo previo de confirmaciones en Supabase no se despliega con este cambio. No equivale a una transacción de reservas entre ambos sistemas.
