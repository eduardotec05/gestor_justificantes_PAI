# SIJAF — Sistema Interno de Justificación Automatizado de Faltas
## Dossier Técnico Integral de Contexto del Proyecto

Este documento consolida la especificación técnica completa, arquitectura de software, modelo de datos, requisitos funcionales y no funcionales, y contexto operativo del proyecto **SIJAF** (Sistema Interno de Justificación Automatizado de Faltas), desarrollado para el Centro Universitario de los Altos (CUAltos) de la Universidad de Guadalajara. Está diseñado como la fuente única de verdad para guiar el desarrollo de componentes, interfaces web y material de presentación institucional.

---

## 1. Ficha Técnica y Resumen General del Proyecto

* **Nombre del Sistema**: SIJAF — Sistema Interno de Justificación Automatizado de Faltas.
* **Institución**: Universidad de Guadalajara (UdeG) — Centro Universitario de los Altos (CUAltos), Tepatitlán de Morelos, Jalisco, México.
* **Programa Académico**: Licenciatura en Ingeniería en Computación.
* **Equipo de Desarrollo ("Code Wizards")**:
  * Lizeth Gutiérrez Torres (Líder de Análisis y Diseño de Interfaces / UX)
  * Diego Josuan Ornelas Durán (Líder de Arquitectura de Software y Lógica de Negocio)
  * Eduardo Domínguez Padilla (Especialista en Bases de Datos, Backend e Infraestructura DevOps)
* **Versión del Proyecto**: v1.0 (Noviembre de 2026).
* **Entorno Académico de Evaluación**: Proyecto Aplicador Integrador (PAI) — Fases de Diseño (6.º Semestre), Construcción (7.º Semestre) y Pruebas/Validación (8.º Semestre).
* **Propósito Central**: Digitalizar y automatizar de extremo a extremo el flujo de solicitud, revisión, dictaminación, emisión resolutiva y verificación de justificantes de inasistencia de la comunidad universitaria de CUAltos, reduciendo en un 70% el tiempo de respuesta y garantizando el cumplimiento estricto del Reglamento General de Evaluación y Promoción de Alumnos (RGEPA).

---

## 2. Planteamiento del Problema, Dominio Académico y Marco Normativo

### 2.1 Diagnóstico de la Problemática Actual
En el Centro Universitario de los Altos (CUAltos), con una matrícula aproximada de 4,500 a 4,540 estudiantes distribuidos en 15 licenciaturas e ingenierías, el proceso tradicional de justificación de inasistencias operaba de forma manual, presencial y fragmentada:
1. **Saturación Administrativa**: Los coordinadores de carrera deben recibir solicitudes físicas en papel, cotejar constancias de salud o de comisiones, calcular días transcurridos a mano, redactar dictámenes e informar a alumnos y profesores uno por uno.
2. **Riesgo de Incumplimiento Normativo**: Los alumnos frecuentemente rebasan el plazo legal para tramitar sus faltas debido a demoras en la entrega de documentos físicos o filas en coordinaciones.
3. **Pérdida de Evidencias e Inseguridad**: Documentos de salud sensibles y comprobantes se extravían o deterioran en expedientes físicos, careciendo de mecanismos criptográficos de verificación de autenticidad.
4. **Falta de Trazabilidad e Indicadores**: Ausencia de registros centralizados para analizar patrones de inasistencia, situaciones sanitarias o ausentismo reiterado.

### 2.2 Marco Normativo Institucional (UdeG - RGEPA)
El sistema se rige de manera estricta por el **Reglamento General de Evaluación y Promoción de Alumnos (RGEPA)** de la Universidad de Guadalajara, articulando los siguientes parámetros de negocio:
* **Artículo 53 & 54 (Plazo Normativo)**: La solicitud de justificación debe registrarse e ingresarse dentro de un límite infranqueable de **cinco (5) días hábiles** posteriores a la fecha inicial de la falta.
* **Límite Permisible de Inasistencias (Evaluación Ordinaria)**:
  * El reglamento exige un mínimo del **80% de asistencia** para conservar el derecho a ser evaluado en el periodo ordinario.
  * Por tanto, el sistema valida que las faltas a justificar no superen el **20% del total de horas lectivas** programadas para la asignatura en el ciclo escolar.
  * En casos excepcionales normados, se permite evaluar el derecho a examen extraordinario si la asistencia se mantiene entre el 65% y el 79% (hasta 35% de faltas justificadas bajo criterio de la autoridad).
* **Causales Normativas Válidas (`EnumMotivoNormativo`)**:
  1. `SALUD`: Situaciones médicas justificadas sustentadas por consulta o constancia oficial.
  2. `IMSS`: Citas o justificantes expedidos por el Instituto Mexicano del Seguro Social o Secretaría de Salud.
  3. `COMISION`: Representación oficial deportiva, académica, cultural o científica del CUAltos/UdeG.
  4. `IMPREVISTO`: Causas de fuerza mayor o emergencias familiares graves debidamente acreditadas.

