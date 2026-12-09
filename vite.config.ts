import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    watch: {
      ignored: ['**/*.mp4', '**/*.mov', '**/*.avi', '**/dist/**']
    }
  }
});
