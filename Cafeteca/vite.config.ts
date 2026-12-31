import {createHash} from 'node:crypto';
import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig, type Plugin} from 'vite';

/** Crea dist/sw.js con la lista de archivos que hay que guardar para usar la app sin internet */
function sinConexion(): Plugin {
  let raiz = '';
  let salida = '';
  return {
    name: 'sin-conexion',
    apply: 'build',
    configResolved(config) {
      raiz = config.root;
      salida = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const archivos = readdirSync(salida, {recursive: true, withFileTypes: true})
        .filter((f) => f.isFile() && f.name !== 'sw.js')
        .map((f) => path.relative(salida, path.join(f.parentPath, f.name)).replaceAll('\\', '/'))
        .sort();
      const plantilla = readFileSync(path.join(raiz, 'src/sw.js'), 'utf8');
      const huella = createHash('sha256').update(plantilla);
      for (const archivo of archivos) huella.update(archivo).update(readFileSync(path.join(salida, archivo)));
      writeFileSync(
        path.join(salida, 'sw.js'),
        plantilla
          .replace("'__VERSION__'", JSON.stringify(huella.digest('hex').slice(0, 12)))
          .replace("['__ARCHIVOS__']", JSON.stringify(archivos)),
      );
    },
  };
}

export default defineConfig({
  // Rutas relativas: la app funciona en cualquier subcarpeta de GitHub Pages
  base: './',
  plugins: [react(), tailwindcss(), sinConexion()],
});
