export const revision = '2026-12-15'

export const empresas = {
  redsys: ['Redsys', 'Pagos'],
  sanitas: ['Sanitas', 'Salud'],
  laliga: ['LaLiga', 'Deporte'],
  renfe: ['Renfe', 'Transporte'],
  naturgy: ['Naturgy', 'Energía'],
  endesa: ['Endesa', 'Energía'],
  iberia: ['Iberia', 'Transporte'],
  mango: ['Mango', 'Comercio'],
  santander: ['Banco Santander', 'Banca'],
  aireuropa: ['Air Europa', 'Transporte'],
  movistar: ['Movistar', 'Telecomunicaciones'],
} as const

export type Empresa = keyof typeof empresas
export const riesgos = ['Muy alto', 'Alto', 'Medio'] as const
export interface Brecha {
  empresa: Empresa
  fecha: string
  riesgo: (typeof riesgos)[number]
  resumen: string
  titulo: string
  hechos: string
  datos: string
  respuesta: string
  consejo: string
  fuentes: [string, string][]
}

const casos: Brecha[] = [
  {
    empresa: 'redsys',
    fecha: '2026-12-14',
    riesgo: 'Muy alto',
    resumen: 'Tarjeta, caducidad y CVV',
    titulo: 'Datos de tarjetas usadas en compras por internet',
    hechos:
      'Redsys detectó el incidente el 30 de noviembre, durante el Cyber Monday. Según la plataforma, pudo afectar a unas 500.000 tarjetas introducidas a mano en tiendas en línea. La cifra se refiere a tarjetas, no a titulares.',
    datos:
      'Número de tarjeta, fecha de caducidad y código de seguridad (CVV). Redsys excluye el nombre del titular, las tarjetas ya guardadas, las compras presenciales, Bizum y los monederos digitales.',
    respuesta:
      'Redsys comunicó que contuvo el incidente e informó a las entidades financieras y a las autoridades, entre ellas el Banco de España y la Agencia Española de Protección de Datos (AEPD).',
    consejo:
      'Si introdujiste tu tarjeta en una compra en esas fechas, consulta a tu banco desde su aplicación o llama al número de la tarjeta. Revisa los cargos y comunica de inmediato cualquier movimiento que no reconozcas.',
    fuentes: [
      [
        'RTVE · Alcance y respuesta de Redsys',
        'https://www.rtve.es/noticias/20261214/plataforma-pagos-redsys-reconoce-ciberataque-pasado-30-noviembre-pero-sin-danos-a-clientes/17357763.shtml',
      ],
      [
        'Cadena SER · Avisos de las entidades bancarias',
        'https://cadenaser.com/nacional/2026/12/14/un-ciberataque-a-redsys-roba-los-datos-de-medio-millon-de-tarjetas-de-bancos-espanoles-cadena-ser/',
      ],
    ],
  },
  {
    empresa: 'sanitas',
    fecha: '2026-12-02',
    riesgo: 'Muy alto',
    resumen: 'Nombre, DNI y datos de salud',
    titulo: 'Acceso a perfiles de pacientes de MiSanitas',
    hechos:
      'El 24 de noviembre Sanitas detectó accesos sin autorización a perfiles de su aplicación. La aseguradora informó del incidente a sus clientes a través de MiSanitas.',
    datos:
      'Nombre, apellidos y DNI. En algunos casos quedó expuesto el listado de informes médicos, con fechas y especialidades. Según Sanitas, el contenido de los informes quedó fuera del acceso.',
    respuesta:
      'La compañía comunicó que controló el incidente en unas horas, recuperó los servicios y contactaría directamente con las personas afectadas.',
    consejo:
      'Comprueba los avisos dentro de MiSanitas. Si te llaman y conocen detalles de una cita, verifica la llamada con la aseguradora antes de compartir información.',
    fuentes: [
      [
        'Inese · Datos expuestos en MiSanitas',
        'https://future.inese.es/sanitas-sufre-un-ciberataque-que-expone-datos-personales-y-de-salud-de-sus-clientes/',
      ],
      [
        'Colegio de Mediadores de Seguros de Madrid · Respuesta de Sanitas',
        'https://mediadoresseguros.madrid/sanitas-sufre-un-ciberataque-con-exfiltracion-de-datos-de-clientes-y-activa-sus-protocolos-de-seguridad/',
      ],
    ],
  },
  {
    empresa: 'laliga',
    fecha: '2026-11-23',
    riesgo: 'Alto',
    resumen: 'Correo, DNI y teléfono',
    titulo: 'Extracción de datos de aficionados de LaLiga y de varios clubes',
    hechos:
      'LaLiga supo el 18 de noviembre que alguien había extraído información de la plataforma que utilizan aficionados registrados en sus servicios digitales y en los de algunos clubes.',
    datos:
      'Identificador y correo de los usuarios afectados. Según el perfil, también alias, nombre, DNI, teléfono, género, fecha de nacimiento, país, idioma y dirección postal. LaLiga descarta contraseñas y datos bancarios en su aviso.',
    respuesta:
      'LaLiga restringió los accesos, reforzó la vigilancia, lo comunicó a la AEPD y presentó una denuncia ante la Policía Nacional. En diciembre amplió la información para los afectados.',
    consejo:
      'Desconfía de sorteos, descuentos y renovaciones de abonos que te pidan códigos. Comprueba los avisos en la web de tu club.',
    fuentes: [
      [
        'LaLiga · Comunicado del 23 de noviembre',
        'https://www.laliga.com/noticias/laliga-ha-sido-victima-de-un-ciberataque-que-ha-afectado-a-datos-personales-de-aficionados',
      ],
      [
        'LaLiga · Información para afectados (PDF)',
        'https://assets.laliga.com/assets/2026/12/14/originals/78e412e5f9becf469758fe273b959767.pdf',
      ],
    ],
  },
  {
    empresa: 'renfe',
    fecha: '2026-09-25',
    riesgo: 'Alto',
    resumen: 'DNI, contacto y viajes',
    titulo: 'Acceso a sistemas de venta de billetes de Renfe Viajeros',
    hechos:
      'Renfe sitúa el acceso el 24 de septiembre. La primera información pública mencionaba nombres y correos. El aviso posterior a viajeros amplió las categorías que podrían estar afectadas.',
    datos:
      'Datos de identidad y contacto, billetes y trayectos. Renfe incluye entre los posibles datos expuestos el DNI o NIE y contraseñas protegidas criptográficamente.',
    respuesta:
      'Renfe limitó el acceso, reforzó la vigilancia y avisó a la AEPD. Para consultas sobre el incidente habilitó dpdviajeros@renfe.es.',
    consejo:
      'Cambia la contraseña de Renfe y la de cualquier cuenta donde la hayas reutilizado. Comprueba los supuestos reembolsos de billetes en la aplicación oficial.',
    fuentes: [
      [
        'Renfe · Notificación a las personas afectadas',
        'https://www.renfe.com/es/es/ayuda/notificacion-personas-afectadas.html',
      ],
      [
        'RTVE · Primera comunicación de Renfe',
        'https://amp.rtve.es/noticias/20260926/renfe-desvela-ciberataque-con-origen-adif-filtro-nombres-mails-clientes/17241666.shtml',
      ],
    ],
  },
  {
    empresa: 'naturgy',
    fecha: '2026-05-04',
    riesgo: 'Alto',
    resumen: 'DNI, contratos y datos bancarios',
    titulo: 'Filtración de datos de clientes a través de un proveedor',
    hechos:
      'Un proveedor de Naturgy sufrió un incidente que pudo afectar a alrededor del 3 % de los clientes de la compañía en España, según la OCU.',
    datos: 'Nombre, DNI, información de los contratos de energía y, en algunos casos, datos bancarios.',
    respuesta:
      'Naturgy bloqueó accesos, revisó los sistemas y avisó a las autoridades y a los clientes por correo. Habilitó naturgyclientes@naturgy.com para consultas.',
    consejo:
      'Si recibes una llamada sobre una tarifa o deuda, cuelga y contacta con el número de tu factura. Revisa las domiciliaciones de tu cuenta.',
    fuentes: [
      [
        'OCU · Aviso sobre el proveedor de Naturgy',
        'https://www.ocu.org/organizacion/prensa/notas-de-prensa/2026/hackeonaturgy040526',
      ],
      [
        'Agència de Ciberseguretat de Catalunya · Alcance y recomendaciones',
        'https://ciberseguretat.gencat.cat/es/actualitat/alertes/2026/filtracio-dades-naturgy',
      ],
    ],
  },
  {
    empresa: 'endesa',
    fecha: '2026-01-12',
    riesgo: 'Alto',
    resumen: 'DNI, contacto e IBAN',
    titulo: 'Acceso a datos de clientes de Endesa Energía y Energía XXI',
    hechos:
      'Endesa informó de un acceso sin autorización a su plataforma comercial. El incidente alcanzó información vinculada a los contratos de suministro.',
    datos:
      'Datos de contacto, DNI, detalles del contrato y, en algunos casos, el IBAN. La compañía excluyó las contraseñas.',
    respuesta:
      'Endesa bloqueó los accesos implicados, revisó los registros de actividad, reforzó la vigilancia y envió avisos a los clientes afectados.',
    consejo:
      'Vigila los recibos domiciliados y contrasta cualquier petición de cambiar la cuenta de cobro con la compañía por un canal que ya conozcas.',
    fuentes: [
      [
        'RTVE · Aviso sobre Energía XXI',
        'https://www.rtve.es/noticias/20260112/ciberataque-endesa-datos-personales-bancarios-clientes-energia-xxi/16890820.shtml',
      ],
      [
        'Maldita.es · Comunicación de Endesa Energía',
        'https://maldita.es/timo/20260119/endesa-comunicado-filtracion-datos-clientes/',
      ],
    ],
  },
  {
    empresa: 'iberia',
    fecha: '2025-11-28',
    riesgo: 'Medio',
    resumen: 'Nombre, correo e Iberia Club',
    titulo: 'Posible exposición del identificador de Iberia Club',
    hechos:
      'Iberia alertó a clientes de un incidente en un proveedor que pudo exponer parte de la información de sus cuentas.',
    datos:
      'Nombre, apellidos, correo electrónico, teléfono o número de la tarjeta de fidelización Iberia Club. La compañía también confirmó la extracción de algunos códigos de reserva de vuelos.',
    respuesta:
      'La aerolínea activó su protocolo de seguridad y añadió protección al cambio de dirección de correo en las cuentas.',
    consejo:
      'Revisa tus Avios y el correo asociado a tu perfil desde la aplicación oficial. Si ves cambios inesperados, avisa a Iberia.',
    fuentes: [
      [
        'Europa Press · Datos de clientes y reservas',
        'https://www.europapress.es/economia/transportes-00343/noticia-iberia-sufre-acceso-no-autorizado-sistemas-compromete-datos-personales-clientes-20251123115931.html',
      ],
      [
        'Iberia · Copia del correo a clientes en Milled',
        'https://milled.com/iberia.com/aviso-importante-sobre-datos-personales-WpRYQ4rKALA4apXT',
      ],
    ],
  },
  {
    empresa: 'mango',
    fecha: '2025-10-15',
    riesgo: 'Medio',
    resumen: 'Nombre, correo y teléfono',
    titulo: 'Datos de contacto expuestos en un proveedor de marketing',
    hechos:
      'Mango comunicó a sus clientes que un tercero había accedido a información gestionada por uno de sus proveedores de marketing.',
    datos:
      'Datos de contacto como nombre, teléfono y correo electrónico. Mango descartó datos bancarios, tarjetas, documentos de identidad y claves de acceso.',
    respuesta:
      'La empresa avisó por correo a clientes y comunicó el incidente a la autoridad de protección de datos.',
    consejo:
      'Comprueba las promociones y los pedidos directamente en la tienda. Evita abrir enlaces de mensajes que te pidan pagar gastos de entrega inesperados.',
    fuentes: [
      [
        'FACUA · Aviso de Mango',
        'https://facua.org/noticias/facua-advierte-de-un-fallo-de-seguridad-que-ha-dejado-al-descubierto-datos-personales-de-clientes-de-mango/',
      ],
      [
        'Malwarebytes · Alcance del incidente (inglés)',
        'https://www.malwarebytes.com/blog/news/2025/10/mango-discloses-data-breach-at-third-party-provider',
      ],
    ],
  },
  {
    empresa: 'santander',
    fecha: '2024-05-14',
    riesgo: 'Medio',
    resumen: 'Datos de clientes y empleados',
    titulo: 'Acceso a una base de datos alojada en un proveedor',
    hechos:
      'Santander confirmó que se consultaron datos de clientes de España, Chile y Uruguay, de todos los empleados del grupo y de parte de su antigua plantilla.',
    datos:
      'El comunicado no detalla los campos personales. El banco indica que la base no contenía operaciones, claves de banca digital ni contraseñas.',
    respuesta:
      'Santander bloqueó el acceso a la base, reforzó los controles de fraude e informó a las autoridades.',
    consejo:
      'Si recibes una llamada que parece del banco, verifica el aviso desde tu aplicación. Nunca compartas códigos de firma ni autorices operaciones a petición de quien llama.',
    fuentes: [
      ['Banco Santander · Comunicado del grupo', 'https://www.santander.com/es/stories/comunicado'],
    ],
  },
  {
    empresa: 'aireuropa',
    fecha: '2024-03-22',
    riesgo: 'Alto',
    resumen: 'DNI, pasaporte y contacto',
    titulo: 'Posible filtración de datos de pasajeros y viajeros frecuentes',
    hechos:
      'Al investigar el ataque de octubre de 2023, la aerolínea descubrió una segunda intrusión, según Europa Press. La fecha corresponde a la publicación del aviso, no al momento del acceso.',
    datos:
      'Nombre y apellidos, DNI o pasaporte, domicilio, fecha de nacimiento, teléfono, correo, nacionalidad y código del programa de fidelización Suma.',
    respuesta:
      'Air Europa escribió a los clientes, les dio pautas para detectar mensajes fraudulentos y señaló que seguía reforzando la seguridad de sus sistemas.',
    consejo:
      'Revisa tu cuenta Suma desde la web de la aerolínea y desconfía de los mensajes que te pidan reenviar una copia de tu pasaporte.',
    fuentes: [
      [
        'Europa Press · Segunda intrusión detectada',
        'https://www.europapress.es/turismo/transportes/noticia-air-europa-sufrio-segundo-ciberataque-robaron-datos-clientes-20240322105931.html',
      ],
    ],
  },
  {
    empresa: 'aireuropa',
    fecha: '2023-10-10',
    riesgo: 'Muy alto',
    resumen: 'Tarjeta, caducidad y CVV',
    titulo: 'Exposición de tarjetas en compras de vuelos',
    hechos:
      'Air Europa avisó en octubre de que un incidente en su entorno de pagos podía comprometer las tarjetas utilizadas en su web.',
    datos:
      'Número de tarjeta, caducidad y CVV. El segundo aviso añadió la posible exposición de nombre, DNI o pasaporte, contacto, domicilio, fecha de nacimiento, nacionalidad y código de viajero frecuente.',
    respuesta:
      'La aerolínea recomendó cancelar las tarjetas afectadas y comunicó que estaba reforzando las medidas de seguridad.',
    consejo:
      'Consulta con tu banco si la tarjeta afectada sigue en uso. Revisa las operaciones y desconfía de mensajes que ofrezcan devoluciones por un vuelo.',
    fuentes: [
      [
        'OCU · Aviso sobre tarjetas',
        'https://www.ocu.org/organizacion/prensa/notas-de-prensa/2023/aireuropa101023',
      ],
    ],
  },
  {
    empresa: 'movistar',
    fecha: '2022-10-28',
    riesgo: 'Alto',
    resumen: 'Red wifi y contraseña',
    titulo: 'Acceso a datos de configuración de equipos de Movistar y O2',
    hechos:
      'Telefónica detectó que un tercero había accedido a la configuración de equipos de algunos clientes de sus dos marcas en España.',
    datos:
      'Nombre y clave de la red wifi, identificadores y datos técnicos de equipos. La compañía excluyó el nombre del abonado, domicilio, facturación e información bancaria.',
    respuesta: 'Telefónica avisó a los clientes afectados y les recomendó modificar la clave de su red.',
    consejo:
      'Si aún usas la misma clave, cámbiala desde la aplicación oficial de tu operador o consulta a su servicio de atención.',
    fuentes: [
      [
        'Cinco Días · Comunicación de Telefónica',
        'https://cincodias.elpais.com/cincodias/2022/10/28/companias/1666971121_431758.html',
      ],
    ],
  },
  {
    empresa: 'aireuropa',
    fecha: '2018-11-28',
    riesgo: 'Muy alto',
    resumen: 'Datos personales y tarjetas',
    titulo: 'Robo de datos de pago de clientes de la aerolínea',
    hechos:
      'En octubre de 2018 Globalia recibió una alerta por operaciones fraudulentas con unas 4.000 tarjetas. Air Europa notificó la brecha a la AEPD el 28 de noviembre. La resolución recoge unas 489.000 personas afectadas.',
    datos:
      'Información personal y financiera de clientes que hicieron o cambiaron reservas en la web de Air Europa.',
    respuesta:
      'Tras la investigación, la AEPD impuso en 2021 una sanción de 600.000 euros por las medidas de seguridad y la demora en notificar. La Audiencia Nacional la confirmó en 2024.',
    consejo:
      'Si detectaste cargos relacionados con este incidente, conserva los justificantes y las comunicaciones de tu banco.',
    fuentes: [
      ['AEPD · Resolución PS/00179/2020 (PDF)', 'https://www.aepd.es/documento/ps-00179-2020.pdf'],
      [
        'Europa Press · Confirmación de la sanción',
        'https://www.europapress.es/turismo/transportes/noticia-audiencia-nacional-confirma-multa-600000-euros-air-europa-robo-datos-2018-20240802132019.html',
      ],
    ],
  },
  {
    empresa: 'movistar',
    fecha: '2018-07-16',
    riesgo: 'Alto',
    resumen: 'Facturas y datos personales',
    titulo: 'Facturas de otros clientes visibles en el área privada',
    hechos:
      'FACUA denunció un fallo en la web de Movistar que permitía que clientes identificados vieran facturas ajenas. La exposición por sí sola no acredita una descarga masiva.',
    datos: 'Información personal y de facturación incluida en los recibos de clientes de la operadora.',
    respuesta:
      'Tras el aviso de FACUA, la operadora corrigió el fallo. La AEPD documentó el incidente en una resolución de archivo de una reclamación individual.',
    consejo:
      'Si alguien cita datos de tu factura para pedirte un pago, comprueba el importe en tu área de cliente antes de actuar.',
    fuentes: [
      ['FACUA · Denuncia y corrección del fallo', 'https://facua.org/13007/'],
      ['AEPD · Expediente E/01299/2019 (PDF)', 'https://www.aepd.es/documento/e-01299-2019.pdf'],
    ],
  },
]

export const brechas = casos.sort((a, b) => b.fecha.localeCompare(a.fecha))
export const historial = (id: Empresa) => brechas.filter((b) => b.empresa === id)
export const slug = (b: Brecha) => b.empresa + '-' + b.fecha
export const fecha = (iso: string, corta = false) =>
  new Date(iso).toLocaleDateString('es-ES', {
    timeZone: 'UTC',
    day: 'numeric',
    month: corta ? 'short' : 'long',
    year: 'numeric',
  })
export const logo = (id: Empresa) =>
  '/logos/' + id + (['redsys', 'aireuropa'].includes(id) ? '.jpg' : '.png')
