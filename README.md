# millarpianoduo

Static website for the [Millar Piano Duo](https://millarpianoduo.ca).

## Stack

- Semantic HTML5, modern vanilla CSS, minimal vanilla ES6+ JavaScript
- No frameworks, bundlers, npm packages, or CSS preprocessors
- Hosted on Netlify from this repository (`main`); contact forms use Netlify Forms
- Videos use locally vendored [Able Player](https://ableplayer.github.io/ableplayer/) (YouTube/Vimeo via `<video>`, never raw iframes)
- Built for WCAG 2.2 Level AA

## Structure

| Path | Role |
| --- | --- |
| `index.html` | Language chooser (English / Français) |
| `en/` | English portal |
| `fr/` | French (Quebec) portal — mirrored pages, translated filenames |
| `css/`, `js/`, `fonts/`, `images/` | Shared assets |
| `captions/` | Local `.vtt` tracks |
| `vendor/ableplayer/` | Able Player + jQuery slim (video pages only) |
| `downloads/` | Press / program PDFs |
| `docs/` | Project documentation |

Each language portal is static HTML with its own `lang`, `hreflang`, and language-switcher links. There is no build step: the site root is the publish directory.
