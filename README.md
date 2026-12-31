# BAZA VERO website

To view: double-click `OPEN-SITE.html` (keep the `public` folder beside it).
To edit: `npm install`, `npm run dev`. After edits, `npm run build` refreshes `OPEN-SITE.html`.

- `index.html`: page head, fonts, colour tokens, base CSS
- `main.tsx`: all components, data and behaviour (search for `=====` to jump between sections)
- `public/images/`: `products/`, `brand/`, `editorial/`
- `package.json`, `vite.config.ts`, `tsconfig.json`: build setup

## Deploy to GitHub Pages

1. Open the repository on GitHub.
2. Go to **Settings > Pages**.
3. Under **Build and deployment**, select **GitHub Actions**.
4. Push to `main` or run **Deploy to GitHub Pages** from the Actions tab.

The included workflow builds the Vite app and publishes `dist` to GitHub Pages.

## Copy rule
Write headlines and descriptions as complete, properly structured sentences. Do not use slogan fragments such as “Put it on. Go.” The only exception is the locked tagline, Man Mode On. Buttons and field labels may stay short.
