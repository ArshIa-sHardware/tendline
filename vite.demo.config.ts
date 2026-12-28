import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
export default defineConfig({
  root: 'demo',
  plugins: [react(), viteSingleFile()],
  define: { 'import.meta.env.VITE_DEMO_ONLY': 'true' },
  build: { outDir: '../dist-demo', emptyOutDir: true },
});
