import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base: the same build works at galenmolk.github.io/bling/ and at robanrud.com.
export default defineConfig({ base: './', plugins: [react()] })
