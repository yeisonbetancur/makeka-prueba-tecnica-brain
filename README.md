# DUCAP Web Application

Un modelo web que permite gestionar DUCAPs (Documentos Universales de Consumo y Atención de Proveedor) e interactuar con un agente de ventas impulsado por IA.

## 📋 Descripción del Proyecto

**DUCAP** es una aplicación que ayuda a los equipos de ventas a automatizar conversaciones usando documentos de conocimiento estructurados. La aplicación permite:

- **Chat en Tiempo Real**: Conversaciones con un agente de IA impulsado por DUCAPs
- **Gestión de DUCAPs**: Crear, editar, eliminar y activar documentos de conocimiento
- **Configuración de Tone**: Personalizar el tono y la voz del agente de IA por DUCAP
- **Interfaz Intuitiva**: Diseño moderno con animaciones y tema oscuro/claro

## 🛠️ Stack Tecnológico

| Componente | Tecnología |
|---|---|
| **Frontend** | Next.js 16.2.7, React 19, TypeScript, Tailwind CSS |
| **Backend** | FastAPI (Python), Uvicorn |
| **Base de Datos** | PostgreSQL via Supabase |
| **IA** | Anthropic API |
| **Autenticación** | Ninguna (sin auth) |

## 📁 Estructura del Proyecto

```
brain/
├── backbrain/          # Backend (FastAPI)
│   ├── main.py         # Aplicación principal
│   ├── database.py     # Conexión a BD
│   ├── routers/        # Endpoints de API
│   ├── requirements.txt # Dependencias Python
│   └── .env.local      # Variables de entorno
├── fronbrain/          # Frontend (Next.js)
│   ├── src/
│   │   ├── app/        # Rutas y layouts
│   │   ├── components/ # Componentes React
│   │   └── lib/        # Utilidades
│   ├── package.json    # Dependencias Node
│   └── .env.local      # Variables de entorno
└── README.md           # Este archivo
```

## 🚀 Instrucciones de Instalación

### Requisitos Previos

- **Python 3.9+** (para el backend)
- **Node.js 18+** (para el frontend)
- **npm** o **yarn** (gestor de paquetes de Node)

### Backend (FastAPI)

1. **Navega a la carpeta del backend:**
   ```bash
   cd backbrain
   ```

2. **Crea un entorno virtual (recomendado):**
   ```bash
   python -m venv venv
   ```

3. **Activa el entorno virtual:**
   
   **Windows:**
   ```bash
   venv\Scripts\activate
   ```
   
   **macOS/Linux:**
   ```bash
   source venv/bin/activate
   ```

4. **Instala las dependencias:**
   ```bash
   pip install -r requirements.txt
   ```

5. **Configura las variables de entorno:**
   - Archivo `.env.local` ya existe en `backbrain/`
   - Completa las variables necesarias (ver sección Variables de Entorno)

6. **Ejecuta el servidor de desarrollo:**
   ```bash
   python main.py
   ```
   
   El servidor estará disponible en: `http://localhost:8000`
   - Documentación de API: `http://localhost:8000/docs`

### Frontend (Next.js)

1. **Navega a la carpeta del frontend:**
   ```bash
   cd fronbrain
   ```

2. **Instala las dependencias:**
   ```bash
   npm install
   ```

3. **Configura las variables de entorno:**
   - Archivo `.env.local` ya existe en `fronbrain/`
   - Asegúrate de que `NEXT_PUBLIC_API_URL` apunte al backend local

4. **Ejecuta el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   
   La aplicación estará disponible en: `http://localhost:3000`

## 🔧 Variables de Entorno

### Backend (.env.local en backbrain/)

```env
# Supabase
SUPABASE_URL=tu_supabase_url_aqui
SUPABASE_KEY=tu_supabase_key_aqui

# API de IA
ANTHROPIC_API_KEY=tu_anthropic_api_key_aqui

# Base de datos (opcional)
DATABASE_URL=postgresql://usuario:contraseña@localhost:5432/ducap_db

# Entorno
ENVIRONMENT=development
DEBUG=True
```