### 2.3 Objetivos Medibles del Proyecto (SMART)
* **Tiempo de Respuesta**: Reducir en un **70%** el tiempo de ciclo del trámite (de 5 días promedio a < 24 horas hábiles).
* **Rendimiento de Renderizado**: Generar el oficio oficial en PDF con código QR en un tiempo $\le 2.0$ segundos bajo una carga de 100 usuarios concurrentes.
* **Integridad de Evidencias**: Garantizar el $100\%$ de sanitización de archivos (PDF/PNG/JPG $\le 5$ MB) mediante identificadores UUID v4 y hash SHA-256.
* **Trazabilidad de Seguridad**: Registrar en una bitácora inmutable el $100\%$ de los eventos de autenticación, dictaminación y escaneo QR con timestamp UTC, dirección IP e ID de usuario.

---

## 3. Stakeholders, Personas y Modelo de Impacto

| Stakeholder | Interés | Nivel de Poder / Impacto | Necesidad / Rol Clave en SIJAF |
| :--- | :--- | :--- | :--- |
| **Alumno / Estudiante** | Alto | Medio-Bajo | Iniciar solicitudes digitales desde laptop o smartphone, adjuntar evidencias, monitorear el estatus en tiempo real y descargar el oficio firmado. |
| **Coordinador de Carrera** | Alto | Alto | Filtrar expedientes por código (9 dígitos), revisar comprobantes en visor integrado, dictaminar (Aprobar/Rechazar/Cambios) y emitir oficio con firma digital. |
| **Docente / Profesor** | Medio | Medio | Verificar la validez del oficio escaneando el código QR con cualquier dispositivo móvil sin requerir inicio de sesión. |
| **Directivos y CTA (TI)** | Medio | Alto | Consultar reportes consolidados de inasistencias, monitorear disponibilidad ($99.0\%$) y gestionar roles RBAC. |
| **Entidad de Salud / Emisor** | Bajo | Medio | Expedir las constancias o comprobantes oficiales que respaldan las solicitudes. |

---

## 4. Especificación de Requisitos Funcionales (RF) y Matriz MoSCoW

| ID RF | Descripción Medible (Criterio SMART) | Prioridad MoSCoW | Caso de Uso | Criterio de Aceptación Verificable (Gherkin) |
| :--- | :--- | :--- | :--- | :--- |
| **RF-01** | Autenticar usuarios con credenciales únicas cifradas y controlar el acceso por rol (Alumno, Coordinador, Docente) en < 5 s. | **MUST HAVE** | CU-04 | **Dado** que el usuario ingresa credenciales válidas, **Cuando** se valida el hash, **Entonces** se emite un token JWT y se redirige a su panel. |
| **RF-02** | Enviar un token de restablecimiento de contraseña temporal con vigencia de 15 minutos al correo institucional en < 1 min. | **SHOULD HAVE** | CU-04 | **Dado** que el usuario solicita recuperación, **Cuando** el correo es válido, **Entonces** recibe un correo con enlace seguro de un solo uso. |
| **RF-03** | Permitir al alumno adjuntar comprobantes PDF o PNG/JPG (<= 5 MB) con previsualización en pantalla antes de enviar. | **MUST HAVE** | CU-01 | **Dado** que el alumno llena la solicitud, **Cuando** adjunta un archivo válido, **Entonces** se despliega el visor previo y habilita el botón de envío. |
| **RF-04** | Validar automáticamente que la fecha de falta no exceda el límite reglamentario de 5 días hábiles según el calendario escolar de CUAltos. | **MUST HAVE** | CU-01 | **Dado** que el alumno selecciona la fecha de inasistencia, **Cuando** esta supera los 5 días hábiles hacia atrás, **Entonces** el sistema bloquea el envío. |
| **RF-05** | Calcular el porcentaje acumulado de faltas e impedir el registro si el alumno excede el 20% máximo permitido por materia. | **MUST HAVE** | CU-01 | **Dado** que el alumno acumula >= 21% de faltas en la materia, **Cuando** intenta solicitar justificante, **Entonces** el sistema rechaza el registro. |
| **RF-06** | Registrar la solicitud capturando materia, profesor destinatario, fechas, horas, motivo normativo RGEPA y descripción. | **MUST HAVE** | CU-01 | **Dado** que las validaciones son exitosas, **Cuando** el alumno presiona 'Enviar', **Entonces** la solicitud queda en estado 'Pendiente' con folio temporal. |
| **RF-07** | Permitir al coordinador filtrar solicitudes y expedientes por código de estudiante (9 dígitos) o por nombre completo en < 1 s. | **MUST HAVE** | CU-02 | **Dado** que el coordinador está en su dashboard, **Cuando** ingresa el código de 9 dígitos, **Entonces** el sistema despliega el expediente completo en < 1 s. |
| **RF-08** | Generar el oficio oficial en PDF con folio consecutivo inmutable (ej. CUALTOS/COORD/2026/0142), sello digital y código QR al aprobar. | **MUST HAVE** | CU-02 | **Dado** que el coordinador aprueba la solicitud, **Cuando** confirma la resolución, **Entonces** se renderiza el PDF oficial con folio inmutable y QR. |
| **RF-09** | Despachar notificaciones por correo al coordinador al recibir una solicitud y al alumno cuando su trámite cambia de estado. | **SHOULD HAVE** | CU-01 / CU-02 | **Dado** que una solicitud cambia de estado, **Cuando** el servidor procesa el dictamen, **Entonces** envía un correo automático al alumno con el resultado. |
| **RF-10** | Desplegar una vista pública móvil sin login para que los docentes verifiquen la autenticidad del folio escaneando el código QR del oficio. | **MUST HAVE** | CU-03 | **Dado** que el docente escanea el QR del oficio, **Cuando** accede a la URL pública, **Entonces** se despliega la ficha pública confirmando la validez. |

