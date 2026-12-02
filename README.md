# Carta de Autorización: auditoría de seguridad de NovaAndes Distribuciones S.A.

Este repositorio contiene el entregable del **Equipo 1** para el taller práctico del Módulo 1 (*Fronteras legales y ética en Ecuador*) del **Seminario de Ciberseguridad: Marco Legal del Hacking Ético en Ecuador y Estándares Internacionales de Auditoría**. El seminario lo dicta la Facultad de Ingeniería y Tecnologías de la Información y Comunicación de la Universidad Tecnológica Indoamérica (UTI).

| | |
|---|---|
| **Equipo** | Equipo 1, en el rol de auditores de seguridad |
| **Integrantes** | Ramon Alejandro Manzaba · José Andrés Ureta Granda |
| **Documento** | Carta de Autorización expresa para pruebas de seguridad informática (hacking ético) |
| **Lugar y fecha** | Quito, 2 de diciembre de 2026 |

> **Caso simulado.** NovaAndes Distribuciones S.A., las personas que firman por la empresa, el RUC, el teléfono, los dominios y las direcciones IP son **ficticios** y se crearon con fines académicos. Los dominios `.test` y el rango `192.0.2.0/24` están reservados para ejemplos y documentación, así que no apuntan a ningún sistema real.

## Contenido

```
.
├── carta/
│   ├── Carta_Autorizacion_Equipo1.pdf      # carta lista para entregar
│   └── Carta_Autorizacion_Equipo1.docx     # versión editable en Word
├── presentacion/
│   ├── Presentacion_Carta_Autorizacion_Equipo1.pdf   # 10 diapositivas en 16:9
│   └── fuente/                             # deck.json, deck.css y una HTML por diapositiva
├── scripts/
│   ├── generar_carta.js                    # regenera el .docx de la carta
│   └── exportar_presentacion.py            # regenera el PDF de la presentación
└── package.json
```

## El caso

NovaAndes Distribuciones S.A. es una pyme de Quito que distribuye y vende en línea productos de consumo masivo. Abrió su tienda en línea y una API de pedidos e inventario en octubre de 2026. Desde entonces procesa alrededor de 1.200 pedidos al mes y guarda datos personales de sus clientes. En noviembre de 2026 su área de TI registró intentos repetidos de inicio de sesión fallidos contra el panel administrativo. La Gerencia actúa como responsable del tratamiento de esos datos según la LOPDP y decidió contratar una evaluación independiente de seguridad.

## Qué establece la carta

- **Quién autoriza.** La Ing. María Fernanda Salazar Cevallos, Gerente General y Representante Legal de la empresa. El contacto técnico es el Ing. Diego Armando Paredes Vela, Jefe de TI.
- **Quién ejecuta.** El Equipo Auditor 1.
- **Alcance.** Cubre cuatro activos:

  | Activo | Identificador | Tipo de prueba |
  |---|---|---|
  | Tienda en línea | `https://tienda.novaandes.test` | Caja gris, con 2 cuentas de prueba |
  | API REST de pedidos e inventario | `https://api.novaandes.test/v1` | Caja gris, con token de prueba |
  | Perímetro de red | `192.0.2.0/28` | Caja negra, desde el exterior |
  | Entorno de pruebas (staging) | `https://staging.novaandes.test` | Caja gris, con explotación controlada |

- **Fuera de alcance.** El ERP y el sistema contable de producción, el correo corporativo, la pasarela de pagos, los servicios de terceros y los equipos personales de los empleados.
- **Periodo.** Del 3 al 11 de diciembre de 2026, de lunes a viernes, entre las 19:00 y las 23:00 (UTC-5). La explotación se permite solo en staging. En producción solo se hace reconocimiento y análisis no destructivo.
- **Metodología.** PTES como marco de fases, OWASP WSTG para la web y la API, y OSSTMM para el perímetro.
- **Prohibido.** Ataques de denegación de servicio (DoS) y pruebas de carga, ingeniería social, modificar o extraer datos reales, puertas traseras o pivoteo fuera de alcance, y divulgar hallazgos.
- **Datos y evidencia.** Si aparece un dato personal de forma incidental, el equipo se detiene, no lo copia y avisa a TI, actuando como encargado del tratamiento según la LOPDP. Cada evidencia lleva su hash SHA-256 y un acta de cadena de custodia según el art. 456 del COIP. Ante una emergencia, el equipo suspende las pruebas y avisa por teléfono en un máximo de 30 minutos.
- **Fundamento legal.** Los arts. 229, 230, 232 y 234 del COIP, el art. 66, numerales 19 y 21, de la Constitución de la República del Ecuador y la Ley Orgánica de Protección de Datos Personales.
- **Vigencia.** La carta rige solo durante el periodo de pruebas y la Gerencia puede revocarla por escrito en cualquier momento. Las Reglas de Enfrentamiento (RoE) y el Acuerdo de Confidencialidad (NDA) la complementan; si hay contradicción, prevalece la regla más restrictiva.

## Cómo regenerar los archivos

**Carta (.docx).** Requiere Node.js.

```bash
npm install
npm run carta
```

El PDF de la carta se obtiene exportando el `.docx` desde Word o LibreOffice:

```bash
soffice --headless --convert-to pdf --outdir carta carta/Carta_Autorizacion_Equipo1.docx
```

**Presentación (PDF).** Requiere Python 3 y conexión a internet para descargar las fuentes Space Grotesk e Inter de Google Fonts.

```bash
pip install playwright
python -m playwright install chromium
python scripts/exportar_presentacion.py
```

Las notas del expositor de cada diapositiva están en la etiqueta `<aside>` de su archivo en `presentacion/fuente/slides/`.

## Pendiente del pack legal

El taller del Módulo 1 evalúa un **pack legal** de tres documentos. Este repositorio contiene solo la Carta de Autorización. Faltan:

- [ ] Reglas de Enfrentamiento (RoE)
- [ ] Acuerdo de Confidencialidad (NDA)

---

Trabajo académico. Universidad Tecnológica Indoamérica, Quito, 2026.
