// Runs the app's own code through Vite, so the tests don't need any more packages.
import { runnerImport } from 'vite'

const store = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k), clear: () => m.clear() }
}
globalThis.localStorage = store()
globalThis.sessionStorage = store()
globalThis.window = globalThis

/** `files` is { name: 'src/…' }. They load together, so they share modules like in the app. */
export async function load(files, env = {}) {
  const id = 'virtual:tests'
  const code = Object.entries(files).map(([name, f]) => `export * as ${name} from '/${f}'`).join('\n')
  const { module } = await runnerImport(id, {
    configFile: false,
    envFile: false,
    logLevel: 'error',
    define: Object.fromEntries(Object.entries(env).map(([k, v]) => [`import.meta.env.${k}`, JSON.stringify(v)])),
    plugins: [{ name: 'tests', resolveId: (s) => (s === id ? '\0' + id : null), load: (s) => (s === '\0' + id ? code : null) }],
  })
  return module
}