---

## 5. Requisitos No Funcionales (RNF) — Estándar ISO/IEC 25010 / ISO/IEC 25002:2024

* **RNF-01 (Rendimiento / Renderizado PDF)**: El motor de generación de PDF (Puppeteer) debe renderizar y entregar el oficio en un tiempo <= 2.0 segundos bajo una carga constante de 100 usuarios concurrentes.
* **RNF-02 (Seguridad Criptográfica)**: Las contraseñas se cifran mediante algoritmos seguros de derivación de claves (Bcrypt costo >= 12). La sesión se gestiona con tokens JWT firmados (algoritmo HS256/RS256) con expiración máxima de 2 horas.
* **RNF-03 (Usabilidad / Eficiencia)**: Un estudiante debe completar y enviar una solicitud en un máximo de **3 clics/pasos** desde el panel principal.
* **RNF-04 (Disponibilidad Técnica)**: La plataforma debe mantener un uptime del **99.0%** durante todo el periodo lectivo ordinario de la UdeG.
* **RNF-05 (Portabilidad y Responsividad)**: Interfaz web responsiva compatible con navegadores de escritorio y móviles (Google Chrome v110+, Microsoft Edge v110+, Apple Safari v18+).
* **RNF-06 (Rendimiento de Red / Carga de Evidencias)**: El procesamiento, sanitización con UUID v4 y almacenamiento de evidencias (<= 5 MB) debe realizarse en un tiempo <= 3.0 segundos sobre conexiones de 10 Mbps.
* **RNF-07 (Escalabilidad / Concurrencia)**: El backend debe soportar un mínimo de **150 solicitudes simultáneas** en picos de demanda sin superar el 80% de CPU/RAM ni emitir errores 5xx.
* **RNF-08 (Fiabilidad / MTBF)**: Tiempo Medio Entre Fallas (MTBF) >= 720 horas continuas de operación ininterrumpida.
* **RNF-09 (Resiliencia / Recuperación)**: Ante fallas críticas, el Objetivo de Tiempo de Recuperación (RTO) es <= 30 minutos y el Objetivo de Punto de Recuperación (RPO) es <= 1 hora.
* **RNF-10 (Auditoría y Trazabilidad Inmutable)**: Registro automático del 100% de los eventos críticos en la colección `tbl_auditoria_log` almacenando timestamp UTC, ID de usuario, IP de origen y acción realizada.
* **RNF-15 (Latencia de Consulta Pública QR)**: La verificación pública vía escaneo QR debe resolver y mostrar el dictamen oficial en <= 2.0 segundos sobre redes 4G/5G móviles.

---

## 6. Casos de Uso Críticos (Especificación Estándar Cockburn)

### CU-01: Solicitar Justificante de Inasistencia
* **Actor Principal**: Alumno / Estudiante de CUAltos.
* **Actores Secundarios**: Servidor de Archivos (GridFS/Storage), Servidor SMTP Institucional.
* **Precondiciones**: Alumno autenticado con matrícula activa y sesión iniciada (`ALUMNO`).
* **Poscondiciones**: Solicitud guardada en estado `PENDIENTE`, comprobante almacenado y notificado a Coordinación.
* **Flujo Principal**:
  1. El alumno ingresa al módulo de solicitudes y selecciona "Nueva Solicitud".
  2. Selecciona la materia, fecha de inicio y fin de falta, motivo normativo RGEPA y redacta la justificación.
  3. El sistema valida automáticamente que las fechas estén dentro de los **5 días hábiles** normativos y que no exceda el **20%** de faltas.
  4. El alumno adjunta la evidencia digital (PDF/PNG <= 5 MB).
  5. El sistema procesa el archivo, calcula el hash SHA-256 y despliega la previsualización integrada en pantalla.
  6. El alumno confirma el envío. El sistema asigna el folio temporal, persiste el registro y despacha alerta por correo al Coordinador.
* **Flujos de Excepción**:
  * *3a (Plazo vencido)*: Si las fechas exceden los 5 días hábiles, el sistema bloquea el registro, muestra la restricción reglamentaria y termina el flujo.
  * *3b (Límite de faltas excedido)*: Si acumula > 20% de faltas en la materia, el sistema notifica el bloqueo normativo y cancela el trámite.
  * *4a (Archivo no válido/supera 5 MB)*: Muestra alerta de error de formato/tamaño y requiere adjuntar un nuevo archivo.

