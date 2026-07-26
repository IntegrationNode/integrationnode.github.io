# integrationnode.github.io

Página raíz de `integrationnode.com`: el hub que presenta los productos y la consultoría.

## Estructura

```
src/index.html              # plantilla del hub (única fuente editable de la landing)
src/services/index.html     # plantilla de la página de consultoría
src/services/thanks/        # plantilla de la confirmación del formulario (noindex)
locales/<lang>.json         # traducciones (en, es, fr, de, it, pt, nl, pl)
index.html, services/…      # generados (EN, en la raíz)
<lang>/…                    # generados por idioma
sitemap.xml                 # 16 URLs (hub + services × 8 idiomas)
odoo-integration-gmail-docs/  # redirects legacy a /gmail-odoo/
```

## Build

```bash
npm install
npm run build     # static-i18n src → dist, y copia dist/* a la raíz
```

Reglas al editar:

- El texto va **siempre** en `locales/*.json`, nunca escrito a mano en el HTML generado.
- Las rutas relativas (`style.css`, `fonts/…`) las rebasea `static-i18n` al subdirectorio de idioma. Los enlaces a otras zonas del dominio (`/services/`, `/gmail-odoo/`) van absolutos o desde raíz para que no se rebaseen.
- Al añadir un idioma: nuevo `locales/<lang>.json`, entrada en `-i` de los scripts de `package.json`, `hreflang` en las plantillas, entrada en `LANGUAGES` de los selectores y URLs en `sitemap.xml`.
- El formulario de `/services/` es Web3Forms: el `subject` lleva el idioma (`Consulting lead [es] — …`) y el `redirect` apunta al `thanks/` del idioma. Ambos son claves i18n.
