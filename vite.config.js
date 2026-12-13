import studioBuild from './studioBuild.js'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react(), studioBuild()],
  server: {
    historyApiFallback: true,
  },
})
