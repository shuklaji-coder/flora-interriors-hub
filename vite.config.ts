import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { createHiggsfieldMiddleware } from './server/higgsfieldProxy.mjs';
import { createShopBackendMiddleware } from './server/shopBackendMiddleware.mjs';

export default defineConfig(({ mode }) => {
  const getEnv = () => loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      {
        name: 'higgsfield-api-proxy',
        configureServer(server) {
          server.middlewares.use(createHiggsfieldMiddleware(getEnv));
          server.middlewares.use(createShopBackendMiddleware(getEnv));
        },
        configurePreviewServer(server) {
          server.middlewares.use(createHiggsfieldMiddleware(getEnv));
          server.middlewares.use(createShopBackendMiddleware(getEnv));
        },
      },
    ],
    build: {
      target: 'esnext',
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'zustand'],
            firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/storage'],
            motion: ['framer-motion', 'gsap', 'lenis'],
          },
        },
      },
    },
  };
});
