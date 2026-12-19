# Weldex

Organizador de tareas del curso con compañeros que evolucionan, misiones semanales y combates contra Giratina. Cada paso del proyecto quita un punto de vida. La recompensa base al terminar el combate es de 350 XP.

[Ver la web del curso](https://studyquest-aula.silkyguppy13.chatgpt.site/)

## Cómo probarlo en tu computadora

1. Usa Node.js 24. Abre esta carpeta en VS Code y elige **Terminal → Nueva terminal**.
2. Ejecuta `node local.mjs` y abre [Weldex local](http://127.0.0.1:4178).
3. Crea una cuenta de prueba. Para probar la administración, usa los códigos locales que aparecen en la terminal. El nombre de la cuenta principal es Jadiel.
4. Para apagar el servidor pulsa **Ctrl + C**. Los datos de prueba se conservan en tu computadora.

El servidor local usa SQLite y las mismas funciones de cuentas y tareas que la web. No requiere instalar paquetes. Para ejecutar las pruebas del servidor, usa `node scripts/test-class.mjs`.

## Dónde está el código

| Archivo | Función |
| --- | --- |
| [app/home.html](app/home.html) | Pantallas y formularios |
| [public/style.css](public/style.css) | Diseño y temas |
| [public/script.js](public/script.js) | Tareas, pasos, XP, habilidades y evoluciones |
| [public/encounter.js](public/encounter.js) | Ataques, indicador de HP y derrota de Giratina |
| [public/world.js](public/world.js) | Escenarios y sprites |
| [public/account.js](public/account.js) | Registro e inicio de sesión |
| [public/photo.js](public/photo.js) | Formulario de proyectos y tareas |
| [worker/index.ts](worker/index.ts) | Rutas de la versión alojada |
| [worker/storage.js](worker/storage.js) | Permisos, cuentas, sesiones y progreso |
| [db/schema.ts](db/schema.ts) y [drizzle/](drizzle/) | Estructura de la base de datos y migraciones |

## Alcance de la copia

El código corresponde a la versión 52 del sitio, con un servidor adicional para pruebas locales. La base de datos del curso, las credenciales reales y el identificador del despliegue quedan fuera. El análisis automático de fotos está deshabilitado. Los cambios hechos en esta copia no se publican automáticamente en la web.
