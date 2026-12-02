# Design

`htmlFiles(dist)` returns every `.html` file under `dist`, including the root shell and nested route documents. The current `UTIL` regex collapses all of them because the `index` alternative matches at any path depth (`(?:^|\/)index\.html$`).

Replace the single over-broad regex with two checks computed against the path relative to `dist`:

- Utility pages `404.html`, `500.html`, `offline.html` stay excluded at any depth (unchanged behavior).
- Only the root `index.html` is excluded — it is the SPA fallback shell and is present in both the SPA-only and prerendered outputs, so it cannot distinguish the two. Nested `*/index.html` files are per-route documents and are counted.

The verdict condition (`routeCount > 1 && spaFallback && prerendered === 0 && !edgeRewriter`) is unchanged. No exemptions are added; the unresolved display/metadata token guard and the edge-rewriter detection are untouched.

## Dependencies

None — pure Node `node:fs` / `node:path`.

## Verification

- New `tests/unit/validate-ssr-head.test.ts` fixture builds a temp `dist/` tree and asserts both the prerendered-nested and SPA-only verdicts.
- `npx vitest run tests/unit/validate-ssr-head.test.ts` green (CI) and a dependency-free Node reproduction asserts the same two cases.