### CU-02: Dictaminar Solicitud y Emitir Oficio Oficial
* **Actor Principal**: Coordinador de Carrera.
* **Actores Secundarios**: Motor de Generación PDF (Puppeteer), Servidor SMTP.
* **Precondiciones**: Coordinador autenticado (`COORDINADOR`) con solicitudes pendientes en su carrera asignada.
* **Poscondiciones**: Solicitud actualizada (`APROBADO`, `RECHAZADO` o `REQUIERE_CAMBIOS`); si se aprueba, se emite el oficio inmutable con QR.
* **Flujo Principal**:
  1. El coordinador accede a su panel de gestión y filtra la lista de solicitudes pendientes.
  2. Selecciona una solicitud para abrir el expediente del estudiante y examinar las evidencias en el visor integrado.
  3. Selecciona la resolución: `APROBADO`.
  4. El sistema invoca al `PDFGeneratorService`, asigna un folio oficial consecutivo e inmutable (ej. `CUALTOS/COORD/2026/001`), genera la URL única con código QR y estampa la firma digital.
  5. El sistema guarda el oficio, cambia el estado de la solicitud y envía una notificación automática por correo al alumno con el enlace de descarga.

### CU-03: Validar Autenticidad de Oficio vía Código QR
* **Actor Principal**: Docente / Profesor de Asignatura.
* **Actores Secundarios**: Servidor Web Público SIJAF (`UI_Public_QRModule`).
* **Precondiciones**: El docente posee el oficio impreso o en PDF presentado por el estudiante con el código QR.
* **Poscondiciones**: El docente visualiza en el navegador de su dispositivo móvil el estado oficial e inmutable del documento.
* **Flujo Principal**:
  1. El docente escanea el código QR del oficio impreso con la cámara de su teléfono móvil.
  2. El navegador abre la URL pública de validación del sistema oficial de CUAltos.
  3. El servidor recibe la petición sin requerir contraseña (petición pública) y consulta la autenticidad del folio en la base de datos.
  4. El sistema muestra la ficha pública oficial: Nombre del estudiante, código, carrera, fechas/materias justificadas, folio oficial, sello y estado de validez (`VÁLIDO`, `REVOCADO`, `INEXISTENTE`).

---

## 7. Arquitectura de Software y Decisiones de Diseño

### 7.1 Estilo Arquitectónico: Monolito Modular en Capas
El proyecto adoptó el estilo de **Monolito Modular Organizado en Capas (N-Tier Logical Architecture)**, respaldado por la recomendación arquitectónica de Martin Fowler (*"Monolith First"*):

```
+-----------------------------------------------------------------------+
| Capa 1: Presentación (Frontend SPA)                                  |
| (React.js, Vite, Tailwind CSS / Material UI, Visor PDF/PNG)           |
+-----------------------------------------------------------------------+
                                   | (HTTPS / REST API - JSON + JWT)
+-----------------------------------------------------------------------+
| Capa 2: Controladores y Seguridad (Router Middleware)                |
| (Express.js Router, AuthMiddleware_RBAC, CORS, Express-Rate-Limit)   |
+-----------------------------------------------------------------------+
                                   | (In-Process Calls / Service API)
+-----------------------------------------------------------------------+
| Capa 3: Lógica de Negocio y Servicios (Backend Core)                 |
| (SolicitudManager, DictaminadorService, EvidenciaStorage, Puppeteer) |
+-----------------------------------------------------------------------+
                                   | (Database Drivers / ORM / ODM)
+-----------------------------------------------------------------------+
| Capa 4: Persistencia e Infraestructura de Datos                       |
| (Motor Relacional PostgreSQL 3FN / Base NoSQL MongoDB + GridFS)       |
+-----------------------------------------------------------------------+
```

### 7.2 Justificación de Decisiones Arquitectónicas (Trade-offs)
1. **¿Por qué NO Microservicios en esta etapa?**:
   * Para un equipo de 3 desarrolladores y un dominio acotado a CUAltos (4,500 alumnos), los microservicios introducen una sobrecarga operativa extrema ("Microservice Premium"): latencia de red en RPCs, complejidad de transacciones consolidadas (patrón Saga) e infraestructura costosa.
   * Un monolito modular mantiene acoplamiento bajo y alta cohesión interna, permitiendo que en el futuro los módulos (`PDFGenerator` o `QRModule`) se extraigan a microservicios independientes si el tráfico lo exige.
2. **¿Por qué NO MVC Clásico del lado del servidor?**:
   * MVC tradicional renderiza vistas HTML en el servidor (ej. EJS/Pug). Se descartó para mantener desacoplada la interfaz de usuario como una aplicación de página única (React SPA), permitiendo clientes ligeros móviles y de escritorio que consumen una API REST estandarizada.
3. **Defensa en Profundidad (Seguridad Multinivel)**:
   * La arquitectura en capas aísla la base de datos de la red pública. Toda petición debe atravesar la Capa 1 (HTTPS/TLS 1.3), la Capa 2 (verificación perimetral de firma JWT y rol RBAC) y la Capa 3 (validación de reglas de negocio RGEPA) antes de tocar los datos.

