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

## App instalable

La web incluye `public/manifest.webmanifest`, iconos PNG derivados del favicon,
y un control de instalación al pie de la página. En iOS se instala desde
Compartir → Añadir a pantalla de inicio. En Chrome compatible aparece el botón
cuando el navegador ofrece la instalación. No requiere una cuenta de tienda.

El service worker se registra solo en producción y almacena únicamente la
página de desconexión y su icono. No guarda precios, formularios, respuestas de
API ni pagos. Para probarlo localmente: `npm run build` y `npm run preview`.
La app necesita conexión para sus funciones normales.

## Despliegue

Los commits enviados a `production-9lives` disparan el despliegue automático de producción en nuestro Vercel. La rama histórica `main` se conserva, pero no es el sitio actual. Integra cambios revisados en `production-9lives` solo cuando el usuario autorice publicarlos.

```sh
npm run build
git diff --check
```

Comprueba el estado del despliegue en GitHub/Vercel y la página real después del push. No es necesario iniciar sesión en Vercel en cada computadora para publicar mediante GitHub. No hacen falta las carpetas locales de la Mac original ni el ZIP original para ejecutar el sitio publicado.

## Carrusel de Instagram

La función /api/instagram consulta hasta 12 publicaciones de @ninelivesstudio.au
mediante Unified Login y graph.facebook.com. La caché dura 15 minutos.
Si falla, el carrusel muestra el enlace al perfil.

En Meta, usar NineLives Website Feed con instagram_basic. Guardar el ID de
Instagram y el token de usuario del sistema como INSTAGRAM_USER_ID e
INSTAGRAM_ACCESS_TOKEN en producción en Vercel. Si se revoca el acceso,
renovarlo y volver a desplegar. Nunca usar el prefijo VITE_ para el token.

https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/

## Vídeo temporal de portada

Desde el 4 de diciembre de 2026, la vista previa usa
`public/videos/hero-temporary-women.mp4` (8 segundos, generado con IA y aprobado
por Laura), con `public/images/hero-temporary-women.jpg` como imagen de carga.
Se reemplazará por un vídeo propio de Laura de 12 segundos cuando esté disponible.
Las rutas se configuran en el componente `Hero` de `src/App.jsx`.

## Estado de integraciones

La disponibilidad actual consulta reservas de Supabase; no lee eventos de Google Calendar. La sincronización de Google Calendar queda pendiente.
