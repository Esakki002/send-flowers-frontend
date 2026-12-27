import { readFileSync } from 'node:fs';
import { slugs, occasionPath, staticPage, sitemapXml, origin } from '../src/content/occasions.mjs';

/** Emit crawler-ready HTML alongside the Vite SPA shell, including alternating locales. */
export function occasionPages() {
  return {
    name: 'sendflowers-static-occasions',
    apply: 'build',
    generateBundle() {
      for (const slug of slugs) {
        for (const lang of ['en','ta']) {
          this.emitFile({type:'asset', fileName:occasionPath(slug,lang).slice(1)+'index.html', source:staticPage(slug,lang)});
        }
      }
      this.emitFile({type:'asset', fileName:'occasion.css', source:readFileSync(new URL('../src/styles/occasion.css', import.meta.url),'utf8')});
      this.emitFile({type:'asset', fileName:'sitemap.xml', source:sitemapXml()});
      this.emitFile({type:'asset', fileName:'robots.txt', source:`User-agent: *\nDisallow: /api/\nDisallow: /__sf/\nDisallow: /admin/\nDisallow: /__sf-admin/\nSitemap: ${origin}/sitemap.xml\n`});
    },
  };
}
