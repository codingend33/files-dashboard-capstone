/* eslint-disable @typescript-eslint/naming-convention */
import { defineConfig, loadEnv, UserConfigExport } from 'vite';
import react from '@vitejs/plugin-react';
import viteTsconfigPaths from 'vite-tsconfig-paths';

// https://vitejs.dev/config/
const config = ({ mode }): UserConfigExport => {
  process.env = { ...process.env, ...loadEnv(mode, process.cwd()) };

  return defineConfig({
    plugins: [
      react(),
      viteTsconfigPaths(),
    ],
    server: {
      port: parseInt(process.env.PORT || '3333', 10),
      open: true,
      host: true,
      proxy: process.env.VITE_ENV === 'local' ? {
        '/api': {
          target: process.env.VITE_BASE_URL,
          changeOrigin: true,
          rewrite: (path): string => path.replace(/^\/api/, ''),
        },
      } : undefined,
    },
    build: {
      outDir: 'build',
    },
    ...process.env.VITE_ENV === 'local' ? {
      define: {
        global: {},
      },
    } : {},
  });
};

export default config;