import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const STATIC_DIRS = ['css', 'js', 'data', 'assets', 'admin'];

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      // Copies vanilla static portfolio directories into dist/ so both
      // Vite preview builds and GitHub Pages deployments share identical paths.
      {
        name: 'copy-portfolio-static-dirs',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }
          for (const dir of STATIC_DIRS) {
            const srcDir = path.resolve(__dirname, dir);
            const destDir = path.resolve(distDir, dir);
            if (fs.existsSync(srcDir)) {
              fs.cpSync(srcDir, destDir, {recursive: true, force: true});
            }
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        // Keep root index.html vanilla script/stylesheet references untouched.
        input: path.resolve(__dirname, 'index.html'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
