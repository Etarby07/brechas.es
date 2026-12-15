import { config } from './scripts/config.mjs'
import { bindings, defineConfig } from 'cf/config'
export default defineConfig({
  accountId: config.accountId,
  worker: {
    name: 'brechas-es',
    compatibilityDate: '2026-12-10',
    domains: config.zona ? ['brechas.es'] : [],
    workersDev: true,
    observability: { enabled: false },
    assets: { runWorkerFirst: ['/api/*'] },
    env: {
      ASSETS: bindings.assets(),
      AVISOS: bindings.kv({ id: config.namespace }),
      LIMITE: bindings.rateLimit({ namespace: '914327', simple: { limit: 5, period: 60 } }),
    },
  },
})
