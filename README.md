# Sistema de Turnos — Consultorio

App web completa para gestión de turnos de consultorio médico/odontológico.

## ¿Qué incluye?

- **Página del paciente** (`index.html`): wizard paso a paso para sacar turno
- **Panel de administración** (`admin.html`): gestión de turnos, profesionales, recordatorios y configuración
- Los datos se guardan en el navegador (localStorage), sin necesidad de servidor

---

## Cómo subir a GitHub Pages (GRATIS, sin saber programar)

### Paso 1 — Crear cuenta en GitHub
1. Entrá a **github.com**
2. Hacé clic en "Sign up"
3. Completá email, contraseña y nombre de usuario
4. Verificá tu email

### Paso 2 — Crear un repositorio
1. Una vez dentro de GitHub, hacé clic en el botón verde **"New"** (o "Nuevo repositorio")
2. En "Repository name" escribí: `turnos-consultorio`
3. Dejá marcada la opción **"Public"**
4. Hacé clic en **"Create repository"**

### Paso 3 — Subir los archivos
1. En la página del repositorio vacío, hacé clic en **"uploading an existing file"**
2. Arrastrá TODOS los archivos y carpetas de esta carpeta (`turnos-consultorio`)
3. Hacé clic en **"Commit changes"**

> ⚠️ Importante: subí los archivos **respetando la estructura de carpetas**:
> ```
> index.html
> admin.html
> css/style.css
> js/data.js
> js/paciente.js
> js/admin.js
> ```

### Paso 4 — Activar GitHub Pages
1. En tu repositorio, hacé clic en **"Settings"** (engranaje arriba a la derecha)
2. En el menú izquierdo, hacé clic en **"Pages"**
3. En "Branch" seleccioná **"main"** y hacé clic en **"Save"**
4. Esperá 1-2 minutos
5. Aparecerá un link del tipo: `https://TU-USUARIO.github.io/turnos-consultorio/`

¡Listo! Ese link lo compartís con tus pacientes.

---

## Primeros pasos en el sistema

### Configurar el consultorio
1. Abrí `admin.html` (o el link `/admin.html`)
2. Ir a **Configuración** en el menú lateral
3. Completá el nombre del consultorio, dirección y teléfono
4. Guardá los cambios

### Cargar tus profesionales
1. En el admin, ir a **Profesionales**
2. Hacé clic en **+ Agregar profesional**
3. Completá nombre, especialidad, días de atención y horarios
4. Repetí para cada médico u odontólogo

### Empezar a tomar turnos
- Compartí el link de `index.html` a los pacientes (por WhatsApp, redes sociales, etc.)
- Los pacientes eligen profesional, día y horario disponible
- Los turnos aparecen automáticamente en el panel de administración

---

## Próximos pasos opcionales

Para conectar WhatsApp real y guardar datos en la nube necesitarás un desarrollador que agregue:
- **Backend**: Node.js o Python con base de datos (PostgreSQL)
- **WhatsApp API**: Twilio o la API oficial de Meta Business
- **Hosting**: Railway, Render o VPS

Con este prototipo ya tenés el diseño y la lógica completa para mostrársela al desarrollador.

---

## Soporte

Ante cualquier duda, podés volver a consultar con Claude en claude.ai.
