# Cafeteca (CaféLog)

Diario personal para apuntar tus cafés y cómo los preparas: espresso, V60 y cold brew.
Está pensado para el iPhone, se instala como una app y funciona sin internet.
No necesita cuenta, claves ni App Store.

## Instalarla en el iPhone

**No hay que descargar ninguna carpeta de este repositorio.** La app se instala desde su web:

1. En el iPhone, abre **Safari** y entra en **https://solfit05.github.io/Cafeteca/**
2. Pulsa el botón **Compartir** (el cuadrado con una flecha hacia arriba). Según tu versión
   de iOS, puede estar dentro del botón **···**.
3. Baja y elige **Añadir a pantalla de inicio**.
4. Si aparece la opción **Abrir como app web**, déjala activada. Pulsa **Añadir**.
5. Abre **CaféLog** desde su nuevo icono, la primera vez con internet.

A partir de ahí funciona también en modo avión. Para comprobarlo, activa el modo avión,
cierra la app y vuelve a abrirla.

Usa siempre el icono: Safari y la app instalada pueden guardar los datos por separado.

### Actualizarla

Abre la app con internet. Cuando aparezca «Hay una versión nueva de CaféLog», pulsa
**Actualizar**. Tus datos se conservan.

## Tus datos y las copias de seguridad

Los cafés, las fotos y las preparaciones se guardan **solo en tu iPhone**. Nadie más puede
verlos, pero si borras la app o pierdes el teléfono, los pierdes. Haz copias de vez en cuando.

Al final de cada pantalla está **Gestión de datos locales y copias de seguridad**:

- **Guardar copia:** elige «Guardar en Archivos» para conservarla en el iPhone o en iCloud.
- **Elegir archivo:** recupera una copia. La app la revisa y te avisa antes de sustituir tus datos.

La primera vez verás unos cafés de ejemplo. Puedes borrarlos o importar tu copia encima.

## Tener tu propia versión

Solo hace falta si quieres modificar la app y publicarla en tu cuenta de GitHub:

1. Pulsa **Fork**, arriba a la derecha, para crear tu copia del repositorio.
2. En tu copia, abre **Settings → Pages** y, en **Source**, elige **GitHub Actions**.
3. Abre la pestaña **Actions** y actívalas si te lo pide.
4. Elige **Comprobar y publicar → Run workflow**.
5. Cuando termine, tu web estará en `https://TU-USUARIO.github.io/Cafeteca/`. Instálala
   siguiendo los pasos de arriba.

Después, cada cambio en la rama `main` pasa las pruebas y, si van bien, actualiza la web.

## Qué hay en cada carpeta

| Carpeta | Contenido |
|---|---|
| `Cafeteca/src/` | El código de la app: pantallas, guardado y pruebas |
| `Cafeteca/public/` | El icono, la ficha de instalación y las fotos de ejemplo |
| `.github/workflows/` | Las instrucciones para comprobar y publicar la web |

### Probarla en un ordenador

Hace falta [Node.js](https://nodejs.org). Descarga el repositorio con **Code → Download ZIP**,
abre una terminal en la carpeta `Cafeteca` que hay dentro y ejecuta:

| Orden | Para qué |
|---|---|
| `npm install` | Instalar las piezas (solo la primera vez) |
| `npm run dev` | Abrir la app mientras haces cambios |
| `npm test` | Pasar las pruebas |
| `npm run lint` | Comprobar los tipos |
| `npm run build` | Crear la versión publicable en `Cafeteca/dist/` |

Las copias exportadas (`cafelog_*.json`) contienen datos personales. El `.gitignore` las
excluye: no las subas a GitHub.
