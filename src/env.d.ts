declare module 'cloudflare:workers' {
  export const env: {
    AVISOS: import('@cloudflare/workers-types').KVNamespace
    LIMITE: import('@cloudflare/workers-types').RateLimit
  }
}
