-- Día a partir del cual hay que volver a mirar un caso abierto. Mientras tenga fecha, la ficha lleva la etiqueta «Alcance por confirmar».
-- Al revisarlo, cambia también revision y pon aquí otra fecha, o NULL si ya se ha aclarado.
ALTER TABLE brechas ADD COLUMN revisar TEXT CHECK (revisar IS NULL OR (revisar IS date(revisar) AND revisar > revision));

-- La entidad no ha aclarado si hubo robo de datos.
UPDATE brechas SET revisar = '2026-12-22' WHERE empresa = 'ont' AND fecha = '2026-12-11';
-- No ha determinado qué datos se consultaron o extrajeron.
UPDATE brechas SET revisar = '2026-12-22' WHERE empresa = 'dingus' AND fecha = '2026-12-01';
-- Sin novedades públicas desde agosto sobre los datos que reivindica el atacante.
UPDATE brechas SET revisar = '2027-01-15' WHERE empresa = 'castillalamancha' AND fecha = '2026-08-18';
