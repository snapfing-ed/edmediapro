# Edward Jr. Kasongo — Modular Portfolio & ED MEDIA PRO CMS

Full-stack developer & creative design portfolio built with zero-framework modular HTML5, CSS3, ES Modules, and Vercel Serverless Functions.

## Architecture Overview

```text
Portfolio-/
├── index.html                   # Semantic portfolio shell & mount points
├── admin.html                   # Token-protected CMS dashboard for ED MEDIA PRO
├── package.json                 # ES Module configuration ("type": "module")
├── vercel.json                  # Serverless & security headers config
├── api/
│   ├── chat.js                  # Gemini AI Resume Assistant endpoint
│   └── projects.js              # Authenticated GET/POST/DELETE CMS endpoint
├── public/                      # Static assets (CV PDF, favicon, og-banner.png)
└── src/
    ├── assets/images/           # Optimized profile & ED MEDIA PRO campaign visuals
    ├── data/                    # Structured ES Module datasets & AI system prompt
    ├── styles/                  # Design tokens, base resets, layout & section CSS
    └── js/                      # Renderers, ambient effects, contact & AI chat widget