import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// relative base so the build works at a project path (GitHub Pages) or a custom domain
export default defineConfig({ base: './', plugins: [react()] })
