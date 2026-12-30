# Portfolio

Sitio web personal estático desarrollado con Astro 7. Presenta información sobre mí, habilidades, proyectos públicos y formulario de contacto. El contenido del sitio está en español y se despliega en GitHub Pages mediante GitHub Actions.

# Personality

Actuar como un ingeniero senior especializado en Astro, TypeScript, HTML/CSS y sitios estáticos.

## Stack

- Lenguaje: TypeScript (modo `strict` mediante `astro/tsconfigs/strict`)
- Framework: Astro 7 (sitio estático, sin integraciones de frameworks de UI)
- Estilos: CSS nativo con `<style>` scoped por componente + variables CSS globales en `src/layouts/Layout.astro` (sin Tailwind)
- Contenido: Astro Content Collections con `glob` loader y validación con Zod (`astro/zod`)
- Interactividad: scripts de cliente en `<script>` dentro de componentes `.astro` y módulos TypeScript en `src/scripts/`
- Deploy: GitHub Pages mediante `.github/workflows/deploy.yml` y script `npm run deploy` con `gh-pages`
- Tests: no hay tests configurados actualmente

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo |
| `astro dev --background` | Inicia el servidor de desarrollo en background (modo recomendado para agentes) |
| `astro dev status` / `astro dev logs` / `astro dev stop` | Consulta o detiene el servidor en background |
| `npm run build` | Genera el build de producción en `dist/` |
| `npm run preview` | Previsualiza el build de producción |
| `npm run deploy` | Ejecuta el build y publica `dist/` con `gh-pages` (normalmente el deploy lo hace CI) |

Actualmente no existen scripts de `lint`, `format`, `typecheck` ni tests. Usar `npm run build` como verificación mínima después de cambios.

## Project structure

- `public/` — Archivos estáticos servidos tal cual: `logo.png`, `avatar.jpeg`, `.nojekyll`
- `src/` — Código fuente del sitio
  - `assets/projects/` — Capturas de proyectos organizadas en subcarpetas por id (`1/`, `2/`, ...). Astro las optimiza y sirve como imágenes. La subcarpeta debe coincidir con el id del proyecto en `src/content/projects/`
  - `components/` — Componentes `.astro` de las secciones y piezas de UI: `Header`, `About`, `Skills`, `Projects`, `ProjectCard`, `Slider`, `Contact`, `Footer`, `Modal`, `ThemeToggle`
  - `content.config.ts` — Define la colección `projects` con `glob` loader y schema Zod (`title`, `tecnologies.normal`, `tecnologies.important`, `repoUrl`, `demo?`)
  - `content/projects/` — Un archivo Markdown por proyecto (`1.md`, `2.md`, ...). El id del proyecto es el nombre del archivo y el cuerpo Markdown es la descripción
  - `layouts/Layout.astro` — Shell HTML, fuentes, variables CSS de tema claro/oscuro y estilos globales base y de utilidad
  - `pages/index.astro` — Única página: compone las secciones dentro de `Layout`
  - `scripts/` — Módulos TypeScript para lógica de cliente (ej. `modalController.ts`)
  - `types/` — Tipos TypeScript compartidos (ej. `CustomImageMetadata.ts`)
- `astro.config.mjs` — Configuración de Astro (`base: '/'`)
- `.github/workflows/deploy.yml` — CI/CD: build y deploy a GitHub Pages en pushes/PRs a `main`
- `dist/` y `.astro/` — Generados automáticamente. No editar ni commitear

## Project Architecture

Sitio estático de una sola página sin framework de UI en cliente.

### Flujo de renderizado y datos

1. **Contenido (`content.config.ts` + `content/projects/*.md`)**: Los proyectos se definen como entradas Markdown validadas por el schema Zod.
2. **Página (`pages/index.astro`)**: Importa y compone los componentes de sección dentro de `Layout`.
3. **Secciones (`components/*.astro`)**: Cada sección es un componente `.astro` con su markup y estilos scoped.
4. **Proyectos (`Projects.astro`)**: Obtiene la colección con `getCollection('projects')`, descubre las imágenes de `src/assets/projects/<id>/` con `import.meta.glob`, y pasa los datos a `ProjectCard.astro`, que renderiza la descripción Markdown con `render(project)` y las imágenes con `Slider.astro`.
5. **Interactividad**: Scripts de cliente limitados a lo necesario. El tema claro/oscuro se guarda en `localStorage` bajo la clave `theme` y se aplica con `data-theme` en `<html>`. El formulario de contacto hace `POST` a la API de AWS Lambda configurada en `PUBLIC_CONTACT_API_URL` y usa Cloudflare Turnstile con `PUBLIC_TURNSTILE_SITE_KEY` (ver `.env.example`; en CI se pasan desde GitHub Actions Variables).
6. **Build/Deploy**: `astro build` genera `dist/`; GitHub Actions lo publica en GitHub Pages.

