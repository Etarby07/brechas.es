-- Ciberataque a Nuek, la filial de pagos de Indra, del 15 de diciembre de 2026. La investigación sigue abierta.
-- Nuek no lleva gran_empresa: los más de 1.000 millones son de Indra, no suyos.
INSERT INTO empresas (id, nombre, sector, ibex35, participacion_publica) VALUES
  ('nuek', 'Nuek', 'Pagos', 'Indra', 'SEPI, 28 % de Indra');

INSERT INTO brechas (empresa, fecha, riesgo, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar) VALUES
  ('nuek', '2026-12-15', 'Medio', 'Robo de datos sin confirmar', 'Ciberataque a la plataforma de pagos de Nuek, filial de Indra', 'Nuek, la empresa de medios de pago de Indra, comunicó el 15 de diciembre de 2026 un incidente de ciberseguridad en algunos servidores de su plataforma. Varios clientes tuvieron problemas con el servicio. No ha dicho cuáles ni qué tipo de ataque sufrió.', 'No hay datos afectados confirmados. Nuek asegura que, por ahora, no ha encontrado indicios de acceso no autorizado ni de extracción de información sensible. La investigación sigue abierta.', 'Interrumpió el servicio de forma preventiva y avisó a los clientes afectados. El mismo día 15 ya había recuperado una parte y esperaba restablecer el resto durante la jornada.', 'Por ahora no hay motivo para anular tu tarjeta por este caso. Desconfía de quien te llame o te escriba en nombre de tu banco con el ciberataque como excusa y no le des claves ni códigos.', '2026-12-15', '2026-12-22');

INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES
  ('nuek', '2026-12-15', 1, 'elDiario.es · Desconexión de la plataforma', 'https://www.eldiario.es/tecnologia/ciberataque-obliga-indra-desconectar-plataforma-pagos-caso-redsys_1_13737226.html'),
  ('nuek', '2026-12-15', 2, 'El Español · Comunicado de Nuek', 'https://www.elespanol.com/invertia/empresas/tecnologia/20261215/division-medios-pago-nuek-indra-sufre-ciberataque-afecta-servicios/1003744495095_0.html'),
  ('nuek', '2026-12-15', 3, 'Xataka · Lo que se sabe del ataque', 'https://www.xataka.com/seguridad/indra-ha-tenido-que-desconectar-su-plataforma-pagos-ciberataque-ha-puesto-jaque-a-nuek');
