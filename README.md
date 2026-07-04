# LD-Innovations

Calendarizar Citas - Clínica Dental Morales

## 📁 Estructura del Proyecto

```
LD INNOVATION/
├── prubauno.html    # Página principal (HTML)
├── style.css        # Estilos modulares (CSS variables + componentes)
├── logic.js         # Lógica de la aplicación (React)
└── README.md        # Esta documentación
```

## 🚀 Cómo Hacerla Funcionar

### Opción 1: Servidor Local (Recomendado)

1. **Instalar un servidor simple** (si no tienes uno):

   ```bash
   # Opción A: Con Node.js
   npx serve

   # Opción B: Con Python
   python -m http.server 8000

   # Opción C: Con PHP (si tienes XAMPP/WAMP)
   # Coloca la carpeta en htdocs y accede vía http://localhost/
   ```

2. **Abrir en el navegador**:
   - Si usaste `npx serve`: `http://localhost:3000`
   - Si usaste Python: `http://localhost:8000`
   - Si usaste XAMPP: `http://localhost/LD%20INNOVATION`

### Opción 2: Archivo Directo (Solo navegadores modernos)

Abre directamente `prubauno.html` en tu navegador. **Funciona**, pero para desarrollo
se recomienda usar un servidor para evitar problemas de CORS.

## 📋 Componentes Modulares

### 1. style.css
Contiene:
- **Variables CSS** (`--background`, `--primary`, `--accent`, etc.)
- **Estilos base** (reset, tipografía, scrollbar)
- **Clases de componentes** (`.card`, `.input`, `.btn-primary`, `.btn-secondary`)
- **Utilidades** (colores, flexbox, responsive)

### 2. logic.js
Contiene:
- **Constantes**: servicios, horarios, citas de ejemplo, usuarios admin
- **Helpers**: formateo de fechas, cálculos de disponibilidad
- **Componentes React**: `App`, `Field`, `InputIcon`, `Icon`
- **Estado**: gestión de citas, autenticación, filtros

### 3. prubauno.html
Estructura:
- Enlaces a fuentes externas (Google Fonts, Tailwind, React)
- Contenedor `#root` para React
- Scripts de carga ordenada

## 🔐 Credenciales de Acceso

| Usuario | Contraseña | Rol |
|---------|------------|-----|
| dr.morales | clinica2026 | Administrador |
| recepcion | turno1234 | Recepción |

## 🎨 Personalización

### Cambiar colores
Edita las variables en `style.css`:
```css
:root {
  --primary: #2d5016;        /* Color principal */
  --accent: #c45e2a;         /* Color de acento */
  --background: #f5f0e8;     /* Color de fondo */
}
```

### Agregar nuevos servicios
Edita `SERVICE_TYPES` en `logic.js`:
```javascript
const SERVICE_TYPES = [
  // ... existentes
  { 
    id:"nuevo_servicio", 
    label:"Nombre del Servicio",
    desc:"Descripción",
    duration:"30 min",
    dot:"#hexcolor"
  }
];
```

### Modificar horarios disponibles
Edita `TIME_SLOTS` y `UNAVAILABLE` en `logic.js`.

## 📱 Funcionalidades

- ✅ Agendar citas con selección de tratamiento, fecha y hora
- ✅ Validación de formularios
- ✅ Panel de control para staff
- ✅ Búsqueda y filtros de citas
- ✅ Confirmación y cancelación de citas
- ✅ Login de administrador

## 🛠️ Tecnologías Usadas

- **React 18** (CDN) - Biblioteca de interfaz
- **ReactDOM 18** (CDN) - Renderizado
- **Babel Standalone** (CDN) - JSX en navegador
- **Tailwind CSS** (CDN) - Utility classes (configuración mantenida)
- **CSS Variables** - Tema y colores

## 📝 Notas de Desarrollo

- El proyecto usa CDNs para simplificar la implementación
- Para producción, considera:
  - Usar React con build (Vite, Webpack, Next.js)
  - Implementar backend real (Node.js, PHP, etc.)
  - Base de datos en lugar de `MOCK_APPOINTMENTS`
  - Validación del lado del servidor

## 👥 Autor

Clínica Dental Morales - Sistema de Agendamiento