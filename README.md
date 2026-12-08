# julianteusch.github.io

Personal website for Julian Teusch, published with GitHub Pages.

## Publications

`scripts/update-publications.mjs` (run weekly by GitHub Actions) fetches works from OpenAlex,
merges the curated records, writes `data/publications.json`, the publication pages and the sitemap,
and pre-renders the publication lists into `index.html` between the `<!-- publications:start -->`
and `<!-- preprints:start -->` markers. To regenerate everything from the existing data file
without contacting OpenAlex, run `PUBLICATIONS_SKIP_FETCH=1 node scripts/update-publications.mjs`.
