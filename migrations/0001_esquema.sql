-- Cada brecha se identifica por la empresa y la fecha del aviso o de la publicación citada.
CREATE TABLE empresas (
  id TEXT PRIMARY KEY CHECK (id <> '' AND id NOT GLOB '*[^a-z0-9]*'),
  nombre TEXT NOT NULL UNIQUE,
  sector TEXT NOT NULL
) STRICT;

CREATE TABLE brechas (
  empresa TEXT NOT NULL REFERENCES empresas (id),
  fecha TEXT NOT NULL CHECK (fecha IS date(fecha)),
  riesgo TEXT NOT NULL CHECK (riesgo IN ('Muy alto', 'Alto', 'Medio', 'Bajo')),
  resumen TEXT NOT NULL,
  titulo TEXT NOT NULL,
  hechos TEXT NOT NULL,
  datos TEXT NOT NULL,
  respuesta TEXT NOT NULL,
  consejo TEXT NOT NULL,
  -- Día de la última revisión editorial de la ficha.
  revision TEXT NOT NULL CHECK (revision IS date(revision) AND revision >= fecha),
  PRIMARY KEY (empresa, fecha)
) STRICT;

CREATE INDEX brechas_por_fecha ON brechas (fecha DESC, empresa);

CREATE TABLE fuentes (
  empresa TEXT NOT NULL,
  fecha TEXT NOT NULL,
  orden INTEGER NOT NULL,
  titulo TEXT NOT NULL,
  url TEXT NOT NULL CHECK (url GLOB 'https://?*'),
  PRIMARY KEY (empresa, fecha, orden),
  FOREIGN KEY (empresa, fecha) REFERENCES brechas (empresa, fecha) ON UPDATE CASCADE ON DELETE CASCADE
) STRICT;
