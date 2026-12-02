/**
 * Regression test for validate-ssr-head route-artifact accounting (MEG-1449).
 *
 * prerender-spa.mjs writes each prerendered route to its own directory as
 * dist/<route>/index.html. The validator must count those nested route documents
 * as per-route HTML (so a prerendered multi-route site does NOT falsely fail
 * seo.client_only_head), while still rejecting a true SPA-only dist whose only
 * HTML is the root index.html fallback shell.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { validateSsrHead } from '../../scripts/validators/validate-ssr-head.mjs';

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://example.com/</loc></url>
  <url><loc>https://example.com/about</loc></url>
  <url><loc>https://example.com/blog</loc></url>
</urlset>`;

const REDIRECTS = `/*    /index.html   200`;

const ROOT_SHELL =
  '<!DOCTYPE html><html><head><title>Home</title></head><body><div id="root"></div></body></html>';

const routeDoc = (title: string) =>
  `<!DOCTYPE html><html><head><title>${title}</title><meta name="description" content="per-route head for ${title}"></head><body>${title} content</body></html>`;

const dirs: string[] = [];

function fixture(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'validate-ssr-head-'));
  dirs.push(dir);
  for (const [rel, content] of Object.entries(files)) {
    const p = join(dir, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, content);
  }
  return dir;
}

afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

describe('validate-ssr-head route-artifact accounting', () => {
  it('recognizes nested prerendered route indexes as per-route HTML (no false seo.client_only_head)', () => {
    const dist = fixture({
      'sitemap.xml': SITEMAP,
      _redirects: REDIRECTS,
      'index.html': ROOT_SHELL,
      'about/index.html': routeDoc('About'),
      'blog/index.html': routeDoc('Blog'),
    });

    const findings = validateSsrHead(dist, dist);
    expect(findings).toEqual([]);
  });

  it('still rejects a true SPA-only root with no nested route documents', () => {
    const dist = fixture({
      'sitemap.xml': SITEMAP,
      _redirects: REDIRECTS,
      'index.html': ROOT_SHELL,
    });

    const findings = validateSsrHead(dist, dist);
    expect(findings).toHaveLength(1);
    expect(findings[0].code).toBe('seo.client_only_head');
  });
});
