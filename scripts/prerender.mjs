// Bakes the React page into static HTML and writes the SEO tags, so crawlers and slow phones get real content.
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
const { render, site } = await import('../.ssr/entry-server.js')

const url = site.live ? site.liveUrl : site.previewUrl
const title = 'Rob Anrud | Wholesale Mortgage Account Executive'
const description =
  'Rob Anrud, wholesale account executive in mortgages since 1986. Conventional, FHA, VA, USDA, jumbo and non-QM for brokers. Call 503-756-8176.'
const image = new URL('og.png', url).href

const person = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url,
  mainEntity: {
    '@type': 'Person',
    name: site.name,
    jobTitle: site.title,
    url,
    email: `mailto:${site.email}`,
    telephone: site.phone.tel,
    address: { '@type': 'PostalAddress', addressLocality: 'Athens', addressRegion: 'GA', addressCountry: 'US' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Washington' },
    sameAs: [site.linkedin],
    worksFor: { '@type': 'Organization', name: site.employer.legalName, url: site.employer.url },
    knowsAbout: ['Wholesale mortgage lending', 'Non-QM loans', 'DSCR loans', 'Jumbo loans', 'FHA loans', 'VA loans'],
  },
}

const head = [
  `<title>${title}</title>`,
  `<meta name="description" content="${description}" />`,
  `<link rel="canonical" href="${url}" />`,
  `<meta name="google-site-verification" content="${site.googleVerification}" />`,
  site.live ? '' : '<meta name="robots" content="noindex, nofollow" />',
  '<meta property="og:type" content="profile" />',
  `<meta property="og:title" content="${title}" />`,
  `<meta property="og:description" content="${description}" />`,
  `<meta property="og:url" content="${url}" />`,
  `<meta property="og:image" content="${image}" />`,
  '<meta property="og:image:width" content="1200" />',
  '<meta property="og:image:height" content="630" />',
  '<meta name="twitter:card" content="summary_large_image" />',
  // Ask for Rob's status right away instead of waiting for the app to load. useStatus() picks up the answer.
  site.liveCall.statusUrl &&
    `<script>window.firstStatus=fetch(${JSON.stringify(site.liveCall.statusUrl)},{cache:'no-store'});window.firstStatus.catch(function(){})</script>`,
  // Without JavaScript there is no status to wait for.
  '<noscript><style>.live-actions.checking>.actions:first-child{visibility:visible}</style></noscript>',
  `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`,
].filter(Boolean).join('\n    ')

const html = readFileSync('dist/index.html', 'utf8')
  .replace('<!--head-->', () => head)
  .replace('<!--app-->', () => render())
writeFileSync('dist/index.html', html)

// Crawling stays allowed in preview: a blocked crawler would never see the noindex tag.
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n${site.live ? `Sitemap: ${url}sitemap.xml\n` : ''}`)
if (site.live) {
  writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}</loc></url></urlset>\n`)
  writeFileSync('dist/CNAME', new URL(url).hostname + '\n')
}
rmSync('.ssr', { recursive: true, force: true })
console.log(`Prerendered for ${url} (${site.live ? 'LIVE, indexable' : 'preview, noindex'})`)
