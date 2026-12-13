import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  envPrefix: 'REACT_APP_',
  base: loadEnv(mode, '.', 'PUBLIC_URL').PUBLIC_URL || '/',
  server: { port: 3000 },
  build: { outDir: 'build' },
}));
