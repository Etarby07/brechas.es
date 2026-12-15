-- Aviso de Lemmon a sus clientes del 18 de junio de 2026 por un posible acceso a su base de datos.
INSERT INTO empresas (id, nombre, sector) VALUES
  ('lemmon', 'Lemmon', 'Telecomunicaciones');

INSERT INTO brechas (empresa, fecha, riesgo, resumen, titulo, hechos, datos, respuesta, consejo, revision) VALUES
  ('lemmon', '2026-06-18', 'Alto', 'Nombre, teléfono y DNI', 'Posible acceso a la base de datos de clientes de Lemmon', 'Lemmon, un operador móvil de Elche, avisó por correo el 18 de junio de 2026 a clientes y antiguos clientes de un posible acceso a su base de datos. El mensaje no decía qué datos eran. Días después, alguien puso a la venta 24.000 registros que atribuía a la empresa.', 'Nombre, teléfono y DNI, según respondió Lemmon a un cliente. El vendedor dice tener también el número de la tarjeta SIM (ICCID) y el código PUK, algo que la empresa no ha confirmado.', 'Lo comunicó a las autoridades y recomendó desconfiar de los mensajes que parecieran suyos. Dijo que no todos los clientes tenían por qué estar afectados.', 'Si eres o fuiste cliente y te quedas sin cobertura de repente, llama a tu operador: alguien puede haber duplicado tu tarjeta SIM.', '2026-12-15');

INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES
  ('lemmon', '2026-06-18', 1, 'BandaAncha · Correo de Lemmon a los clientes', 'https://bandaancha.eu/foros/filtracion-lemmon-1760309'),
  ('lemmon', '2026-06-18', 2, 'Roams · Datos a la venta', 'https://roams.es/actualidad/alarmas-seguridad/brecha-datos-lemmon-240000-clientes-iccid-puk-informacion-personal/'),
  ('lemmon', '2026-06-18', 3, 'Escudo Digital · Anuncio del vendedor', 'https://www.escudodigital.com/ciberseguridad/lemmon-omv-brecha-datos-ciberataque.html');
