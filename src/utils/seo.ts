import type { SeoResult } from '../seo/builders';

function setMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Sets the document head (title, description, social tags, canonical and a page
 * JSON-LD block) from the values produced by src/seo/builders.
 * Used by views that manage their own metadata instead of the router defaults.
 */
export function applySeo(seo: SeoResult): void {
  if (typeof document === 'undefined') return;

  document.title = seo.title;
  setMeta('name', 'description', seo.description);
  setMeta('property', 'og:title', seo.title);
  setMeta('property', 'og:description', seo.description);
  setMeta('property', 'og:url', seo.canonical);
  setMeta('name', 'twitter:title', seo.title);
  setMeta('name', 'twitter:description', seo.description);

  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', seo.canonical);

  let script = document.head.querySelector<HTMLScriptElement>('script[data-seo="page"]');
  if (!script) {
    script = document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    script.setAttribute('data-seo', 'page');
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(seo.jsonLd);
}
