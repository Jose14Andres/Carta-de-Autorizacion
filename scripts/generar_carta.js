const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType,
  AlignmentType, BorderStyle, ShadingType, LevelFormat, Footer, PageNumber, TabStopType
} = require('docx');

const FONT = 'Arial';
const NAVY = '1F3A5F';
const W = 9638; // A4 width minus 2 x 1134 margins

const p = (text, opts = {}) => new Paragraph({
  alignment: opts.align || AlignmentType.JUSTIFIED,
  spacing: { after: opts.after ?? 120, line: 276 },
  keepNext: opts.keepNext,
  children: Array.isArray(text) ? text : [new TextRun({ text, font: FONT, size: 22, bold: opts.bold })],
});
const t = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 22, bold: o.bold, italics: o.italics, color: o.color });
const h = (text) => new Paragraph({
  spacing: { before: 200, after: 100 }, keepNext: true,
  children: [new TextRun({ text, font: FONT, size: 22, bold: true, color: NAVY })],
});
const bullet = (runs) => new Paragraph({
  numbering: { reference: 'bul', level: 0 }, alignment: AlignmentType.JUSTIFIED,
  spacing: { after: 60, line: 264 },
  children: typeof runs === 'string' ? [t(runs)] : runs,
});
const num = (runs) => new Paragraph({
  numbering: { reference: 'num', level: 0 }, alignment: AlignmentType.JUSTIFIED,
  spacing: { after: 60, line: 264 },
  children: typeof runs === 'string' ? [t(runs)] : runs,
});

const border = { style: BorderStyle.SINGLE, size: 4, color: 'A6B4C8' };
const borders = { top: border, bottom: border, left: border, right: border };
const cell = (text, width, head = false) => new TableCell({
  width: { size: width, type: WidthType.DXA }, borders,
  shading: head ? { fill: NAVY, type: ShadingType.CLEAR, color: 'auto' } : undefined,
  margins: { top: 60, bottom: 60, left: 100, right: 100 },
  children: [new Paragraph({ children: [new TextRun({ text, font: FONT, size: 19, bold: head, color: head ? 'FFFFFF' : undefined })] })],
});
const cols = [2600, 4238, 2800];
const row = (a, b, c, head) => new TableRow({ tableHeader: head, cantSplit: true, children: [cell(a, cols[0], head), cell(b, cols[1], head), cell(c, cols[2], head)] });

const scope = new Table({
  width: { size: W, type: WidthType.DXA }, columnWidths: cols,
  rows: [
    row('Activo', 'Identificador', 'Tipo de prueba', true),
    row('Tienda en línea', 'https://tienda.novaandes.test', 'Caja gris (2 cuentas de prueba)'),
    row('API REST de pedidos e inventario', 'https://api.novaandes.test/v1', 'Caja gris (token de prueba)'),
    row('Perímetro de red', '192.0.2.0/28 (16 direcciones)', 'Caja negra (externa)'),
    row('Entorno de pruebas (staging)', 'https://staging.novaandes.test', 'Caja gris, explotación controlada'),
  ],
});

// signature block: two columns, no borders
const nb = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const nbs = { top: nb, bottom: nb, left: nb, right: nb };
const sigCell = (lines) => new TableCell({
  width: { size: W / 2, type: WidthType.DXA }, borders: nbs,
  margins: { left: 100, right: 100 },
  children: [
    new Paragraph({ spacing: { before: 700, after: 0 }, alignment: AlignmentType.CENTER, children: [t('______________________________')] }),
    ...lines.map((l, i) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [t(l, { bold: i === 0, size: 20 })] })),
  ],
});
const sigRow = (a, b) => new TableRow({ cantSplit: true, children: [sigCell(a), sigCell(b)] });
const sigs = new Table({
  width: { size: W, type: WidthType.DXA }, columnWidths: [W / 2, W / 2],
  rows: [
    sigRow(['Ing. María Fernanda Salazar Cevallos', 'Gerente General y Representante Legal', 'NovaAndes Distribuciones S.A.'],
           ['Ing. Diego Armando Paredes Vela', 'Jefe de Tecnologías de la Información', 'NovaAndes Distribuciones S.A.']),
    sigRow(['Ramon Alejandro Manzaba', 'Auditor de seguridad — Equipo 1', 'C.I.: ____________________'],
           ['José Andrés Ureta Granda', 'Auditor de seguridad — Equipo 1', 'C.I.: ____________________']),
  ],
});

