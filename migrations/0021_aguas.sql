-- Ataques a Aqualia en Lleida (2023) y a Acosol (2026), dos empresas de aguas.
INSERT INTO empresas (id, nombre, sector) VALUES
  ('acosol', 'Acosol', 'Energía'),
  ('aqualia', 'Aqualia', 'Energía');

UPDATE empresas SET publica = 'empresa' WHERE id = 'acosol';
UPDATE empresas SET gran_empresa = 1 WHERE id = 'aqualia';

INSERT INTO brechas (empresa, fecha, riesgo, resumen, titulo, hechos, datos, respuesta, consejo, revision) VALUES
  ('aqualia', '2023-06-27', 'Alto', 'DNI y cuenta bancaria en Lleida', 'Ataque a Aqualia que pudo exponer datos de los clientes del agua de Lleida', 'Un programa de secuestro de datos atacó los servidores de Aqualia, la empresa que gestiona el agua de Lleida. La empresa lo comunicó al Ayuntamiento el 30 de mayo de 2023 y este avisó a los vecinos el 27 de junio. No había pruebas de que alguien hubiera visto los datos, pero el Ayuntamiento lo consideraba posible.', 'En el peor de los casos, nombre, número de documento, fecha de nacimiento, datos de contacto y cuenta bancaria de los clientes del agua de Lleida.', 'Recuperó los datos en las primeras horas sin cortes del servicio, avisó a las agencias de protección de datos española y catalana y vigilaba si aparecían publicados.', 'Si tenías contratada el agua en Lleida en 2023, revisa los cargos de tu cuenta y desconfía de quien te pida datos en nombre de Aqualia. Puedes preguntar en protecciondatos@aqualia.es.', '2026-12-15'),
  ('acosol', '2026-07-03', 'Alto', 'DNI, contrato y posible IBAN', 'Ciberataque a Acosol, la empresa pública de aguas de la Costa del Sol', 'El 28 de junio de 2026, Acosol detectó un ataque que dejó sin servicio parte de sus sistemas. El 3 de julio avisó a sus abonados de que sus datos podían haber quedado expuestos. La investigación seguía abierta.', 'Datos identificativos y de contacto, DNI y datos del contrato de algunos clientes. También podría incluir el IBAN.', 'Contuvo el ataque, publicó un aviso y lo comunicó a las autoridades, entre ellas el Consejo de Transparencia y Protección de Datos de Andalucía. No le constaba ningún uso fraudulento.', 'Si eres abonado de Acosol, revisa los cargos de tu cuenta y no des datos ni hagas pagos por llamadas, correos o mensajes inesperados. Puedes preguntar en dpo@acosol.es.', '2026-12-15');

INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES
  ('aqualia', '2023-06-27', 1, 'Ayuntamiento de Lleida · Comunicado', 'https://www.paeria.cat/es/actualidad/noticias/comunicacion-preventiva-de-un-incidente-de-seguridad-de-datos-personales-sufrido-por-aqualia'),
  ('aqualia', '2023-06-27', 2, 'Segre', 'https://www.segre.com/es/lleida/230628/un-ciberataque-la-empresa-del-servicio-agua-lleida-compromete-datos-personales_212022.html'),
  ('acosol', '2026-07-03', 1, 'Acosol · Comunicado del 3 de julio de 2026', 'https://www.acosol.es/incidencias/'),
  ('acosol', '2026-07-03', 2, 'Bit Life Media', 'https://bitlifemedia.com/2026/07/acosol-empresa-publica-aguas-costa-del-sol-ciberataque/');