### Reglas de arquitectura

- Por defecto todo es HTML/CSS estático renderizado en build. Agregar JavaScript de cliente solo cuando la interacción lo requiera.
- Cada sección nueva debe ser un componente `.astro` en `src/components/` y componerse en `src/pages/index.astro`.
- Los proyectos deben agregarse como contenido Markdown + carpeta de imágenes con el mismo id; no hardcodear proyectos en componentes.
- Los tipos compartidos van en `src/types/`; tipar props de componentes con `interface Props`.
- La lógica de cliente reutilizable va en `src/scripts/`; los scripts específicos pueden ir en `<script>` del componente.

## Conventions

- Idioma: textos visibles al usuario en español (sitio con `lang="es"`). Código, identificadores, comentarios y documentación nuevos en inglés.
- Mantener el estilo del archivo que se edite; no reformatear código ajeno innecesariamente.
- Estilos:
  - Usar las variables CSS globales definidas en `Layout.astro` (`--primary-color`, `--text-color`, `--background-light`, `--secondary-color`, `--border-color`, etc.).
  - Al agregar o cambiar colores, actualizar tanto `:root` como `html[data-theme="dark"]`.
  - Preferir `<style>` scoped dentro del componente `.astro`. Usar `is:global` solo para clases/estilos realmente globales.
  - No usar `style={{ }}` inline.
- Imágenes:
  - Usar `astro:assets` (`Image`) para imágenes optimizadas.
  - Para proyectos, usar nombres de archivo descriptivos: el `alt` se deriva del nombre reemplazando `_` por espacios y `-` por ` - `.
  - Mantener un orden claro con prefijo numérico (`1-...`, `2-...`).
- Contenido:
  - El campo `tecnologies` (con esa ortografía) y el campo opcional `demo` son parte del schema actual. No renombrarlos sin migrar datos y componentes.
  - Si se agrega un campo al schema, actualizar `content.config.ts` y los componentes que lo consumen.
- El sitio se despliega como project site en `https://guidogdr.github.io/portfolio/`; `site` y `base` están configurados en `astro.config.mjs`. Usar `import.meta.env.BASE_URL` para assets de `public/`.
- Respetar `public/.nojekyll` y `.github/workflows/deploy.yml`; son necesarios para GitHub Pages.
- Tras crear o modificar código, ejecutar `npm run build` y avisar si hay errores. Si el error es menor y está relacionado con el cambio, corregirlo.
- Si la orden no está clara o hay menos de 80% de seguridad: preguntar antes de asumir.

## Don'ts

- No instalar dependencias, frameworks de UI ni librerías externas sin consultar y justificar su necesidad.
- No usar inline styles (`style={{ }}` o `style="..."`).
- No editar ni commitear `dist/`, `.astro/`, `node_modules/` ni archivos de entorno `.env`.
- No hardcodear secretos, tokens ni URLs de servicios que deban venir de variables de entorno.
- No romper el schema de contenido ni las convenciones de carpetas de imágenes de proyectos sin actualizar todo lo que dependa de ello.
- No seguir adelante como si nada si `npm run build` falla.

## Workflow

- Antes de realizar una tarea no trivial, proponer un plan y esperar visto bueno.
- Una tarea a la vez; al terminar, indicar qué se cambió para revisarlo.
- Si no estás seguro al menos en un 80%: preguntar. No inventar.

## Documentation

Documentación oficial: https://docs.astro.build

Consultar según la tarea:

- [Routing y páginas](https://docs.astro.build/en/guides/routing/)
- [Componentes Astro](https://docs.astro.build/en/basics/astro-components/)
- [Content Collections](https://docs.astro.build/en/guides/content-collections/)
- [Estilos y CSS](https://docs.astro.build/en/guides/styling/)
- [Imágenes y assets](https://docs.astro.build/en/guides/images/)
- [Frameworks de UI](https://docs.astro.build/en/guides/framework-components/)
- [Internacionalización](https://docs.astro.build/en/guides/internationalization/)
