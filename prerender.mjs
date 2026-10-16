import { readFile, writeFile } from 'node:fs/promises';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';
import { pages, marketingPaths, SITE_URL, businessSchema } from './src/seo.js';

const template = await readFile('dist/index.html', 'utf8');
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { default: App } = await server.ssrLoadModule('/src/App.jsx');
  for (const [path, page] of Object.entries(pages)) {
    const body = page.noindex ? '' : renderToString(React.createElement(App, { pathname: path }));
    const html = template
      .replace(/<title>.*?<\/title>/s, `<title>${escape(page.title)}</title>`)
      .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${escape(page.description)}" />`)
      .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${SITE_URL}${path}" />`)
      .replace(/<meta property="(?:og|twitter):(title|description|url)"[^>]*>/g, tag => {
        const property = tag.match(/property="([^"]+)"/)[1];
        const value = property.endsWith(':title') ? page.title : property.endsWith(':url') ? SITE_URL + path : page.description;
        return `<meta property="${property}" content="${escape(value)}" />`;
      })
      .replace('</head>', `<meta name="robots" content="${page.noindex ? 'noindex, follow' : 'index, follow'}" />${page.noindex ? '' : `<script type="application/ld+json">${JSON.stringify(businessSchema).replaceAll('<', '\\u003c')}</script>`}</head>`)
      .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
    await writeFile(path === '/' ? 'dist/index.html' : `dist${path}.html`, html);
  }
  await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${marketingPaths.map(path => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n')}\n</urlset>\n`);
  await writeFile('dist/404.html', '<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Page not found | Nine Lives Studio</title></head><body style="font-family:system-ui;padding:48px;background:#f3f1e8"><h1>Page not found</h1><p>This address is not available.</p><a href="/">Return to Nine Lives Studio</a></body></html>');
  // Netlify compatibility; no catch-all success response for missing resources.
  await writeFile('dist/_redirects', Object.keys(pages).filter(path => path !== '/').map(path => `${path} ${path}.html 200`).join('\n') + '\n');
  console.log(`Prerendered ${marketingPaths.length} marketing pages; generated metadata, robots.txt and sitemap.xml.`);
} finally { await server.close(); }