const doc = new Document({
  creator: 'José Andrés Ureta Granda',
  title: 'Carta de Autorización - Auditoría de Seguridad - Equipo 1',
  styles: { default: { document: { run: { font: FONT, size: 22 } } } },
  numbering: { config: [
    { reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 567, hanging: 283 } } } }] },
    { reference: 'num', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 567, hanging: 340 } } } }] },
  ] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    footers: { default: new Footer({ children: [new Paragraph({
      border: { top: { style: BorderStyle.SINGLE, size: 4, color: 'A6B4C8', space: 4 } },
      tabStops: [{ type: TabStopType.RIGHT, position: W }],
      children: [
        t('Caso simulado con fines académicos — Seminario de Ciberseguridad, UTI — Equipo 1. Empresa, personas y datos ficticios.', { size: 15, italics: true, color: '666666' }),
        t('\tPágina ', { size: 15, color: '666666' }),
        new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 15, color: '666666' }),
      ],
    })] }) },
    children: [
      // Letterhead
      new Paragraph({ spacing: { after: 0 }, children: [t('NovaAndes Distribuciones S.A.', { size: 30, bold: true, color: NAVY })] }),
      new Paragraph({
        spacing: { after: 240 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: NAVY, space: 4 } },
        children: [t('RUC 1799999999001 · Av. Mariscal Sucre S/N, sector Quitumbe, Quito – Ecuador · ti@novaandes.test', { size: 17, color: '555555' })],
      }),

      p('Quito, 2 de diciembre de 2026', { align: AlignmentType.RIGHT, after: 60 }),
      p('Oficio N.º NAD-GG-2026-118', { align: AlignmentType.RIGHT, after: 240 }),

      p([t('Señores')], { after: 0, align: AlignmentType.LEFT }),
      p([t('Ramon Alejandro Manzaba', { bold: true })], { after: 0, align: AlignmentType.LEFT }),
      p([t('José Andrés Ureta Granda', { bold: true })], { after: 0, align: AlignmentType.LEFT }),
      p('Equipo Auditor 1 — Auditores de seguridad informática', { after: 0, align: AlignmentType.LEFT }),
      p('Presente.-', { after: 200, align: AlignmentType.LEFT }),

      p([t('Asunto: ', { bold: true }), t('Carta de autorización expresa para la ejecución de pruebas de seguridad informática (hacking ético)')], { after: 200, align: AlignmentType.LEFT }),

      p([
        t('Yo, '), t('Ing. María Fernanda Salazar Cevallos', { bold: true }),
        t(', en mi calidad de Gerente General y Representante Legal de '), t('NovaAndes Distribuciones S.A.', { bold: true }),
        t(', empresa dedicada a la distribución y venta en línea de productos de consumo masivo en el Distrito Metropolitano de Quito, '),
        t('AUTORIZO de manera expresa, libre y por escrito', { bold: true }),
        t(' al Equipo Auditor 1, conformado por los señores Ramon Alejandro Manzaba y José Andrés Ureta Granda, a ejecutar una auditoría de seguridad informática (prueba de penetración) sobre los activos tecnológicos de la empresa detallados en esta carta, en las condiciones y límites que se establecen a continuación.'),
      ]),

      h('1. Antecedentes'),
      p('En octubre de 2026 la empresa lanzó su tienda en línea y una API que conecta los pedidos con el inventario. Desde entonces procesa alrededor de 1.200 pedidos mensuales y almacena datos personales de clientes (nombres, cédulas, direcciones de entrega, teléfonos y correos). En noviembre de 2026 el área de TI registró intentos repetidos de inicio de sesión fallidos contra el panel administrativo. Ante ello, y para cumplir sus obligaciones de seguridad como responsable del tratamiento según la Ley Orgánica de Protección de Datos Personales (LOPDP), la Gerencia resolvió contratar una evaluación independiente de seguridad.'),

      h('2. Objetivo de la auditoría'),
      p('Identificar, verificar y clasificar las vulnerabilidades técnicas de la tienda en línea, de su API y del perímetro de red expuesto a internet, estimar su severidad mediante CVSS v3.1 y entregar recomendaciones de remediación priorizadas.'),

      h('3. Alcance autorizado'),
      p('La autorización comprende únicamente los siguientes activos:', { keepNext: true }),
      scope,
      p('', { after: 60 }),
      p([t('Fuera de alcance (prohibido intervenir): ', { bold: true }), t('el sistema contable y ERP de producción, el correo corporativo, la pasarela de pagos y cualquier servicio de terceros (proveedor de hosting, procesador de tarjetas, servicios en la nube no administrados por la empresa), así como los equipos personales de los empleados.')]),

      h('4. Periodo y horario'),
      p('Las pruebas podrán realizarse desde el jueves 3 hasta el viernes 11 de diciembre de 2026, de lunes a viernes, entre las 19:00 y las 23:00 (hora de Ecuador, UTC-5). Las pruebas de explotación se harán exclusivamente sobre el entorno de pruebas (staging). Sobre los activos de producción solo se permiten técnicas de reconocimiento y análisis de vulnerabilidades no destructivas.'),

      h('5. Metodología'),
      p('El equipo auditor aplicará el Penetration Testing Execution Standard (PTES) como marco general de fases, la OWASP Web Security Testing Guide (WSTG) para la aplicación web y la API, y los principios de medición de la OSSTMM para el perímetro de red.'),

      h('6. Actividades expresamente prohibidas'),
      bullet('Ataques de denegación de servicio (DoS/DDoS) o pruebas de carga que afecten la disponibilidad.'),
      bullet('Ingeniería social, phishing o cualquier contacto con empleados o clientes de la empresa.'),
      bullet('Modificar, eliminar, cifrar o extraer datos reales de producción, incluidos los datos personales de clientes.'),
      bullet('Instalar puertas traseras o mecanismos de persistencia, o pivotar hacia sistemas fuera de alcance.'),
      bullet('Divulgar, a cualquier persona ajena a este acuerdo, credenciales, vulnerabilidades o información obtenida.'),

      h('7. Tratamiento de la información y de la evidencia'),
      p('Si durante las pruebas el equipo auditor accede de forma incidental a datos personales, detendrá la actividad, no copiará los datos y lo notificará de inmediato al Jefe de TI. En ese caso actuará como encargado del tratamiento en los términos de la LOPDP. Toda evidencia recolectada se identificará con su huella criptográfica SHA-256 y se documentará en actas de cadena de custodia conforme al artículo 456 del Código Orgánico Integral Penal (COIP). Al cierre del contrato, la información no necesaria para el informe se eliminará de forma segura y se dejará constancia en un acta.'),

      h('8. Coordinación y contacto de emergencia'),
      p('El punto de contacto técnico es el Ing. Diego Armando Paredes Vela, Jefe de TI (ti@novaandes.test, teléfono +593 99 000 0000, disponible en el horario de pruebas). Si se detecta una vulnerabilidad crítica, una afectación al servicio o un indicio de compromiso real por terceros, el equipo auditor suspenderá las pruebas y lo informará por teléfono en un plazo máximo de 30 minutos, con confirmación escrita posterior.'),

      h('9. Fundamento legal'),
      p('Esta autorización constituye el consentimiento expreso del titular de los sistemas. Tiene por objeto que las actividades descritas, ejecutadas dentro del alcance, horario y condiciones aquí fijados, no configuren las conductas tipificadas en los artículos 229 (revelación ilegal de base de datos), 230 (interceptación ilegal de datos), 232 (ataque a la integridad de sistemas informáticos) y 234 (acceso no consentido a un sistema informático, telemático o de telecomunicaciones) del COIP. Se emite con respeto a los derechos a la protección de datos de carácter personal y a la inviolabilidad y secreto de la correspondencia física y virtual, reconocidos en el artículo 66, numerales 19 y 21, de la Constitución de la República del Ecuador. Cualquier acción que exceda lo autorizado no estará cubierta por este documento y será de exclusiva responsabilidad de quien la ejecute.'),

      h('10. Vigencia, revocatoria y documentos complementarios'),
      p('Esta autorización rige únicamente durante el periodo indicado en el numeral 4 y puede ser revocada o suspendida por la Gerencia General en cualquier momento, mediante comunicación escrita al equipo auditor, con efecto inmediato. Las Reglas de Enfrentamiento (RoE) y el Acuerdo de Confidencialidad (NDA) suscritos entre las partes complementan esta carta. En caso de contradicción prevalecerá la disposición más restrictiva.'),

      p('Para constancia de lo expuesto, firman las partes en la ciudad de Quito, el 2 de diciembre de 2026.', { after: 60 }),
      p('Atentamente,', { after: 0, keepNext: true }),
      sigs,
    ],
  }],
});

Packer.toBuffer(doc).then(b => fs.writeFileSync(require('path').join(__dirname, '..', 'carta', 'Carta_Autorizacion_Equipo1.docx'), b));
