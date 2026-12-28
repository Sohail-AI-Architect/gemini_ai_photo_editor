import { defineConfig, loadEnv, type PreviewServer, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import edit from './api/edit.mjs';

function addRoute(server: ViteDevServer | PreviewServer) {
  server.middlewares.use('/api/edit', (req, res) => { void edit(req, res); });
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'GEMINI_');
  process.env.GEMINI_API_KEY ||= env.GEMINI_API_KEY || '';
  return {
    server: { port: 3000, host: '127.0.0.1' },
    plugins: [react(), {
      name: 'local-image-api',
      configureServer: addRoute,
      configurePreviewServer: addRoute,
    }],
  };
});
