# Correct nested route detection in validate-ssr-head

## Problem

`validate-ssr-head.mjs` excludes every `index.html` basename from its prerendered-route count via `UTIL = /(?:^|\/)(?:404|500|offline|index)\.html$/`. `prerender-spa.mjs` writes each prerendered route to its own directory as `dist/<route>/index.html`, so a site with 22 prerendered routes is counted as `prerendered === 0`. Combined with a `/* → /index.html 200` SPA fallback and a multi-route sitemap, this falsely fails `seo.client_only_head`.

## Outcome

Count nested route documents (`dist/<route>/index.html`) as prerendered route HTML, while continuing to exclude only the root `index.html` shell and the `404`/`500`/`offline` utility pages. A true SPA-only dist (root `index.html` + SPA fallback, no nested route documents) remains rejected.

## Scope

- Adjust only the route-artifact accounting in `scripts/validators/validate-ssr-head.mjs`.
- Add a regression fixture test covering both cases.
- Do not weaken the unresolved display/metadata token guard, add exemptions, edit gallery copy, deploy, or change shared checkouts.

## Acceptance

- Nested prerendered route indexes with per-route heads are recognized (no `seo.client_only_head`).
- A true SPA-only root (no nested route documents) is still rejected with `seo.client_only_head`.
