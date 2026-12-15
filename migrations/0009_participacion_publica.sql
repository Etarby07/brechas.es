-- Administración española con menos de la mitad del capital de la empresa o de su matriz, y su porcentaje si consta.
ALTER TABLE empresas ADD COLUMN participacion_publica TEXT CHECK (participacion_publica <> '');

-- SEPI y FROB, según los datos publicados en otoño de 2026. La participación del FROB pasa al Ministerio de Economía.
UPDATE empresas SET participacion_publica = 'SEPI, 10 %' WHERE id = 'telefonica';
UPDATE empresas SET participacion_publica = 'SEPI, 10 % de Telefónica' WHERE id = 'movistar';
UPDATE empresas SET participacion_publica = 'SEPI, 2,5 % de IAG' WHERE id = 'iberia';
UPDATE empresas SET participacion_publica = 'Estado, 18 %' WHERE id = 'caixabank';
-- Informe anual de Avalia de 2025, a través de la Corporación Empresarial Pública de Aragón.
UPDATE empresas SET participacion_publica = 'Gobierno de Aragón, 31 %' WHERE id = 'avalia';
-- Sin un porcentaje conjunto actualizado.
UPDATE empresas SET participacion_publica = 'Comunidad y Ayuntamiento de Madrid' WHERE id = 'avalmadrid';
-- A través de Finkatuz, socio de Ayesa Digital desde marzo de 2026. No se ha publicado el porcentaje.
UPDATE empresas SET participacion_publica = 'Gobierno Vasco' WHERE id = 'ayesa';
