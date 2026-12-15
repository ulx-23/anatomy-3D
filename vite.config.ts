import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  json: {
    stringify: true,
  },
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      maxParallelFileOps: 4,
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three') || id.includes('node_modules\\three')) return 'vendor-three';
          if (id.includes('@react-three/')) return 'vendor-r3f';
          if (id.includes('node_modules/react') || id.includes('node_modules\\react')) return 'vendor-react';
          if (id.includes('femaleOrgans.json')) return 'data-female-organs';
          if (id.includes('organs.json')) return 'data-male-organs';
        },
      },
    },
  },
})
