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
