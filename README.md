# 📋 Gestor de Justificantes PAI

Sistema web para la gestión de justificantes académicos en el Centro Universitario de los Altos (CUAltos), diseñado para optimizar el proceso de revisión y control de faltas para estudiantes de nuevo ingreso.

## 🚀 Características Principales

### 👥 Roles de Usuario
El sistema cuenta con tres perfiles distintos con funcionalidades específicas:

#### 1. 👨‍🏫 Coordinador de Carrera
- **Dashboard General**: Vista panorámica del estado de los alumnos.
- **Gestión de Alumnos**: CRUD completo de estudiantes.
- **Revisión de Justificantes**: Validación de evidencias y gestión de faltas.
- **Reportes**: Generación de estadísticas y reportes de faltas.

#### 2. 👨‍🎓 Alumno
- **Registro de Faltas**: Envío de justificantes con evidencia digital.
- **Historial Personal**: Consulta de faltas pasadas y estado de las mismas.
- **Notificaciones**: Recepción de actualizaciones sobre el estado de sus justificantes.

#### 3. 🔐 Administrador
- **Gestión de Usuarios**: Administración de cuentas de coordinadores.
- **Configuración del Sistema**: Ajustes generales de la plataforma.
- **Auditoría**: Monitoreo de actividades del sistema.

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React 18+**: Librería principal para la interfaz de usuario.
- **Vite**: Entorno de desarrollo rápido y empaquetador.
- **Tailwind CSS**: Framework de estilos utilitarios.
- **Lucide React**: Librería de iconos modernos.
- **React Router DOM**: Enrutamiento del lado del cliente.

### Backend
- **Node.js**: Entorno de ejecución.
- **Express.js**: Framework web.
- **PostgreSQL**: Base de datos relacional.
- **Prisma**: ORM para la interacción con la base de datos.
- **JWT (JSON Web Tokens)**: Autenticación segura.
- **Bcrypt**: Encriptación de contraseñas.

## 📂 Estructura del Proyecto

```
Gestor_Justificantes_PAI/
├── Frontend/             # Interfaz de usuario (React)
│   ├── src/
│   │   ├── components/   # Componentes reutilizables
│   │   ├── pages/        # Vistas de la aplicación
│   │   ├── services/     # Peticiones a la API
│   │   └── App.jsx       # Componente principal
│   └── package.json
│
├── Backend/              # Lógica del servidor (Node.js)
│   ├── src/
│   │   ├── config/       # Configuración de la aplicación
│   │   ├── controllers/  # Lógica de negocio
│   │   ├── middleware/   # Middlewares (autenticación, etc.)
│   │   ├── routes/       # Definición de rutas API
│   │   ├── services/     # Servicios de base de datos
│   │   └── server.js     # Punto de entrada del servidor
│   ├── prisma/           # Esquema de base de datos
│   └── package.json
│
└── README.md             # Documentación del proyecto
```

## 🌐 URLs de Acceso

- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:3000`

## 📄 Licencia

Este proyecto es de código cerrado y pertenece al Centro Universitario de los Altos (CUAltos).