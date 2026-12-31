# Cafeteca (CaféLog)

Diario personal de cafés y preparaciones (espresso, V60 y cold brew) para el iPhone.
Es una web instalable que funciona sin internet. No usa servidor, cuentas ni claves.

## Tus datos

Los cafés, las fotos y las preparaciones se guardan solo en el dispositivo (IndexedDB).
Si pierdes el teléfono o borras la app, los pierdes: exporta una copia de vez en cuando
desde «Gestión de datos locales y copias de seguridad».

Las copias (`cafelog_*.json`) contienen datos personales. El `.gitignore` las excluye:
no las subas a GitHub.

## Uso en el ordenador

Hace falta Node.js.

| Orden | Para qué |
|---|---|
| `npm install` | Instalar las piezas (solo la primera vez) |
| `npm run dev` | Abrir la app para hacer cambios |
| `npm test` | Pasar las pruebas del guardado y las copias |
| `npm run lint` | Comprobar los tipos |
| `npm run build` | Crear la versión publicable en `dist/` |

`dist/` son solo archivos estáticos y funciona en cualquier subcarpeta, como en GitHub Pages.
