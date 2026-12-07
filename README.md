# ED MEDIA PRO Website

React and Vite website for ED MEDIA PRO, with shared layout components and feature-based React pages.

## Architecture

- `src/app/App.jsx`: React route configuration
- `src/app/components/`: Shared header, footer, and layout components
- `src/app/pages/`: Home, Services, Work, About, Contact, and Admin feature pages
- `src/data/`: Projects, services, and skills content
- `src/styles/`: Shared design tokens and page/feature styles
- `src/assets/`: Images and brand assets
- `api/`: Vercel serverless API functions
- `public/`: SEO assets and static public files

## Development

```sh
npm install
npm run dev
```

## Production build

```sh
npm run build
npm run preview
```

## Environment variables

Configure these in Vercel:

- `GEMINI_API_KEY`
- `ADMIN_SECRET_TOKEN`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` for contact email
- `KV_REST_API_URL` and `KV_REST_API_TOKEN` for persistent project storage
