-- Etiquetas de grandes empresas. Los criterios están en /criterios/#etiquetas.

-- Nombre de la sociedad del IBEX 35: la propia empresa o la matriz que la controla.
ALTER TABLE empresas ADD COLUMN ibex35 TEXT CHECK (ibex35 <> '');
-- Factura más de 1.000 millones de euros al año.
ALTER TABLE empresas ADD COLUMN gran_empresa INTEGER NOT NULL DEFAULT 0 CHECK (gran_empresa IN (0, 1));

-- Composición del índice en diciembre de 2026. La revisión del día 10 no cambia ninguna de estas empresas.
UPDATE empresas SET ibex35 = nombre
WHERE id IN ('caixabank', 'endesa', 'iberdrola', 'inditex', 'naturgy', 'repsol', 'santander', 'telefonica');
UPDATE empresas SET ibex35 = 'IAG' WHERE id = 'iberia';
UPDATE empresas SET ibex35 = 'Santander' WHERE id = 'santanderconsumer';
UPDATE empresas SET ibex35 = 'Telefónica' WHERE id = 'movistar';

UPDATE empresas SET gran_empresa = 1
WHERE id IN (
  -- IBEX 35 y sus filiales.
  'caixabank', 'endesa', 'iberdrola', 'iberia', 'inditex', 'movistar', 'naturgy', 'repsol', 'santander',
  'santanderconsumer', 'telefonica',
  -- Rankings de elEconomista y Duns 100.000, con las cuentas de cada sociedad en España.
  -- Yoigo y CableMóvil son de Xfera Móviles, y Quirónsalud, de IDCQ Hospitales.
  'ahorramas', 'aireuropa', 'alcampo', 'bricoman', 'cablemovil', 'carrefour', 'consum', 'decathlon',
  'elcorteingles', 'flexicar', 'galp', 'hyundai', 'leroymerlin', 'lidl', 'mango', 'mediamarkt', 'orange',
  'quironsalud', 'renfe', 'totalenergies', 'urbaser', 'vodafone', 'yoigo',
  -- Primas de 2025 en España, según ICEA y las propias aseguradoras.
  'adeslas', 'asisa', 'generali', 'helvetiacaser', 'mutuamadrilena', 'sanitas', 'santalucia', 'zurich',
  -- Últimos resultados anuales publicados por la empresa o su grupo.
  'audax', 'domusvi', 'iberostar', 'ing', 'jobandtalent', 'konecta', 'laliga', 'nh', 'sareb', 'tendam',
  -- Multinacionales: cuentas mundiales de la compañía que da nombre a la ficha o explota la marca.
  'adidas', 'basicfit', 'booking', 'bostonscientific', 'digi', 'douglas', 'facebook', 'jysk', 'marriott',
  'pandora', 'playstation', 'revolut', 'ticketmaster', 'uniqlo', 'vtech', 'worten'
);
