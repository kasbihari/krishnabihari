import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// Public portfolio only: every page is prerendered at build time.
// No API routes, auth or per-user data remain, so no server adapter is needed —
// Vercel serves the static `dist/` output from its CDN.
export default defineConfig({
  site: 'https://krishnabihari.vercel.app',
  output: 'static',
  integrations: [react()],

  // Old brand routes — previously handled with an SSR redirect.
  redirects: {
    '/work/veyro-agent': '/#projects',
    '/work/veyxo': '/#projects',
  },

  // Optimized images (sharp): responsive srcsets, modern formats and the
  // built-in responsive styles for every <Image />/<Picture />.
  image: {
    responsiveStyles: true,
    layout: 'constrained',
  },

  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },

  build: {
    inlineStylesheets: 'auto',
  },

  vite: {
    plugins: [tailwindcss()],
  },
});
