-- Los avisos a viajeros y a la plantilla de Renfe son del mismo ataque, detectado el 24 de septiembre de 2026.
UPDATE brechas
SET riesgo = 'Muy alto',
  resumen = 'DNI, viajes y aptitud médica',
  titulo = 'Acceso a datos de viajeros y de la plantilla de Renfe',
  hechos = 'Renfe detectó el 24 de septiembre de 2026 un acceso no autorizado a sus sistemas. La primera información pública mencionaba nombres y correos de clientes. El aviso posterior a viajeros incluyó los sistemas de venta de billetes y amplió las categorías que podrían estar afectadas. En octubre, un correo interno que publicó The Objective reconoció que el ataque alcanzó también datos de la plantilla. Después, el sindicato ALFERRO informó de que la empresa había admitido una extracción más amplia. No se difundió el número de trabajadores afectados.',
  datos = 'De los viajeros, datos de identidad y contacto, billetes y trayectos. Renfe incluye entre los posibles datos expuestos el DNI o NIE y contraseñas protegidas criptográficamente. De la plantilla, la empresa citó nombre, matrícula, NIF, fecha de nacimiento, correo profesional, categoría y área de trabajo. ALFERRO añade domicilio, número de la Seguridad Social, teléfono, resultados de aptitud psicofísica y pruebas de alcohol y drogas.',
  respuesta = 'Renfe limitó el acceso, reforzó la vigilancia e inició una investigación forense. Lo comunicó a la AEPD, al Centro Criptológico Nacional y a la Guardia Civil. Para consultas de viajeros habilitó dpdviajeros@renfe.es. El sindicato también acudió a la AEPD.',
  consejo = 'Cambia la contraseña de Renfe y la de cualquier cuenta donde la hayas reutilizado. Comprueba los supuestos reembolsos de billetes en la aplicación oficial. Si trabajas o trabajaste en Renfe, desconfía de mensajes que citen tu matrícula o tu categoría y confirma cualquier trámite laboral por los canales internos.',
  revision = '2026-12-15'
WHERE empresa = 'renfe' AND fecha = '2026-09-25';

UPDATE fuentes SET fecha = '2026-09-25', orden = orden + 2
WHERE empresa = 'renfe' AND fecha = '2026-10-03';

DELETE FROM brechas WHERE empresa = 'renfe' AND fecha = '2026-10-03';
