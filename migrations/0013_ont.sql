-- Ciberataque a la ONT del 11 de diciembre de 2026. El alcance sigue sin conocerse: actualizar la ficha cuando se confirme.
INSERT INTO empresas (id, nombre, sector, publica) VALUES
  ('ont', 'Organización Nacional de Trasplantes', 'Salud', 'organismo');

INSERT INTO brechas (empresa, fecha, riesgo, resumen, titulo, hechos, datos, respuesta, consejo, revision) VALUES
  ('ont', '2026-12-11', 'Medio', 'Robo de datos sin confirmar', 'Ciberataque a la Organización Nacional de Trasplantes, con alcance aún desconocido', 'La ONT confirmó el 11 de diciembre de 2026 un problema de seguridad en sus sistemas de información. Tres días después, su directora dijo que aún no conocían el alcance. Nadie había reivindicado el ataque el día en que se supo.', 'No hay datos afectados confirmados. La ONT no descarta un robo de información, según elDiario.es. Fuentes del organismo dijeron a El País que creen que no hay datos sensibles afectados, a falta de la investigación.', 'Cortó el acceso remoto que usa con los hospitales y pasó a cruzar por teléfono los datos de donantes y receptores. Los trasplantes continuaron. Investiga el Centro Criptológico Nacional.', 'Si has recibido un trasplante o estás en lista de espera, desconfía de quien te llame para pedirte datos o dinero. Confírmalo con tu hospital.', '2026-12-15');

INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES
  ('ont', '2026-12-11', 1, 'elDiario.es · Confirmación del ciberataque', 'https://www.eldiario.es/tecnologia/ciberataque-ralentiza-sistemas-organizacion-nacional-trasplantes_1_13730651.html'),
  ('ont', '2026-12-11', 2, 'Gaceta Médica · Declaraciones de la directora', 'https://gacetamedica.com/politica/ciberataque-ont-actividad-donacion-trasplantes'),
  ('ont', '2026-12-11', 3, 'Infobae · Actividad tras el ataque (EFE)', 'https://www.infobae.com/espana/agencias/2026/12/14/la-ont-gestiona-34-procesos-de-donacion-y-78-trasplantes-desde-el-ciberataque-del-viernes/'),
  ('ont', '2026-12-11', 4, 'MuySeguridad · Versiones sobre los datos', 'https://www.muyseguridad.net/2026/12/11/ciberataque-organizacion-nacional-trasplantes/');