---

## 8. Diagrama de Componentes y Diagrama de Despliegue

### 8.1 Catálogo de Componentes del Sistema (12 Componentes)

1. **`UI_Alumno_Module` (React SPA)**: Interfaz web responsiva para registro de solicitudes, carga Drag & Drop de evidencias y consulta de historial.
2. **`UI_Coordinador_Module` (React SPA)**: Panel administrativo para búsqueda de alumnos por código, revisión de evidencias y dictaminación.
3. **`UI_Public_QRModule` (React SPA/SSR)**: Vista ultraligera pública para verificación móvil instantánea del código QR.
4. **`AuthMiddleware_RBAC` (Express Middleware)**: Intercepta peticiones HTTP, valida la vigencia del token JWT y restringe rutas según el rol (`ALUMNO`, `COORDINADOR`, `DOCENTE`).
5. **`AuthService` (Node.js/Express)**: Gestión de credenciales, derivación segura de claves, generación de tokens JWT y recuperación de cuenta.
6. **`SolicitudManagerService` (Node.js/Express)**: Procesamiento de solicitudes, cálculo de los 5 días hábiles normativos y validación del tope del 20% de faltas.
7. **`EvidenciaStorageService` (Node.js/Express)**: Validador MIME (PDF/PNG), límite de 5 MB, generación de UUID v4 y hash SHA-256 para integridad.
8. **`DictaminadorService` (Node.js/Express)**: Registro del dictamen (`APROBADO`, `RECHAZADO`, `REQUIERE_CAMBIOS`), asignación de folio inmutable y activación de la emisión del oficio.
9. **`PDFGeneratorService` (Node.js/Puppeteer)**: Renderizado asíncrono de la plantilla HTML/CSS oficial de CUAltos a PDF con el código QR incrustado.
10. **`QRVerificationService` (Node.js/Express)**: Endpoint público para consulta de la autenticidad e inmutabilidad del oficio.
11. **`AuditLoggerService` (Node.js/Express)**: Logger transversal para registro permanente en la BD del 100% de eventos de auditoría (Logins, Dictámenes, Escaneos QR).
12. **`NotificationService` (Node.js/Express)**: Módulo de despacho de correos electrónicos automáticos vía SMTP institucional UdeG.

### 8.2 Topología de Despliegue (5 Nodos)

