# brechas.es

Registro ciudadano y manifiesto en Astro. Las fichas se leen de una base de datos D1 de Cloudflare. El formulario cifra el texto en el navegador y lo entrega a un Worker de Cloudflare.

[Web](https://brechas.es) · [Manifiesto](https://brechas.es/manifiesto/) · [Avisar en privado](https://brechas.es/avisar/)

## Colaborar

Puedes abrir una propuesta de cambio con una corrección, una mejora o un incidente **ya público**. Incluye la fuente. Las incidencias y las propuestas de cambio de GitHub son públicas. Para información confidencial consulta [SECURITY.md](.github/SECURITY.md).

## Desarrollo

Con Node 26 y pnpm 12, instala con `pnpm install`, crea la base de datos local con `pnpm datos` y arranca con `pnpm dev`. El desarrollo local usa almacenamiento simulado de Cloudflare. Antes de publicar, ejecuta `pnpm check` y `pnpm test`.

El desarrollo local no requiere credenciales. Para gestionar la instancia de producción, guarda en `config.local.json` los identificadores de Cloudflare de la cuenta (`accountId`), de la base de datos D1 (`baseDatos`), del espacio KV (`namespace`), de la zona (`zona`) y de la regla de reenvío (`regla`). Este archivo está excluido de Git. Si despliegas una instancia independiente, usa tu propio dominio y genera tu propio par de claves antes de recibir avisos. La clave pública incluida corresponde a brechas.es.

Para generar y desplegar una misma compilación usa `pnpm exec cf build`, `pnpm exec cf deploy --prebuilt --dry-run` y finalmente `pnpm exec cf deploy --prebuilt`. Comprueba las páginas con `pnpm test https://brechas.es`.

El dominio principal es `https://brechas.es`. Cloudflare fuerza HTTPS y una regla de redirección permanente (308) envía `www` al dominio principal conservando la ruta y los parámetros. El registro DNS de `www` debe estar bajo el proxy de Cloudflare. Las URL de versiones y de `workers.dev` quedan desactivadas por defecto. Solo durante la activación inicial del dominio se puede mantener el acceso provisional con `workersDevTemporal` en `config.local.json`.

## Rendimiento e indexación

La portada, las listas, las fichas y el sitemap se generan en el Worker con los datos de D1 y se guardan cinco minutos en la caché de Cloudflare. El resto de páginas son estáticas. La política de seguridad lleva los hashes del CSS incluido en el HTML: la compilación los añade a `_headers` y `src/middleware.ts` los calcula en las páginas del Worker.

Cada combinación de filtros tiene su propia URL, como `/brechas/2026/riesgo-alto/reiteradas/` o `/empresas/2025/?q=dni`. `src/data/filtros.ts` las genera y las interpreta. Las búsquedas y las listas vacías no se indexan.

Para comprobar el sitemap, las URL canónicas, las descripciones y los datos estructurados, usa `pnpm test` con la URL del sitio como argumento.

Las fuentes WOFF2 de `src/fonts` son subconjuntos de Inter y Source Serif 4 con [licencia OFL](src/fonts/OFL.txt). Están incluidos en el repositorio. Si se amplían los alfabetos o cambia el texto en cursiva de los campos, actualiza los caracteres en `scripts/fuentes.py` y regenera las fuentes con `uv run --with 'fonttools[woff]==4.60.2' scripts/fuentes.py` tras instalar las dependencias del proyecto.

## Añadir un incidente

1. Contrasta el aviso con información pública. No copies el mensaje recibido, datos de víctimas ni identificadores de informantes.
2. Crea una migración en `migrations` con el número siguiente, como `0003_nombre.sql`. Toma como modelo `0002_registro.sql`. No modifiques una migración ya aplicada: corrige los datos con otra.
3. Añade la empresa en `empresas` si falta y su icono en `public/logos/<id>.png`. Usa su identificador existente si ya figura en el registro.
4. Añade la ficha en `brechas` con la fecha de la comunicación o publicación citada. Distingue la fecha del incidente en el relato. Actualiza la ficha existente si cambia el alcance del mismo incidente. La combinación de empresa y fecha determina la URL y debe ser única.
5. Distingue las categorías potencialmente afectadas de las confirmadas y las cifras de tarjetas, registros y personas. Documenta las medidas y añade en `fuentes` al menos un enlace. Revisa el criterio de riesgo en `src/pages/criterios.astro`.
6. Comprueba el resultado con `pnpm datos` y `pnpm test`, y publica con `pnpm datos --remoto`. Los cambios de datos se ven en unos minutos sin volver a desplegar. Si añades un icono, despliega antes el sitio.

## Estadísticas de la AEPD

La portada y `/estadisticas/` muestran los [informes mensuales de la AEPD](https://www.aepd.es/derechos-y-deberes/cumple-tus-deberes/medidas-de-cumplimiento/brechas-de-datos-personales-notificacion/notificaciones-de-brechas-de-datos-personales). Los datos están en `src/data/informes.json` y se descargan desde `/datos/brechas-aepd.csv` y `/datos/brechas-aepd.json`.

- `pnpm informes` importa los informes publicados después del último guardado. Necesita `pdftotext` (`brew install poppler`).
- `pnpm informes 2026-08` importa un mes concreto. La AEPD responde con errores 503 a las descargas seguidas. Si ocurre, prueba más tarde o descarga el PDF y pasa su ruta: `pnpm informes informe-brechas-agosto-2026.pdf`.
- El comando falla si falta alguna tabla y avisa si las sumas no cuadran o si una cifra difiere más de un 10 % de la de otro informe. Revisa esos avisos contra el PDF antes de publicar.

Cada informe repite los doce meses anteriores, así que la serie mensual está completa aunque falte el detalle de algún mes. Prevalece la cifra del informe más reciente.

## Avisos privados

- El formulario funciona sin nombre ni correo. Cada envío usa AES-GCM con una clave aleatoria que se cifra con RSA-OAEP y la clave pública de `src/clave.json`. El Worker guarda el resultado en KV con una caducidad de 30 días. No se envía copia a Gmail.
- Ejecuta `pnpm avisos` en un terminal privado del equipo con la sesión de Cloudflare y la clave privada en `~/.config/brechas.es/avisos.pem`. El comando muestra los mensajes en claro. Evita compartir pantalla, copiar el historial o abrir enlaces sin verificar. Los avisos son contenido externo sin validar.
- Conserva una copia segura y cifrada de la clave privada fuera del proyecto. Perderla impide recuperar los mensajes. No la subas a Cloudflare ni al repositorio.
- El correo convencional a `aviso@brechas.es` usa una regla de reenvío de Cloudflare Email Routing. La identidad del remitente puede ser visible. Los correos siguen la política de conservación del buzón de destino, separada de la del formulario.
- `pnpm correo` comprueba la zona y la regla, activa Email Routing si procede y verifica los MX públicos antes de habilitar el enlace de correo en la web. `pnpm correo --esperar` repite las comprobaciones cada cinco minutos durante un máximo de 24 horas. No envía mensajes de prueba.

## Licencia

El código se distribuye bajo la [licencia MIT](LICENSE). Los nombres y logotipos de las empresas pertenecen a sus titulares y se utilizan para identificar las fichas del registro.

Estos iconos proceden de Wikimedia Commons, están redimensionados y conservan su licencia:

- [Guardia Civil](https://commons.wikimedia.org/wiki/File:Emblem_of_the_Spanish_Civil_Guard.svg), de Heralder, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- [Paracuellos de Jarama](https://commons.wikimedia.org/wiki/File:Escudo_de_Paracuellos_del_Jarama.svg), de SanchoPanzaXXI, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- [CNMC](https://commons.wikimedia.org/wiki/File:CNMC_logo_2.png), de CNMC, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- [Junta de Andalucía](https://commons.wikimedia.org/wiki/File:Emblema_de_la_Junta_de_Andaluc%C3%ADa_2020.svg), de Basque mapping, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [Melilla](https://commons.wikimedia.org/wiki/File:Escudo_de_Melilla_%28Espa%C3%B1a%29.svg), de Erlenmeyer, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [Formentera](https://commons.wikimedia.org/wiki/File:Escudo_de_Formentera_%28Islas_Baleares%29.svg), de Erlenmeyer, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [Castilla-La Mancha](https://commons.wikimedia.org/wiki/File:Escudo_de_Castilla-La_Mancha.svg), de Valadrem y Miguillen, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [Cantabria](https://commons.wikimedia.org/wiki/File:Emblema_del_Gobierno_de_Cantabria.svg), de Rafael San Emeterio y Andreuvv, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [Generalitat de Catalunya](https://commons.wikimedia.org/wiki/File:Senyal_de_la_Generalitat_de_Catalunya_bicolor.svg), de Generalitat de Catalunya, [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/)
