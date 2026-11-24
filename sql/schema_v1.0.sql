-- ==============================================================================
-- SISTEMA INTERNO DE JUSTIFICACIÓN AUTOMATIZADO DE FALTAS (SIJAF)
-- Centro Universitario de los Altos (CUAltos) - Universidad de Guadalajara
-- Equipo: Code Wizards (Lizeth Gutiérrez Torres, Diego Josuan Ornelas Durán,
--         Eduardo Domínguez Padilla)
-- Script DDL de Base de Datos Relacional (PostgreSQL 16 / 3FN)
-- Archivo: /sql/schema_v1.0.sql | Versión: v1.0 | Fecha: 2026-11-24
-- Trazabilidad congelada: TB-01 a TB-09 (alineado a P05 Diccionario y DDS §4.2)
-- ==============================================================================

-- TB-01 · Catálogo Base Institucional de Carreras (3FN) — RF-06, RF-07
CREATE TABLE tbl_carrera (
    id_carrera INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    clave_carrera VARCHAR(10) NOT NULL UNIQUE,
    nombre_carrera VARCHAR(120) NOT NULL,
    division_departamento VARCHAR(120) NOT NULL
);

-- TB-02 · Catálogo de Motivos Normativos (RGEPA Art. 53) — RF-04, RF-06
CREATE TABLE tbl_catalogo_motivo (
    id_motivo INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    clave_motivo VARCHAR(30) NOT NULL UNIQUE,
    descripcion_motivo VARCHAR(150) NOT NULL,
    articulo_rgepa VARCHAR(50) NOT NULL
);

-- TB-03 · Identidad, Autenticación y Control de Acceso (RBAC) — RF-01, RF-02
-- Regla de seguridad: El registro público asigna por defecto rol 'ALUMNO'.
-- Los roles 'COORDINADOR' y 'ADMIN' se registran exclusivamente desde panel admin.
CREATE TABLE tbl_usuario (
    id_usuario BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    correo_institucional VARCHAR(120) NOT NULL UNIQUE,
    contrasena_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL DEFAULT 'ALUMNO'
        CHECK (rol IN ('ALUMNO', 'COORDINADOR', 'ADMIN')),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ultimo_login TIMESTAMP NULL
);

