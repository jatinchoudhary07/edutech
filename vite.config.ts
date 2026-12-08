import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    watch: {
      ignored: ['**/*.mp4', '**/*.mov', '**/*.avi', '**/dist/**']
    }
  }
});
