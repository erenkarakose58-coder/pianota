import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // three.js ayrı dosyada: uygulama kodu değişince tarayıcı onu yeniden indirmez
    rollupOptions: { output: { manualChunks: { three: ['three'] } } },
    chunkSizeWarningLimit: 800,
  },
});
