# my-portfolio-site

Source of my personal site, **[mahammadalakbarli.com](https://mahammadalakbarli.com)**: selected work with case
studies, background, writing, certificates and contact, in English, Azerbaijani, Russian and German.

## How it works

It is a static site (plain HTML, CSS and JavaScript, no build step), hosted on Netlify. Pages are written in
English; `js/i18n.js` swaps in the other languages in the browser, based on the visitor's choice or browser
language.

| Content | Source |
|---|---|
| Work, about, certificates | Static HTML and `js/certificates.js` |
| Blog posts | Medium (`data/medium.json`, refreshed hourly by a GitHub Action) and [Sanity](https://www.sanity.io) CMS |
| Extra certificates | Sanity CMS, merged into the list in the browser |

## Layout

```
index.html            home page
work/ about/ writing/ certificates/ contact/   one index.html each
404.html              not-found page
css/site.css          design system (tokens, layout, components)
css/fonts.css         self-hosted Geologica, IBM Plex Sans and IBM Plex Mono
js/lang.js            picks the language before first paint
js/i18n.js            translations (EN/AZ/RU/DE)
js/hand.js            the fingerspelling hand on the home page (AzSLD landmarks)
js/writing.js         post list and reader (Medium + Sanity)
_headers _redirects   Netlify security headers and old-URL redirects
data/medium.json      Medium feed snapshot
scripts/              medium_to_json.py (used by the workflow)
my-portfolio/         Sanity Studio (content schemas)
.github/workflows/    medium.yml: hourly Medium sync
```

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Paths are root-absolute, so serve the repository root. Sanity requests are refused from localhost by CORS,
so Sanity posts appear only on the live site.

Hand landmarks come from the [AzSLD Fingerspelling](https://zenodo.org/records/14222948) dataset (CC BY 4.0).

To edit content schemas, run the Sanity Studio:

```bash
cd my-portfolio
npm install
npm run dev
```
