import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { localWorkbenchPlugin } from './dev/localWorkbenchPlugin.js'

const siteRoot = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, siteRoot, '')
  Object.assign(globalThis.process.env, env)

  return {
    plugins: [react(), localWorkbenchPlugin({ siteRoot })],
  }
})
