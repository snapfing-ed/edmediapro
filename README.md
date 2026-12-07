# Edward Jr. Kasongo - Portfolio & ED MEDIA PRO CMS

Full-stack software engineering and creative design portfolio built with modular HTML5, CSS3, ES Modules, and Vercel Serverless Functions.

## Architecture Overview

- `index.html`: Semantic portfolio shell & mount points
- `admin.html`: Token-protected CMS dashboard for ED MEDIA PRO
- `package.json`: ES Module configuration (`"type": "module"`)
- `vercel.json`: Serverless rewrites & security headers
- `api/chat.js`: Rate-limited Gemini AI Assistant endpoint
- `api/projects.js`: Authenticated GET/POST/DELETE CMS endpoint
- `public/`: Static assets (CV PDF, `favicon.svg`, `og-banner.png`)
- `src/`: Modular CSS, ES Modules, project data, and media assets

## Local Development

1. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` and `ADMIN_SECRET_TOKEN` (plus optional `ALLOWED_ORIGIN`).
2. Static frontend preview: `npx serve .`
3. Full serverless testing (`/api/chat` and `/api/projects`): `npx vercel dev --listen 3001`