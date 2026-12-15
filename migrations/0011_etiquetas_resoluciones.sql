-- Etiquetas de las empresas que añade 0006_resoluciones.sql.
UPDATE empresas SET ibex35 = nombre WHERE id = 'unicaja';
UPDATE empresas SET ibex35 = 'ACS' WHERE id = 'cleceseguridad';
UPDATE empresas SET ibex35 = 'CaixaBank' WHERE id = 'vidacaixa';
UPDATE empresas SET ibex35 = 'IAG' WHERE id = 'iberiaexpress';
UPDATE empresas SET ibex35 = 'Telefónica' WHERE id = 'telefonicaseguros';
UPDATE empresas SET gran_empresa = 1
WHERE id IN ('codere', 'easyjet', 'nestle', 'realmadrid', 'unicaja', 'vidacaixa');

UPDATE empresas SET publica = 'organismo'
WHERE publica IS NULL AND sector = 'Administración'
  OR id IN (
    'eoiterrassa', 'hospitalelbierzo', 'hospitalnegrin', 'ics', 'saludtoledo', 'scs', 'uab', 'uma'
  );
-- Barnaclínic es del Hospital Clínic.
UPDATE empresas SET publica = 'empresa' WHERE id IN ('aiguesmataro', 'barnaclinic');

UPDATE empresas SET participacion_publica = 'SEPI, 2,5 % de IAG' WHERE id = 'iberiaexpress';
UPDATE empresas SET participacion_publica = 'SEPI, 10 % de Telefónica' WHERE id = 'telefonicaseguros';
UPDATE empresas SET participacion_publica = 'Estado, 18 % de CaixaBank' WHERE id = 'vidacaixa';
