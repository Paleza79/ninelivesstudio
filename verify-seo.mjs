import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { pages, marketingPaths, SITE_URL } from './src/seo.js';
const titles = new Set();
for (const [path, meta] of Object.entries(pages)) {
  const html = await readFile(path === '/' ? 'dist/index.html' : `dist${path}.html`, 'utf8');
  assert.equal((html.match(/<title>/g)||[]).length, 1, `${path}: one title`);
  assert.equal((html.match(/rel="canonical"/g)||[]).length, 1, `${path}: one canonical`);
  assert(html.includes(`href="${SITE_URL}${path}"`), `${path}: canonical destination`);
  const title = html.match(/<title>(.*?)<\/title>/s)[1];
  assert(!titles.has(title), `${path}: unique title`); titles.add(title);
  if (!meta.noindex) {
    assert.equal((html.match(/<h1[ >]/g)||[]).length, 1, `${path}: one prerendered H1`);
    assert(html.includes('index, follow') && !html.includes('noindex'), `${path}: indexable`);
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.equal(schema.address.postalCode, '3076');
    for (const image of html.matchAll(/<img\b[^>]*>/g)) assert(/alt="[^"]+"/.test(image[0]), `${path}: descriptive image alt`);
    for (const link of html.matchAll(/href="(\/[^"]*)"/g)) {
      const [url, fragment] = link[1].split('#');
      if (url.startsWith('/images/') || url.startsWith('/assets/')) await access('dist'+url);
      else {
        assert(pages[url], `${path}: valid internal link ${url}`);
        if (fragment) {
          const linked = await readFile(url === '/' ? 'dist/index.html' : `dist${url}.html`, 'utf8');
          assert(linked.includes(`id="${fragment}"`), `${path}: anchor ${link[1]}`);
        }
      }
    }
  } else assert(html.includes('noindex, follow'), `${path}: excluded from search`);
}
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
assert.equal((sitemap.match(/<loc>/g)||[]).length, marketingPaths.length);
assert(!sitemap.includes('/admin') && !sitemap.includes('/book'));
const robots = await readFile('dist/robots.txt', 'utf8');
assert(robots.startsWith('User-agent: *\nAllow: /\n'));
assert(robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`));
const pricing = await readFile('dist/pricing.html', 'utf8');
assert(pricing.includes('$456.50') && pricing.includes('$1,045.00') && pricing.includes('$100 deposit'));
assert(pricing.includes('plus 10% GST'));
console.log(`SEO checks passed: ${Object.keys(pages).length} pages, canonicals, metadata, static content, internal links, images, pricing, robots and sitemap.`);
