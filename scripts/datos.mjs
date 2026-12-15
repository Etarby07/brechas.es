// Aplica las migraciones pendientes a la base de datos local o, con --remoto, a la de producción.
import { spawnSync } from 'node:child_process'
import { config } from './config.mjs'

const remoto = process.argv.includes('--remoto')
const argumentos = ['exec', 'cf', 'd1', 'migrations', 'apply', config.baseDatos]
if (!remoto) argumentos.push('--local')
console.log('Base de datos ' + (remoto ? 'de producción' : 'local'))
process.exitCode = spawnSync('pnpm', argumentos, { stdio: 'inherit' }).status ?? 1
