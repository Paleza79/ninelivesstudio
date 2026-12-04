# NineLives Studio — instructions for Codex

## Project and source of truth
- Repository: https://github.com/Paleza79/ninelivesstudio
- Current production branch: `production-9lives`. The historical `main` branch is not the current website.
- Primary website: https://www.ninelivesstudio.com.au
- The numbered domain redirects to the primary website.
- Vercel team: `savethedatesmx-3436s-projects`; project: `ninelivesstudio`.
- Do not deploy to the former `nine-lives-studio` team or push to the former studio-owned repository.

## Working conventions
- Discuss work with the user in Spanish; all public website content and WhatsApp enquiries must be in English.
- Read README.md for setup. Work from this repository root, regardless of its local path.
- Inspect git status, current branch, remotes and remote updates before making changes. Preserve unrelated changes.
- Start new work from the latest `origin/production-9lives`; use a task branch for changes that are not ready to publish.
- A push to `production-9lives` automatically publishes the live website. Push there only when publication is authorized.
- Run `npm run build` and `git diff --check` before publishing; verify the deployment status and the primary URL afterward.
- Save approved work to GitHub before changing computers. Uncommitted files and local environment settings do not follow the user automatically.
- Never commit `.env` values, service credentials or `.vercel` metadata.
- Do not restore the temporary COPY REVIEW banner unless requested.
- WhatsApp forms prepare enquiries, not confirmed bookings; preserve the selected service, package and relevant details in the English message.

## Code map
- `src/App.jsx`: homepage, studio images, navigation and reviews.
- `src/pages/SessionsPage.jsx`, `src/sessions.css`: photography packages and enquiry form.
- `src/lib/whatsappBooking.js`: services, package prices and WhatsApp message generation.
- `src/main.jsx`: routes; `vercel.json`: deployed route rewrites.
- `public/images/`: tracked website assets.

## CodeGraph
If `.codegraph/` exists, use CodeGraph before searching or reading code to locate or understand symbols. Otherwise skip it; do not index without the user's request.
