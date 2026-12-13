import { spaces } from './studioPages.js'

const site = 'https://www.ninelivesstudio.com.au'
const path = slug => '/studios/' + slug + '.html'

function page([slug, name, photo, description, details, tip], i) {
  const url = site + path(slug)
  const number = 'Studio 0' + (i + 1)
  const message = encodeURIComponent('Hi Ninelives Studio, could you please confirm availability and pricing for ' + number + ' (' + name + ')? My preferred date and time are ')
  const service = {
    '@context': 'https://schema.org', '@type': 'Service', url, name, description,
    provider: { '@type': 'LocalBusiness', '@id': site + '/#studio', name: 'Ninelives Studio', url: site + '/' },
    areaServed: 'Epping, Victoria, Australia'
  }
  return `<!doctype html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name} in Epping, Melbourne | Ninelives Studio</title>
<meta name="description" content="${description}"><link rel="canonical" href="${url}">
<meta property="og:title" content="${name} in Epping | Ninelives Studio"><meta property="og:url" content="${url}">
<meta property="og:image" content="${site}/images/${photo ? photo+'.jpg' : 'og-image.png'}">
<script type="application/ld+json">${JSON.stringify(service)}</script>
<link rel="stylesheet" href="/studio-guide.css"></head>
<body><header><a href="/">Ninelives Studio</a><a href="/#studios">All spaces ↗</a></header>
<main><section><article><small>${number} · Epping, VIC</small><h1>${name}</h1>
<p>${description}</p><a class="cta" href="https://wa.me/61468704268?text=${message}">Enquire on WhatsApp ↗</a></article>
${photo ? `<img src="/images/${photo}.jpg" alt="${number} at Ninelives Studio in Epping">` : ''}
</section><div><article><h2>Inside ${number}</h2><p>${details}</p><p>${tip}</p></article>
<article><h2>Planning your visit</h2><p>Unit 12, 30 Willandra Drive, Epping VIC 3076. Three free parking spaces are available on site.</p>
<p>Minimum hire is two hours, including setup and pack-down. A 50% deposit secures your date. Pay the balance before entry. All rates exclude GST.</p>
<p>Bring your own lights or book a lighting assistant from AUD 30 per hour + GST. Lighting equipment is currently included only with the assistant.</p>
<a href="mailto:ninelivesstudioau@gmail.com">ninelivesstudioau@gmail.com</a></article></div></main>
<nav aria-label="Other spaces">${spaces.filter(s=>s[0]!==slug).map(([id,label])=>`<a href="${path(id)}">${label} ↗</a>`).join('')}</nav></body></html>`
}

export default function studioBuild() {
  const files = spaces.map((s,i)=>[path(s[0]), page(s,i)])
  const urls = ['/', ...files.map(([url])=>url)]
  files.push(['/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url=>`  <url><loc>${site + url}</loc></url>`).join('\n')}
</urlset>`])
  return {
    name: 'studio-guides',
    configureServer(server) {
      server.middlewares.use((req,res,next)=>{
        const file = files.find(([url])=>url===req.url.split('?')[0])
        if (!file) return next()
        res.setHeader('Content-Type', file[0].endsWith('.xml') ? 'application/xml' : 'text/html; charset=utf-8')
        res.end(file[1])
      })
    },
    generateBundle() {
      for (const [url,source] of files) this.emitFile({type:'asset',fileName:url.slice(1),source})
    }
  }
}
