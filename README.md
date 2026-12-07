# Edward Jr. Kasongo - Portfolio & ED MEDIA PRO CMS

Full-stack software engineering and creative design portfolio built with modular HTML5, CSS3, ES Modules, and Vercel Serverless Functions.

## Architecture Overview

- `index.html`: Semantic portfolio shell & mount points
- `admin.html`: Token-protected project manager at `/admin`
- `package.json`: ES Module configuration (`"type": "module"`)
- `vercel.json`: Serverless rewrites & security headers
- `api/chat.js`: Rate-limited Gemini AI Assistant endpoint
- `api/projects.js`: Public project reads and authenticated project management
- `public/`: Static assets (CV PDF, `favicon.svg`, `og-banner.png`)
- `src/`: Modular CSS, ES Modules, project data, and media assets

## Local Development

1. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` and `ADMIN_SECRET_TOKEN`.
2. Static frontend preview: `npx serve .`
3. Full serverless testing (`/api/chat` and `/api/projects`): `npx vercel dev --listen 3001`

## Managing portfolio projects

- Open `/admin` on the deployed site and enter the value of `ADMIN_SECRET_TOKEN`.
- Add a project, edit any existing project, or remove a project. Changes publish to the portfolio immediately.
- Connect a Redis REST store (such as Upstash) to the Vercel project and configure `KV_REST_API_URL` and `KV_REST_API_TOKEN`. The admin page disables saves until persistent storage is connected, so changes cannot be silently lost when a serverless instance restarts.
- Set `ADMIN_SECRET_TOKEN`, `KV_REST_API_URL`, and `KV_REST_API_TOKEN` for Production in Vercel, then redeploy after changing environment variables.
- Static project records remain in `src/data/projects.js` as a fallback. Admin edits are stored as overrides, so they do not require a code deployment.
