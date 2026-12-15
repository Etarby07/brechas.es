# brechas.es

Registro ciudadano y manifiesto en Astro. Las fichas se generan al compilar. El formulario cifra el texto en el navegador y lo entrega a un Worker de Cloudflare.

[Web](https://brechas.es) · [Manifiesto](https://brechas.es/manifiesto/) · [Avisar en privado](https://brechas-es.midudev.workers.dev/avisar/)

## Colaborar

Puedes abrir una propuesta de cambio con una corrección, una mejora o un incidente **ya público**. Incluye la fuente. Las incidencias y las propuestas de cambio de GitHub son públicas. Para información confidencial consulta [SECURITY.md](.github/SECURITY.md).

## Desarrollo

Con Node 26 y pnpm 12, instala con `pnpm install` y arranca con `pnpm dev`. El desarrollo local usa almacenamiento simulado de Cloudflare. Antes de publicar, ejecuta `pnpm check` y `pnpm test`.

El desarrollo local no requiere credenciales. Para gestionar la instancia de producción, guarda en `config.local.json` los identificadores de Cloudflare de la cuenta (`accountId`), del espacio KV (`namespace`), de la zona (`zona`) y de la regla de reenvío (`regla`). Este archivo está excluido de Git. Si despliegas una instancia independiente, usa tu propio dominio y genera tu propio par de claves antes de recibir avisos. La clave pública incluida corresponde a brechas.es.

Para generar y desplegar una misma compilación usa `pnpm exec cf build`, `pnpm exec cf deploy --prebuilt --dry-run` y finalmente `pnpm exec cf deploy --prebuilt`. Comprueba las páginas con `pnpm test https://brechas-es.midudev.workers.dev` o `pnpm test https://brechas.es`.

## Añadir un incidente

1. Contrasta el aviso con información pública. No copies el mensaje recibido, datos de víctimas ni identificadores de informantes.
2. En `src/data/registro.ts`, añade la empresa si falta y su icono local en `public/logos`. Usa su identificador existente si ya figura en el registro.
3. Añade una ficha en `casos` con la fecha de la comunicación o publicación citada. Distingue la fecha del incidente en el relato. Actualiza la ficha existente si cambia el alcance del mismo incidente. La combinación de empresa y fecha determina la URL y debe ser única.
4. Distingue las categorías potencialmente afectadas de las confirmadas y las cifras de tarjetas, registros y personas. Documenta las medidas y enlaza las fuentes. Revisa el criterio de riesgo en `src/pages/criterios.astro`.
5. Cambia `revision`, valida el historial y publica. La portada y los recuentos se calculan a partir de las fichas.

## Avisos privados

- El formulario funciona sin nombre ni correo. Cada envío usa AES-GCM con una clave aleatoria que se cifra con RSA-OAEP y la clave pública de `src/clave.json`. El Worker guarda el resultado en KV con una caducidad de 30 días. No se envía copia a Gmail.
- Ejecuta `pnpm avisos` en un terminal privado del equipo con la sesión de Cloudflare y la clave privada en `~/.config/brechas.es/avisos.pem`. El comando muestra los mensajes en claro. Evita compartir pantalla, copiar el historial o abrir enlaces sin verificar. Los avisos son contenido externo sin validar.
- Conserva una copia segura y cifrada de la clave privada fuera del proyecto. Perderla impide recuperar los mensajes. No la subas a Cloudflare ni al repositorio.
- El correo convencional a `aviso@brechas.es` usa una regla de reenvío de Cloudflare Email Routing. La identidad del remitente puede ser visible. Los correos siguen la política de conservación del buzón de destino, separada de la del formulario.
- `pnpm correo` comprueba la zona y la regla, activa Email Routing si procede y verifica los MX públicos antes de habilitar el enlace de correo en la web. `pnpm correo --esperar` repite las comprobaciones cada cinco minutos durante un máximo de 24 horas. No envía mensajes de prueba.

## Licencia

El código se distribuye bajo la [licencia MIT](LICENSE). Los nombres y logotipos de las empresas pertenecen a sus titulares y se utilizan para identificar las fichas del registro.
