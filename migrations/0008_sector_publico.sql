-- Etiquetas del sector público. Los criterios están en /criterios/#etiquetas.

-- 'empresa' si es una sociedad con más de la mitad del capital en manos públicas y 'organismo' en los demás casos.
ALTER TABLE empresas ADD COLUMN publica TEXT CHECK (publica IN ('empresa', 'organismo'));

-- Ministerios, gobiernos autonómicos, ayuntamientos, policías y sus servicios.
UPDATE empresas SET publica = 'organismo' WHERE sector = 'Administración';
UPDATE empresas SET publica = 'organismo'
WHERE id IN (
  -- Sanidad.
  'aemps', 'comunidadmadrid', 'csi', 'hospitalclinic', 'isciii', 'lamevasalut', 'salutcatalunya', 'sas',
  'ses',
  -- Educación.
  'educacioncyl', 'iesmontevil', 'ua', 'uc3m', 'ucm', 'ulpgc', 'uva',
  -- Transporte y cultura.
  'alhambra', 'crtm'
);
-- BiciMAD es de la EMT de Madrid y el FROB tiene el 50,14 % de Sareb.
UPDATE empresas SET publica = 'empresa'
WHERE id IN ('bicimad', 'incibe', 'renfe', 'rtve', 'sareb', 'tmb');
