import { existsSync, readFileSync } from 'node:fs'

/** @type {{accountId?:string,baseDatos:string,namespace?:string,zona?:string,regla?:string,workersDevTemporal?:boolean}} */
export const config = {
  // Identificador simulado: basta para el desarrollo local.
  baseDatos: '00000000-0000-4000-8000-000000000000',
  ...(existsSync('config.local.json') && JSON.parse(readFileSync('config.local.json', 'utf8'))),
}
