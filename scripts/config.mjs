import { existsSync, readFileSync } from 'node:fs'

const local = existsSync('config.local.json')
  ? JSON.parse(readFileSync('config.local.json', 'utf8'))
  : {}
// Workers Builds recibe los identificadores como secretos de compilación, nunca en el cliente.
const { BRECHAS_DB_ID, BRECHAS_KV_ID, BRECHAS_ZONE_ID, BRECHAS_ACCOUNT_ID } = process.env
const remoto = process.env.WORKERS_CI === '1' || !!BRECHAS_DB_ID
if (remoto && !(BRECHAS_DB_ID && BRECHAS_KV_ID && BRECHAS_ZONE_ID && BRECHAS_ACCOUNT_ID)) {
  throw new Error('Faltan identificadores de producción en Workers Builds')
}

/** @type {{accountId?:string,baseDatos:string,namespace?:string,zona?:string,regla?:string,workersDevTemporal?:boolean}} */
export const config = remoto
  ? {
      accountId: BRECHAS_ACCOUNT_ID,
      baseDatos: BRECHAS_DB_ID,
      namespace: BRECHAS_KV_ID,
      zona: BRECHAS_ZONE_ID,
    }
  : { baseDatos: '00000000-0000-4000-8000-000000000000', ...local }
