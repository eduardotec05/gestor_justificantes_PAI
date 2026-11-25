# Prototipo Navegable y Guía de Estilo — Figma (SIJAF)

**Proyecto:** SIJAF (Equipo Code Wizards · CUAltos, UdeG)  
**Versión:** v1.0 | **Última actualización:** Noviembre 2026

## Enlaces Verificables (Permiso de Lectura)

* **Prototipo Navegable (Figma):** [SIJAF — Proto (páginas 00–08)](https://www.figma.com/design/vPJ6mHRJ7bYSSbakiyR50S/SIJAF---Proto?node-id=162-1386&t=ZiiGTA4bdhtav01u-1)
* **Paquete de Diseño UI/UX (P06):** [SIJAF_PaqueteUIUX_v1.0](https://docs.google.com/document/d/1pqksbpi9ce49RSbcuIfV9d8r1-eJOKIRhbfa2xIrpQc/edit?usp=drivesdk)
* **Guía de Estilo (P06-D):** [SIJAF-P06D_Plantilla_Guia_Estilo.xlsx](https://drive.google.com/file/d/1Mmbqmig_Cyc0CII_0ofggTTSfFr-Pl3Q/view?usp=drivesdk)
* **Informe de Validación y Pruebas (P06-F):** [SIJAF_InformePrueba_v1.0](https://docs.google.com/document/d/12KIyAzMVJ9jAV8Kp-EfZmW4QHQvO27c85xbwCa3FHns/edit?usp=drivesdk)

## Pantallas Conectadas y Trazabilidad UI (`UI-01` a `UI-08`)

| ID | Pantalla | Ruta | Flujo |
| :--- | :--- | :--- | :--- |
| `UI-01` | Login, Registro y Recuperación | `/login`, `/register`, `/recuperar` | `FL-01` |
| `UI-02` | Panel Estudiante (KPIs + CTA) | `/home-student` | `FL-01` |
| `UI-03` | Nueva Solicitud + Visor PDF (`03e` error) | `/new-request` | `FL-01`, `FL-02` |
| `UI-04` | Mis Solicitudes (Historial + Filtros) | `/my-requests` | `FL-01`, `FL-02` |
| `UI-05` | Modal Detalle, Descarga PDF y Subsanación | Overlay (`04b`, `04c`) | `FL-01` |
| `UI-06` | Panel Coordinación y Búsqueda | `/home-coord` | `CU-02` |
| `UI-07` | Dictaminación y Emisión PDF+QR | `/pending-requests` | `CU-02` |
| `UI-08` | Verificación Pública QR Docente (sin login) | `/validar/:folio` | `CU-03` |
