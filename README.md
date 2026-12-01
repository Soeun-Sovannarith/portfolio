# Rith — portfolio

Personal site of Soeun Sovannarith: resilient Spring microservice backends, local LLMs, RAG and agents.

Built with React, Vite and three.js.

```bash
pnpm install
pnpm dev      # local development
pnpm build    # production build in dist/
pnpm publish:pages   # build and publish to GitHub Pages
```

Live at https://soeun-sovannarith.github.io/portfolio/

To publish a new version, run `pnpm publish:pages`. It builds the site and pushes `dist/` to the `gh-pages` branch, which GitHub Pages serves.

- 3D hero scene: `src/stage/dev3d.js`
- Skills, projects and links: `src/data/content.js`
- The cat and its answers: `src/assistant/`