* **Nodo 1: Dispositivo Cliente / Usuario (Físico)**: Navegador Web (Chrome/Edge/Safari) en smartphone, laptop o PC. Ejecuta los artefactos React SPA (`bundle.js`, `index.html`, Tailwind CSS).
* **Nodo 2: Servidor Web / Reverse Proxy Nginx (Virtual / Contenedor Docker)**:
  * Artefactos: `nginx.conf`, Certificados SSL/TLS (Let's Encrypt / UdeG CA), archivos estáticos servidos.
  * Protocolos: HTTPS (443) hacia afuera, HTTP Proxy Pass interno (puerto 5000) hacia el servidor de aplicación.
* **Nodo 3: Servidor de Aplicación Backend Node.js (Virtual / Contenedor Docker)**:
  * Artefactos: API REST en Node.js (`server.js`), `AuthService.js`, `SolicitudManager.js`, `PDFGenerator.js` (Headless Chromium / Puppeteer).
  * Protocolos: HTTP REST interno, SMTP (TCP 587/465), TCP 5432 / 27017 hacia la Base de Datos.
* **Nodo 4: Servidor de Base de Datos y Almacenamiento (Virtual / Contenedor Docker)**:
  * Artefactos: Motor de Base de Datos Relacional SQL / MongoDB, repositorio de almacenamiento seguro de evidencias.
  * Protocolos: TCP 5432 (PostgreSQL) / TCP 27017 (MongoDB) en red privada de Docker sin acceso público.
* **Nodo 5: Servidor SMTP UdeG (Servicio Institucional Externo)**:
  * Artefactos: Agente de Transferencia de Correo (MTA Mail Server Red UdeG).
  * Protocolos: SMTPS / STARTTLS (TCP 587/465).

---

## 9. Modelo de Datos, Diagrama E/R y Normalización 3FN

El modelo de datos relacional del SIJAF ha sido normalizado hasta la **Tercera Forma Normal (3FN)** para garantizar cero redundancias, eliminación de dependencias parciales y transitivas, e integridad referencial estricta.

### 9.1 Diagrama Entidad-Relación (E/R Lógico)

```
 [ USUARIO ] 1 ─── 0..* [ AUDITORIA_LOG ]
      │
      ├─── 0..1 [ ALUMNO ] 1 ─── 0..* [ SOLICITUD_JUSTIFICANTE ] 1 ─── 0..1 [ OFICIO_OFICIAL ]
      │                                       │                    │
      └─── 0..1 [ COORDINADOR ] 1 ─── 0..* ──┤                    └─── 1..* [ EVIDENCIA_DIGITAL ]
                                              │
                                              └─── 1..* [ DETALLE_INASISTENCIA ] ─── N:1 [ MATERIA ]
                                                             │
                                                             └─── N:1 [ PROFESOR ]
```

### 9.2 Diccionario de Datos Unificado (10 Tablas)

| Tabla | Campo | Tipo de Dato | Clave | Nulo | Descripción y Regla de Negocio | Ejemplo |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`tbl_usuario`** | `id_usuario` | `BIGINT` | **PK** | NO | Identificador primario auto-incrementable del usuario. | `1001` |
| **`tbl_usuario`** | `correo_institucional` | `VARCHAR(120)` | - | NO | Correo electrónico de dominio UdeG (Único). | `estudiante@alumnos.udg.mx` |
| **`tbl_usuario`** | `contrasena_hash` | `VARCHAR(255)` | - | NO | Hash cifrado de la contraseña. | `[HASH_BCRYPT]` |
| **`tbl_usuario`** | `rol` | `VARCHAR(20)` | - | NO | Rol de seguridad (`ALUMNO`, `COORDINADOR`, `DOCENTE`). | `ALUMNO` |
| **`tbl_usuario`** | `activo` | `BOOLEAN` | - | NO | Estado de la cuenta (`TRUE`/`FALSE`). | `TRUE` |
| **`tbl_usuario`** | `fecha_registro` | `TIMESTAMP` | - | NO | Fecha y hora UTC de creación en el sistema. | `2026-10-20 09:00:00` |
| **`tbl_alumno`** | `id_usuario` | `BIGINT` | **PK / FK** | NO | PK y FK hacia `tbl_usuario(id_usuario)`. | `1001` |
| **`tbl_alumno`** | `codigo_estudiante` | `VARCHAR(12)` | - | NO | Código oficial del estudiante UdeG (9 dígitos, Único). | `218745963` |
| **`tbl_alumno`** | `nombre_completo` | `VARCHAR(150)` | - | NO | Nombre y apellidos del estudiante. | `Diego Josuan Ornelas Durán` |
| **`tbl_alumno`** | `carrera` | `VARCHAR(100)` | - | NO | Licenciatura o ingeniería inscrita en CUAltos. | `Ingeniería en Computación` |
| **`tbl_alumno`** | `ciclo_escolar` | `VARCHAR(10)` | - | NO | Ciclo académico en curso. | `2026-B` |
| **`tbl_alumno`** | `total_inasistencias_acumuladas` | `INT` | - | NO | Contador histórico de horas faltadas justificadas. | `12` |
| **`tbl_coordinador`** | `id_usuario` | `BIGINT` | **PK / FK** | NO | PK y FK hacia `tbl_usuario(id_usuario)`. | `1002` |
| **`tbl_coordinador`** | `codigo_coordinador` | `VARCHAR(12)` | - | NO | Código de empleado/coordinador UdeG (Único). | `998877661` |
| **`tbl_coordinador`** | `nombre_completo` | `VARCHAR(150)` | - | NO | Nombre completo del coordinador de carrera. | `Dra. María Jesús de la Mora` |
| **`tbl_coordinador`** | `carrera_asignada` | `VARCHAR(100)` | - | NO | Carrera bajo su responsabilidad en CUAltos. | `Ingeniería en Computación` |
| **`tbl_coordinador`** | `departamento` | `VARCHAR(100)` | - | NO | Departamento académico adscrito. | `Estudios Organizacionales` |
| **`tbl_coordinador`** | `url_firma_digital` | `VARCHAR(500)` | - | NO | Ruta de almacenamiento de la imagen de firma. | `/firmas/coord_comp_2026.png` |
| **`tbl_materia`** | `id_materia` | `BIGINT` | **PK** | NO | Clave primaria identificadora de la materia. | `501` |
| **`tbl_materia`** | `codigo_materia` | `VARCHAR(15)` | - | NO | Clave oficial de la materia en UdeG (Única). | `I7038` |
| **`tbl_materia`** | `nombre_materia` | `VARCHAR(120)` | - | NO | Nombre de la asignatura académica. | `Ingeniería de Software II` |
| **`tbl_materia`** | `departamento` | `VARCHAR(100)` | - | NO | Departamento académico responsable. | `Ingenierías` |
| **`tbl_profesor`** | `id_profesor` | `BIGINT` | **PK** | NO | Clave primaria del docente. | `301` |
| **`tbl_profesor`** | `codigo_profesor` | `VARCHAR(12)` | - | NO | Código oficial de docente UdeG (Único). | `10293847` |
| **`tbl_profesor`** | `nombre_completo` | `VARCHAR(150)` | - | NO | Nombre y apellidos del profesor. | `Dr. Carlos Eduardo Martínez` |
| **`tbl_profesor`** | `correo_institucional` | `VARCHAR(120)` | - | NO | Correo electrónico de contacto institucional. | `carlos.martinez@cualtos.udg.mx` |
| **`tbl_solicitud_justificante`** | `id_solicitud` | `BIGINT` | **PK** | NO | Clave primaria de la solicitud. | `8001` |
| **`tbl_solicitud_justificante`** | `id_alumno` | `BIGINT` | **FK** | NO | FK hacia `tbl_alumno(id_usuario)`. | `1001` |
| **`tbl_solicitud_justificante`** | `id_coordinador` | `BIGINT` | **FK** | SÍ | FK hacia `tbl_coordinador(id_usuario)` (Nulo si está pendiente). | `1002` |
| **`tbl_solicitud_justificante`** | `folio_solicitud` | `VARCHAR(30)` | - | NO | Folio temporal de rastreo (Único). | `JUS-2026-0142` |
| **`tbl_solicitud_justificante`** | `fecha_solicitud` | `TIMESTAMP` | - | NO | Momento exacto de emisión del trámite. | `2026-10-20 10:15:00` |
| **`tbl_solicitud_justificante`** | `fecha_inicio_falta` | `DATE` | - | NO | Primer día de ausencia a clases. | `2026-10-15` |
| **`tbl_solicitud_justificante`** | `fecha_fin_falta` | `DATE` | - | NO | Último día de ausencia a clases. | `2026-10-16` |
| **`tbl_solicitud_justificante`** | `motivo_normativo` | `VARCHAR(50)` | - | NO | Causal RGEPA (`SALUD`, `IMSS`, `COMISION`, `IMPREVISTO`). | `SALUD` |
| **`tbl_solicitud_justificante`** | `descripcion_falta` | `TEXT` | - | NO | Exposición amplia redactada por el alumno. | `Atención médica por afección respiratoria.` |
| **`tbl_solicitud_justificante`** | `estado` | `VARCHAR(25)` | - | NO | Estado (`PENDIENTE`, `APROBADO`, `RECHAZADO`, `REQUIERE_CAMBIOS`). | `APROBADO` |
| **`tbl_solicitud_justificante`** | `dias_habiles_transcurridos` | `INT` | - | NO | Cálculo automático de días transcurridos. | `2` |
| **`tbl_detalle_inasistencia`** | `id_detalle` | `BIGINT` | **PK** | NO | Clave primaria del desglose de falta. | `9001` |
| **`tbl_detalle_inasistencia`** | `id_solicitud` | `BIGINT` | **FK** | NO | FK hacia `tbl_solicitud_justificante(id_solicitud)`. | `8001` |
| **`tbl_detalle_inasistencia`** | `id_materia` | `BIGINT` | **FK** | NO | FK hacia `tbl_materia(id_materia)`. | `501` |
| **`tbl_detalle_inasistencia`** | `id_profesor` | `BIGINT` | **FK** | NO | FK hacia `tbl_profesor(id_profesor)`. | `301` |
| **`tbl_detalle_inasistencia`** | `fecha_especifica_falta` | `DATE` | - | NO | Fecha exacta del día de la clase faltada. | `2026-10-15` |
| **`tbl_detalle_inasistencia`** | `horas_faltadas` | `INT` | - | NO | Horas de clase afectadas ese día. | `2` |
| **`tbl_evidencia_digital`** | `id_evidencia` | `BIGINT` | **PK** | NO | Clave primaria del comprobante subido. | `7001` |
| **`tbl_evidencia_digital`** | `id_solicitud` | `BIGINT` | **FK** | NO | FK hacia `tbl_solicitud_justificante(id_solicitud)`. | `8001` |
| **`tbl_evidencia_digital`** | `nombre_archivo_original` | `VARCHAR(255)` | - | NO | Nombre original del archivo adjunto. | `Constancia_Medica_Oct2026.pdf` |
| **`tbl_evidencia_digital`** | `tipo_mime` | `VARCHAR(50)` | - | NO | Tipo MIME (`application/pdf`, `image/png`, `image/jpeg`). | `application/pdf` |
| **`tbl_evidencia_digital`** | `tamano_bytes` | `BIGINT` | - | NO | Tamaño del archivo (<= 5,242,880 bytes). | `1458920` |
| **`tbl_evidencia_digital`** | `ruta_almacenamiento` | `VARCHAR(500)` | - | NO | UUID sanitizado / ruta interna del archivo. | `/evidencias/2026/f47ac10b-58cc.pdf` |
| **`tbl_evidencia_digital`** | `hash_sha256` | `VARCHAR(64)` | - | NO | Hash criptográfico para verificar la integridad. | `a591a6d40bf420404a011733cfb7b190d` |
| **`tbl_evidencia_digital`** | `fecha_carga` | `TIMESTAMP` | - | NO | Marca de tiempo de la subida. | `2026-10-20 10:16:00` |
| **`tbl_oficio_oficial`** | `id_oficio` | `BIGINT` | **PK** | NO | Clave primaria del oficio resolutivo. | `6001` |
| **`tbl_oficio_oficial`** | `id_solicitud` | `BIGINT` | **FK** | NO | FK única (1:1) hacia `tbl_solicitud_justificante`. | `8001` |
| **`tbl_oficio_oficial`** | `folio_oficial_inmutable` | `VARCHAR(50)` | - | NO | Folio formal definitivo emitiendo valor legal. | `CUALTOS/COORD/2026/0142` |
| **`tbl_oficio_oficial`** | `fecha_emision` | `TIMESTAMP` | - | NO | Fecha y hora exactas de dictaminación. | `2026-10-20 11:30:00` |
| **`tbl_oficio_oficial`** | `url_codigo_qr` | `VARCHAR(500)` | - | NO | URL pública de validación escaneable. | `/validar/0142` |
| **`tbl_oficio_oficial`** | `articulo_aplicado_rgepa` | `VARCHAR(50)` | - | NO | Fundamento reglamentario sustentante. | `Art. 54 RGEPA` |
| **`tbl_oficio_oficial`** | `sello_digital` | `TEXT` | - | NO | Firma digital/cadena de autenticidad. | `SELLO_DIGITAL_CUALTOS_e91f0a...` |
| **`tbl_oficio_oficial`** | `es_valido` | `BOOLEAN` | - | NO | Estado de vigencia legal (`TRUE`/`FALSE`). | `TRUE` |
| **`tbl_auditoria_log`** | `id_log` | `BIGINT` | **PK** | NO | Clave primaria de la bitácora de auditoría. | `5001` |
| **`tbl_auditoria_log`** | `id_usuario` | `BIGINT` | **FK** | SÍ | FK a `tbl_usuario(id_usuario)` (Nulo si falla login). | `1001` |
| **`tbl_auditoria_log`** | `marca_tiempo_utc` | `TIMESTAMP` | - | NO | Timestamp UTC del evento registrado. | `2026-10-20 10:15:01` |
| **`tbl_auditoria_log`** | `tipo_evento` | `VARCHAR(50)` | - | NO | Tipo de evento (`LOGIN_SUCCESS`, `DICTAMINAR`, `VERIFY_QR`). | `CREAR_SOLICITUD` |
| **`tbl_auditoria_log`** | `ip_origen` | `VARCHAR(45)` | - | NO | IP IPv4 o IPv6 desde donde se realizó la acción. | `127.0.0.1` |
| **`tbl_auditoria_log`** | `detalles_accion` | `TEXT` | - | NO | Metadatos detallados del evento en JSON/Texto. | `{"folio": "JUS-2026-0142", "materia": "I7038"}` |

---

## 10. Seguridad, Criptografía y Trazabilidad

1. **Autenticación y Control de Acceso Granular (RBAC)**:
   * **Bcrypt (costo >= 12)**: Protección contra ataques de fuerza bruta y diccionarios de sal.
   * **JSON Web Tokens (JWT)**: Tokens firmados con algoritmo HS256/RS256, expiración estricta de 2 horas. Payload con rol inyectado (`ALUMNO`, `COORDINADOR`, `DOCENTE`).
2. **Protección y Sanitización de Comprobantes**:
   * Los archivos subidos se renombran en el servidor mediante **UUID v4** de 128 bits para prevenir navegación por directorios o inyecciones de código malicioso.
   * Verificación de integridad mediante cálculo de **Hash SHA-256** al recibir la evidencia.
   * Validación de encabezados de archivo (MIME magic bytes) para admitir únicamente `application/pdf`, `image/png` e `image/jpeg`.
3. **Inmutabilidad y Verificación Pública vía QR**:
   * Cada oficio aprobado recibe una firma/sello digital único en combinación con el folio inmutable.
   * El código QR apunta a un endpoint público que no requiere inicio de sesión, permitiendo a los profesores cotejar en tiempo real la validez del oficio contra la base de datos oficial de CUAltos.

---

## 11. Viabilidad, Costos de Operación y Deuda Técnica Aceptada

### 11.1 Evaluación de Viabilidad Multidimensional
* **Viabilidad Técnica**: Viable. Basado en MERN Stack empaquetado en contenedores Docker, con almacenamiento de evidencias y autenticación JWT/Bcrypt.
* **Viabilidad Operativa**: Viable. Roles y responsabilidades claramente demarcados. Se cuenta con un plan de adopción respaldado por el Modelo de Aceptación de la Tecnología (TAM) y capacitaciones a coordinadores.
* **Viabilidad Económica**: Viable. Despliegue optimizado en arquitectura monolítica sobre servidores Linux/Docker del CUAltos o VPS institucional.
  * **Costo Estimado de Infraestructura**: **$400 MXN a $600 MXN / mes** (servidor cloud de 2vCPU, 4GB RAM, SSD 80GB, tráfico incluido).

### 11.2 Deuda Técnica Aceptada (Alcance V1.0)
1. **Despliegue de Colas Asíncronas (BullMQ/RabbitMQ)**: Para la V1.0, el renderizado de PDF y el envío de correos se procesan dentro de la misma transacción REST. Se posterga la implementación de colas distribuidas para la V2.0.
2. **Revisión por Visión Computacional / IA (OCR)**: Se excluye la pre-validación automática por IA de comprobantes externos por no ser factible en el tiempo/presupuesto del proyecto. En su lugar, la autenticidad se garantiza mediante la dictaminación humana asistida por el visor integrado y la emisión de oficios con código QR inmutable.