-- TB-04 · Perfil Alumno (Especialización 1:1 de TB-03) — RF-01, RF-05, RF-06
CREATE TABLE tbl_alumno (
    id_usuario BIGINT PRIMARY KEY,
    codigo_estudiante VARCHAR(12) NOT NULL UNIQUE,
    nombre_completo VARCHAR(150) NOT NULL,
    id_carrera INT NOT NULL,
    ciclo_ingreso VARCHAR(10) NOT NULL,
    total_dias_justificados_acumulados INT NOT NULL DEFAULT 0
        CHECK (total_dias_justificados_acumulados >= 0),
    CONSTRAINT fk_alumno_usuario FOREIGN KEY (id_usuario)
        REFERENCES tbl_usuario(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_alumno_carrera FOREIGN KEY (id_carrera)
        REFERENCES tbl_carrera(id_carrera) ON DELETE RESTRICT
);

-- TB-05 · Perfil Coordinador de Carrera (Especialización 1:1 de TB-03) — RF-07, RF-08
CREATE TABLE tbl_coordinador (
    id_usuario BIGINT PRIMARY KEY,
    codigo_coordinador VARCHAR(12) NOT NULL UNIQUE,
    nombre_completo VARCHAR(150) NOT NULL,
    id_carrera_asignada INT NOT NULL,
    departamento VARCHAR(120) NOT NULL,
    CONSTRAINT fk_coordinador_usuario FOREIGN KEY (id_usuario)
        REFERENCES tbl_usuario(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_coordinador_carrera FOREIGN KEY (id_carrera_asignada)
        REFERENCES tbl_carrera(id_carrera) ON DELETE RESTRICT
);

-- TB-06 · Expediente de Solicitud de Justificante — RF-04, RF-05, RF-06, RF-08, RF-09
-- Estandarizado por rango de fechas lectivas (sin dependencia directa de SIIAU).
CREATE TABLE tbl_solicitud_justificante (
    id_solicitud BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    folio_solicitud VARCHAR(30) NOT NULL UNIQUE,
    id_alumno BIGINT NOT NULL,
    id_coordinador BIGINT NULL,
    id_motivo INT NOT NULL,
    ciclo_escolar VARCHAR(10) NOT NULL,
    fecha_solicitud TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_inicio_falta DATE NOT NULL,
    fecha_fin_falta DATE NOT NULL,
    total_dias_falta INT NOT NULL CHECK (total_dias_falta > 0),
    descripcion_falta TEXT NOT NULL,
    estado VARCHAR(25) NOT NULL DEFAULT 'PENDIENTE'
        CHECK (estado IN ('PENDIENTE', 'APROBADA', 'RECHAZADA', 'REQUIERE_CAMBIOS', 'CANCELADA')),
    dias_habiles_transcurridos INT NOT NULL DEFAULT 0
        CHECK (dias_habiles_transcurridos >= 0 AND dias_habiles_transcurridos <= 5),
    comentario_dictamen TEXT NULL,
    fecha_dictamen TIMESTAMP NULL,
    CONSTRAINT fk_solicitud_alumno FOREIGN KEY (id_alumno)
        REFERENCES tbl_alumno(id_usuario) ON DELETE RESTRICT,
    CONSTRAINT fk_solicitud_coordinador FOREIGN KEY (id_coordinador)
        REFERENCES tbl_coordinador(id_usuario) ON DELETE SET NULL,
    CONSTRAINT fk_solicitud_motivo FOREIGN KEY (id_motivo)
        REFERENCES tbl_catalogo_motivo(id_motivo) ON DELETE RESTRICT,
    CONSTRAINT chk_fechas_falta CHECK (fecha_fin_falta >= fecha_inicio_falta)
);

-- TB-07 · Evidencias Digitales y Comprobantes Adjuntos — RF-03
CREATE TABLE tbl_evidencia_digital (
    id_evidencia BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_solicitud BIGINT NOT NULL,
    nombre_archivo_original VARCHAR(255) NOT NULL,
    tipo_mime VARCHAR(50) NOT NULL
        CHECK (tipo_mime IN ('application/pdf', 'image/png', 'image/jpeg')),
    tamano_bytes BIGINT NOT NULL
        CHECK (tamano_bytes > 0 AND tamano_bytes <= 5242880), -- Límite 5 MB
    ruta_almacenamiento VARCHAR(500) NOT NULL,
    hash_sha256 VARCHAR(64) NOT NULL,
    fecha_carga TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_evidencia_solicitud FOREIGN KEY (id_solicitud)
        REFERENCES tbl_solicitud_justificante(id_solicitud) ON DELETE CASCADE
);

-- TB-08 · Oficio Oficial Resolutivo (Verificación Pública Docente con QR) — RF-08, RF-10
CREATE TABLE tbl_oficio_oficial (
    id_oficio BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_solicitud BIGINT NOT NULL UNIQUE,
    folio_oficial_inmutable VARCHAR(50) NOT NULL UNIQUE,
    fecha_emision TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    url_codigo_qr VARCHAR(500) NOT NULL,
    articulo_aplicado_rgepa VARCHAR(50) NOT NULL,
    sello_digital TEXT NOT NULL,
    es_valido BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_oficio_solicitud FOREIGN KEY (id_solicitud)
        REFERENCES tbl_solicitud_justificante(id_solicitud) ON DELETE RESTRICT
);

-- TB-09 · Auditoría y Trazabilidad Inmutable (ISO/IEC 25010 y LGPDPPSO) — RF-01, RF-10, RNF-10
CREATE TABLE tbl_auditoria_log (
    id_log BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_usuario BIGINT NULL,
    marca_tiempo_utc TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tipo_evento VARCHAR(50) NOT NULL,
    ip_origen VARCHAR(45) NOT NULL,
    detalles_accion TEXT NOT NULL,
    CONSTRAINT fk_auditoria_usuario FOREIGN KEY (id_usuario)
        REFERENCES tbl_usuario(id_usuario) ON DELETE SET NULL
);

-- Índices para optimización de consultas de alta concurrencia (RNF-01, RNF-07, RNF-15)
CREATE INDEX idx_solicitud_alumno ON tbl_solicitud_justificante(id_alumno);
CREATE INDEX idx_solicitud_estado ON tbl_solicitud_justificante(estado);
CREATE INDEX idx_solicitud_ciclo ON tbl_solicitud_justificante(ciclo_escolar);
CREATE INDEX idx_oficio_folio ON tbl_oficio_oficial(folio_oficial_inmutable);
CREATE INDEX idx_auditoria_tiempo ON tbl_auditoria_log(marca_tiempo_utc);
