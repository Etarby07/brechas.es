import { existsSync, readFileSync } from 'node:fs'

/** @type {{accountId?:string,namespace?:string,zona?:string,regla?:string}} */
export const config = existsSync('config.local.json')
  ? JSON.parse(readFileSync('config.local.json', 'utf8'))
  : {}
