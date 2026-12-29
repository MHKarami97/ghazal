// SEO metadata builders shared by the client app (Vue views) and the build-time
// prerender script (scripts/generate-prerender.mjs). Keeping the title/description
// logic here means the prerendered <head> and the runtime <head> never drift.
//
// Plain ESM on purpose: the same module is imported by Vite (browser bundle) and by
// Node during `npm run build`. Types live in ./builders.d.ts.

export const SITE_URL = 'https://ghazal.mhkarami97.ir';

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

function collapse(text) {
  return String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
}

function stripHtml(html) {
  return collapse(String(html == null ? '' : html).replace(/<[^>]*>/g, ' '));
}

function toPersianDigits(value) {
  return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

function truncate(text, max) {
  const t = collapse(text);
  if (t.length <= max) return t;
  let cut = t.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  if (lastSpace >= max - 25) cut = cut.slice(0, lastSpace);
  return cut.replace(/[\s،,؛;:.!؟?…\-]+$/u, '') + '…';
}

// GitHub Pages resolves directory routes to a trailing slash (301 from the bare path),
// so every canonical points at the trailing-slash form that actually returns 200.
function canonical(path) {
  if (!path || path === '/') return `${SITE_URL}/`;
  return `${SITE_URL}/${String(path).replace(/^\/+|\/+$/g, '')}/`;
}

function breadcrumb(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url
    }))
  };
}

export function poetSeo(poet, slug) {
  const name = collapse(poet && (poet.Name || poet.Nickname)) || slug;
  const nick = collapse(poet && poet.Nickname) || name;
  const title = `${nick} — دیوان کامل و بیوگرافی | غزل`;
  const description = truncate(
    stripHtml(poet && poet.Description) ||
      `مرور دیوان، فهرست بخش‌ها و اشعار ${name} همراه با زندگینامه و امکان مطالعه آفلاین در کتابخانه شعر فارسی غزل.`,
    158
  );
  const url = canonical(`/poet/${slug}`);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${url}#page`,
        url,
        name: title,
        description,
        inLanguage: 'fa-IR',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${url}#poet` }
      },
      {
        '@type': 'Person',
        '@id': `${url}#poet`,
        name,
        alternateName: nick,
        description,
        url
      },
      breadcrumb([
        { name: 'شاعران', url: canonical('/poets') },
        { name: nick, url }
      ])
    ]
  };
  return { title, description, canonical: url, heading: name, jsonLd };
}

export function categorySeo(category, poet, slug, catPath) {
  const poetName = collapse(poet && (poet.Nickname || poet.Name)) || slug;
  const catTitle = collapse(category && category.Title) || catPath;
  const poemCount = category && Array.isArray(category.Poems) ? category.Poems.length : 0;
  const title = `${catTitle} ${poetName} — متن اشعار | غزل`;
  const description = truncate(
    stripHtml(category && category.Description) ||
      `متن کامل و فهرست ${catTitle} از ${poetName}${
        poemCount ? ` شامل ${toPersianDigits(poemCount)} شعر` : ''
      } در کتابخانه شعر فارسی غزل.`,
    158
  );
  const url = canonical(`/poet/${slug}/cat/${catPath}`);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#page`,
        url,
        name: title,
        description,
        inLanguage: 'fa-IR',
        isPartOf: { '@id': `${SITE_URL}/#website` }
      },
      breadcrumb([
        { name: 'شاعران', url: canonical('/poets') },
        { name: poetName, url: canonical(`/poet/${slug}`) },
        { name: catTitle, url }
      ])
    ]
  };
  return { title, description, canonical: url, heading: `${catTitle} ${poetName}`, jsonLd };
}

export function personSeo(person, id) {
  const name = collapse(person && person.Name) || `شخصیت ${id}`;
  const caption = collapse(person && person.FamilyTreeCaption);
  const title = `${name} — چهره‌ی تاریخی و ادبی | غزل`;
  const description = truncate(
    stripHtml(person && person.Description) ||
      `${caption ? `${caption}؛ ` : ''}پروفایل ${name} همراه با ابیات و ارجاعات ادبی مرتبط در کتابخانه شعر فارسی غزل.`,
    158
  );
  const url = canonical(`/person/${id}`);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${url}#page`,
        url,
        name: title,
        description,
        inLanguage: 'fa-IR',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${url}#person` }
      },
      {
        '@type': 'Person',
        '@id': `${url}#person`,
        name,
        description,
        url
      },
      breadcrumb([
        { name: 'کاوش', url: canonical('/explore') },
        { name, url }
      ])
    ]
  };
  return { title, description, canonical: url, heading: name, jsonLd };
}

export function staticSeo(routePath, title, description) {
  const url = canonical(routePath);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#page`,
        url,
        name: title,
        description,
        inLanguage: 'fa-IR',
        isPartOf: { '@id': `${SITE_URL}/#website` }
      },
      breadcrumb([{ name: title, url }])
    ]
  };
  return { title, description, canonical: url, heading: title, jsonLd };
}
