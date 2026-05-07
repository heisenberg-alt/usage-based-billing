import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Pages serves project sites under /<repo-name>/. Override with VITE_BASE for custom domains.
const base = process.env.VITE_BASE ?? '/usage-based-billing/';

export default defineConfig({
  base,
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
});