### Frontend (.env.local en fronbrain/)

```env
# API del Backend
NEXT_PUBLIC_API_URL=http://localhost:8000

# Entorno
NEXT_PUBLIC_ENV=development
```

### Cómo obtener las variables de entorno:

1. **SUPABASE_URL y SUPABASE_KEY**: 
   - Accede a [supabase.com](https://supabase.com)
   - Crea un proyecto o usa uno existente
   - Ve a Settings → API → encontrarás la URL y la clave anónima

2. **ANTHROPIC_API_KEY**:
   - Registrate en [anthropic.com](https://anthropic.com)
   - Genera una API key en tu dashboard
   - Ten cuidado: no compartas esta clave públicamente

## 📝 Scripts Disponibles

### Backend
```bash
python main.py              # Ejecutar servidor con reload automático
```

### Frontend
```bash
npm run dev                 # Ejecutar servidor de desarrollo
npm run build              # Compilar para producción
npm start                  # Ejecutar versión compilada
npm run lint               # Ejecutar ESLint
```

## 🎯 Características Principales

### Vista de Chat (`/`)
- Interfaz de chat en tiempo real
- Mensajes del usuario a la derecha, de IA a la izquierda
- Respuestas de IA en streaming con animación de cursor
- Barra superior con DUCAP activo y badges de estado
- Icono de configuración en la esquina superior derecha
- Conversaciones efímeras (se reinician al refrescar)

### Gestor de DUCAPs (`/settings`)
- Tabla de todos los DUCAPs
- Columnas: Producto, Empresa, Estado, Base de Conocimiento, Fecha, Acciones
- Badges de estado: `Activo` (verde), `En revisión` (ámbar)
- Botón "Nuevo DUCAP" para crear nuevos documentos
- Solo un DUCAP activo a la vez

### Configuración de Tone (`/settings/[id]/brain`)
- Personalización del tono del agente por DUCAP
- Interfaz inmersiva con temática neural/cerebral

## 🧠 Endpoints de API Principales

```
GET    /health                      # Verificar estado del servidor
GET    /ducaps                      # Obtener todos los DUCAPs
POST   /ducaps                      # Crear nuevo DUCAP
GET    /ducaps/{id}                 # Obtener DUCAP específico
PUT    /ducaps/{id}                 # Actualizar DUCAP
DELETE /ducaps/{id}                 # Eliminar DUCAP
POST   /chat                        # Enviar mensaje al chat
POST   /tone                        # Actualizar configuración de tone
```

## 🐛 Solución de Problemas

### El frontend no se conecta al backend
- Verifica que el backend esté corriendo en `http://localhost:8000`
- Confirma que `NEXT_PUBLIC_API_URL` en `.env.local` es correcto
- Revisa los CORS en `main.py` del backend

### Error de API key de Anthropic
- Asegúrate de tener `ANTHROPIC_API_KEY` configurado en el `.env.local` del backend
- Verifica que la clave sea válida y tenga acceso a los modelos necesarios

### Base de datos no conecta
- Revisa que `SUPABASE_URL` y `SUPABASE_KEY` sean correctos
- Verifica la conexión a internet
- Comprueba que tu cuenta de Supabase esté activa

### Puerto 3000 o 8000 ya en uso
```bash
# Para encontrar qué está usando el puerto
# Windows
netstat -ano | findstr :3000

# macOS/Linux
lsof -i :3000
```

## 📚 Documentación Adicional

- [Next.js Documentation](https://nextjs.org/docs)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Supabase Documentation](https://supabase.com/docs)
- [Anthropic API Documentation](https://docs.anthropic.com/)

## 📄 Licencia

Este proyecto es parte del sistema DUCAP. Todos los derechos reservados.

---

**Desarrollado con ❤️ para mejorar las ventas impulsadas por IA**
