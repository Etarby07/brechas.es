-- El CCN avisó de conexiones sospechosas en abril y confirmó la filtración en septiembre (PS/00038/2026).
UPDATE brechas
SET hechos = 'En abril de 2024 se filtraron 150.000 registros de Yedra, la aplicación de gestión de alumnos de los centros no universitarios de Cantabria. El Centro Criptológico Nacional avisó al Gobierno regional de conexiones sospechosas el 5 de abril y confirmó la filtración el 10 de septiembre. El Gobierno notificó la brecha a la AEPD ese mes.'
WHERE empresa = 'cantabria' AND fecha = '2026-09-04';
