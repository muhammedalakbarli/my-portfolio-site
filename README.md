# my-portfolio-site

Source of my personal site, **[mahammadalakbarli.com](https://mahammadalakbarli.com)**: about, projects,
certificates, blog posts and contact, in Azerbaijani and English.

## How it works

It is a static site (plain HTML, CSS and JavaScript, no build step). Content comes from two places:

| Content | Source |
|---|---|
| Projects, certificates, blog posts | [Sanity](https://www.sanity.io) CMS, fetched in the browser (`js/fetch-*.js`) |
| Medium posts | `data/medium.json`, refreshed hourly by a GitHub Action |

## Layout

```
index.html            home page
pages/                about, projects, certificates, blogs, contact
css/                  one stylesheet per page + global.css
js/                   page scripts, Sanity fetchers, i18n (AZ/EN)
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

To edit content schemas, run the Sanity Studio:

```bash
cd my-portfolio
npm install
npm run dev
```
