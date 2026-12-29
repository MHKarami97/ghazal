/**
 * Build-time prerender for GitHub Pages.
 *
 * GitHub Pages is static-only and answers HTTP 404 for unknown paths, so the SPA's
 * deep links (/poets, /poet/:slug, /poet/:slug/cat/:path) could never be indexed by
 * Google (Googlebot skips rendering pages that do not return 200). This script runs
 * after `vite build` and writes a real HTML file for every static, poet and category
 * route, each with its own <title>, description, canonical, JSON-LD and a crawlable
 * static fallback inside <div id="app">. The SPA still boots normally with
 * createApp().mount('#app'), which replaces the fallback, so there is no hydration
 * mismatch.
 *
 * Data comes from the same pinned ganjoor-data commit as the app. The script is
 * best-effort: if the network fails it logs a warning and leaves the plain SPA build
 * in place instead of failing the deploy.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { poetSeo, categorySeo, personSeo, staticSeo, SITE_URL } from '../src/seo/builders.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

const DATA_SHA = '7d7beabc1edfbddbd51835e979b309d653d25e39';
const DATA_URLS = [
  `https://raw.githubusercontent.com/MHKarami97/ganjoor-data/${DATA_SHA}`,
  `https://cdn.statically.io/gh/MHKarami97/ganjoor-data/${DATA_SHA}`
];
const CONCURRENCY = 24;

// Static SPA routes. Titles/descriptions mirror src/router/index.ts so the prerendered
// head matches what the router sets at runtime. `prerender:false` means the route
// already has a physical file (the home page) and must not be overwritten.
const STATIC_PAGES = [
  { path: '/', title: 'غزل | کتابخانه و آموزش شعر فارسی', description: 'غزل؛ وب‌اپلیکیشن آفلاین و جامع شعر فارسی با ۲۴۲ شاعر، آموزش صنایع ادبی و وزن عروضی، نقشه دیارها، فال حافظ و حفظ شعر با تکرار فاصله‌دار SM-2.', changefreq: 'weekly', priority: '1.0', prerender: false },
  { path: '/poets', title: 'شاعران پارسی‌گوی | غزل', description: 'فهرست ۲۴۲ شاعر پارسی‌گوی در ادوار مختلف ادبی همراه با امکان دانلود آفلاین دیوان‌ها در غزل.', changefreq: 'weekly', priority: '0.9', prerender: true },
  { path: '/search', title: 'جستجو در اشعار فارسی | غزل', description: 'جستجوی سریع آنلاین و آفلاین در متن اشعار، ابیات و شاعران در کتابخانه غزل.', changefreq: 'weekly', priority: '0.8', prerender: true },
  { path: '/faal', title: 'فال حافظ با تعبیر | غزل', description: 'فال حافظ شیرازی همراه با متن غزل، تعبیر روان و امکان نیت دوباره در غزل.', changefreq: 'weekly', priority: '0.8', prerender: true },
  { path: '/memorize', title: 'حفظ شعر با تکرار فاصله‌دار | غزل', description: 'حفظ هوشمند اشعار فارسی با الگوریتم SuperMemo 2 (SM-2) و ۷ حالت آزمون تعاملی.', changefreq: 'weekly', priority: '0.8', prerender: true },
  { path: '/memorize/daily-challenge', title: 'چالش روزانه شعر | غزل', description: 'چالش روزانه شعر فارسی و آزمون‌های ادبی با ثبت امتیاز و استریک در غزل.', changefreq: 'daily', priority: '0.7', prerender: true },
  { path: '/metres', title: 'اوزان عروضی و قافیه | غزل', description: 'دسته‌بندی و جستجوی اشعار فارسی بر اساس وزن‌های عروضی مشهور ادب پارسی.', changefreq: 'monthly', priority: '0.7', prerender: true },
  { path: '/songs', title: 'آهنگ‌ها و ترانه‌های مرتبط با اشعار | غزل', description: 'کاوش آثار موسیقی و تصنیف‌های اجراشده بر اساس اشعار شاعران پارسی‌گوی.', changefreq: 'monthly', priority: '0.7', prerender: true },
  { path: '/dialects', title: 'اشعار گویش‌ها و زبان‌های بومی | غزل', description: 'مطالعه سروده‌ها در گویش‌ها و زبان‌های ایرانی شامل کردی، ترکی، عربی، طبری و گیلکی.', changefreq: 'monthly', priority: '0.7', prerender: true },
  { path: '/collections', title: 'مجموعه‌ها و یادداشت‌های شخصی | غزل', description: 'مدیریت مجموعه‌های شعر، نشانک‌ها و خروجی PDF از اشعار برگزیده در غزل.', changefreq: 'monthly', priority: '0.6', prerender: true },
  { path: '/compare', title: 'مقایسه سبک‌شناسی شاعران | غزل', description: 'مقایسه نموداری اوزان پرکاربرد، مضامین و جغرافیای دو شاعر پارسی‌گوی.', changefreq: 'monthly', priority: '0.7', prerender: true },
  { path: '/education', title: 'آموزش و نقد ادبی | غزل', description: 'آموزش صنایع بلاغی، بدیع و بیان، وزن عروضی و تحلیل ادبی ابیات فارسی.', changefreq: 'monthly', priority: '0.8', prerender: true },
  { path: '/explore', title: 'کاوش تاریخی، نقشه دیارها و خط زمان | غزل', description: 'نقشه جغرافیایی شهرها و دیارهای ادبی، خط زمان مفاخر و گراف روابط شخصیت‌ها.', changefreq: 'monthly', priority: '0.8', prerender: true },
  { path: '/settings', title: 'تنظیمات و مدیریت بسته‌ها | غزل', description: 'تنظیم پوسته، قلم، دانلود بسته‌های آفلاین شاعران و پشتیبان‌گیری داده‌ها در غزل.', changefreq: 'monthly', priority: '0.5', prerender: true, noindex: true }
];

// Interactive quiz-session routes. These are app states rather than content, so they
// are prerendered only so crawlers get HTTP 200 instead of 404, and are kept noindex.
const QUIZ_PAGES = [
  { key: 'cloze', title: 'تکمیل مصرع (جای خالی)', description: 'کلمه حذف‌شده از مصرع را از میان ۴ گزینه انتخاب کنید.' },
  { key: 'reorder', title: 'ترتیب‌دهی کلمات بیت', description: 'کلمات به‌هم‌ریخته را مرتب کنید تا بیت کامل شود.' },
  { key: 'multiple_choice', title: 'انتخاب مصرع دوم', description: 'با دیدن مصرع اول، مصرع دوم صحیح را انتخاب کنید.' },
  { key: 'typing', title: 'تایپ بیت از حفظ', description: 'مصرع دوم را از حفظ تایپ کنید.' },
  { key: 'word_hiding', title: 'محوشدن تدریجی کلمات', description: 'کلمات بیت به تدریج محو می‌شوند تا حافظه به چالش کشیده شود.' },
  { key: 'guess_poet', title: 'حدس شاعر بیت', description: 'سراینده بیت را از میان گزینه‌ها برگزینید.' },
  { key: 'guess_metre', title: 'این شعر در چه وزنی است؟', description: 'وزن صحیح بیت را از میان اوزان عروضی نام‌دار حدس بزنید.' },
  { key: 'next_couplet', title: 'بیت بعدی کدام است؟', description: 'با دیدن یک بیت، بیت پسین آن را به درستی پیدا کنید.' },
  { key: 'rhyme_match', title: 'بازی بیت‌های هم‌قافیه', description: 'بیت‌های دارای قافیه و آهنگ یکسان را بیابید.' },
  { key: 'guess_device', title: 'تشخیص آرایه ادبی', description: 'آرایه بلاغی برجسته‌شده در بیت را شناسایی کنید.' }
];

function slugOf(fullUrl) {
  return String(fullUrl || '').replace(/^\/+|\/+$/g, '').split('/')[0] || '';
}

function catPathOf(fullUrl) {
  const segments = String(fullUrl || '').replace(/^\/+|\/+$/g, '').split('/');
  return segments.slice(1).join('/');
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function fetchText(rel) {
  let lastError;
  for (const base of DATA_URLS) {
    try {
      const res = await fetch(`${base}/${rel}`);
      if (res.ok) return await res.text();
      lastError = new Error(`HTTP ${res.status} for ${rel}`);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error(`Failed to fetch ${rel}`);
}

async function fetchJson(rel) {
  return JSON.parse(await fetchText(rel));
}

async function mapPool(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function run() {
    while (cursor < items.length) {
      const index = cursor++;
      try {
        results[index] = await worker(items[index], index);
      } catch {
        results[index] = undefined;
      }
    }
  }
  const size = Math.max(1, Math.min(limit, items.length));
  await Promise.all(Array.from({ length: size }, run));
  return results;
}

function setMetaContent(html, attr, key, value) {
  const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`);
  return html.replace(re, `$1${escapeHtml(value)}$2`);
}

function renderPage(template, seo, fallbackHtml, opts) {
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(seo.title)}</title>`);
  html = setMetaContent(html, 'name', 'description', seo.description);
  html = setMetaContent(html, 'property', 'og:title', seo.title);
  html = setMetaContent(html, 'property', 'og:description', seo.description);
  html = setMetaContent(html, 'property', 'og:url', seo.canonical);
  html = setMetaContent(html, 'name', 'twitter:title', seo.title);
  html = setMetaContent(html, 'name', 'twitter:description', seo.description);
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${escapeHtml(seo.canonical)}$2`);

  if (opts && opts.noindex) {
    html = html.replace(/(<meta\s+name="robots"\s+content=")[^"]*(")/, '$1noindex, follow$2');
  }

  const jsonLd = JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c');
  html = html.replace('</head>', `    <script type="application/ld+json" data-seo="page">${jsonLd}</script>\n  </head>`);
  html = html.replace(/<div id="app">[\s\S]*?<\/div>/, `<div id="app">${fallbackHtml}</div>`);

  return html;
}

function categoryHref(slug, fullUrl) {
  const clean = catPathOf(fullUrl);
  return `/poet/${slug}/cat/${clean}`;
}

function breadcrumbNav(parts) {
  const items = parts.map((part, index) => {
    const label = escapeHtml(part.name);
    const isLast = index === parts.length - 1;
    return part.href && !isLast ? `<a href="${escapeHtml(part.href)}">${label}</a>` : `<span>${label}</span>`;
  });
  return `<nav aria-label="مسیر" class="text-xs text-ink-500">${items.join(' › ')}</nav>`;
}

function childList(slug, children) {
  if (!children || !children.length) return '';
  const items = children
    .map((child) => `<li><a href="${categoryHref(slug, child.FullUrl)}">${escapeHtml(child.Title)}</a></li>`)
    .join('');
  return `<section><h2>بخش‌های فرعی</h2><ul>${items}</ul></section>`;
}

function poetFallback(poet, slug, tree) {
  const name = (poet && (poet.Name || poet.Nickname)) || slug;
  const description = poet && poet.Description ? `<p>${escapeHtml(poet.Description)}</p>` : '';
  const children = tree && tree.ChildCats ? tree.ChildCats : [];
  return [
    '<main dir="rtl" lang="fa">',
    breadcrumbNav([{ name: 'شاعران', href: '/poets' }, { name: name }]),
    `<h1>${escapeHtml(name)}</h1>`,
    description,
    childList(slug, children),
    `<p><a href="/poets">فهرست شاعران</a></p>`,
    '</main>'
  ].join('');
}

function categoryFallback(category, poet, slug, catPath) {
  const poetName = (poet && (poet.Nickname || poet.Name)) || slug;
  const title = (category && category.Title) || catPath;
  const description = category && category.Description ? `<p>${escapeHtml(category.Description)}</p>` : '';
  const children = category && category.ChildCats ? category.ChildCats : [];
  const poems = category && Array.isArray(category.Poems) ? category.Poems : [];
  const poemsBlock = poems.length
    ? `<section><h2>اشعار این بخش</h2><ul>${poems
        .slice(0, 100)
        .map((poem) => `<li><a href="/read/${String(poem.FullUrl).replace(/^\/+|\/+$/g, '')}">${escapeHtml(poem.Title)}</a></li>`)
        .join('')}</ul></section>`
    : '';
  return [
    '<main dir="rtl" lang="fa">',
    breadcrumbNav([
      { name: 'شاعران', href: '/poets' },
      { name: poetName, href: `/poet/${slug}` },
      { name: title }
    ]),
    `<h1>${escapeHtml(title)} ${escapeHtml(poetName)}</h1>`,
    description,
    childList(slug, children),
    poemsBlock,
    `<p><a href="/poet/${slug}">بازگشت به دیوان ${escapeHtml(poetName)}</a></p>`,
    '</main>'
  ].join('');
}

function staticFallback(seo) {
  return [
    '<main dir="rtl" lang="fa">',
    breadcrumbNav([{ name: 'غزل', href: '/' }, { name: seo.heading }]),
    `<h1>${escapeHtml(seo.heading)}</h1>`,
    `<p>${escapeHtml(seo.description)}</p>`,
    '</main>'
  ].join('');
}

function personFallback(person, id) {
  const name = (person && person.Name) || `شخصیت ${id}`;
  const caption = person && person.FamilyTreeCaption ? `<p>${escapeHtml(person.FamilyTreeCaption)}</p>` : '';
  const description = person && person.Description ? `<p>${escapeHtml(person.Description)}</p>` : '';
  return [
    '<main dir="rtl" lang="fa">',
    breadcrumbNav([{ name: 'کاوش', href: '/explore' }, { name }]),
    `<h1>${escapeHtml(name)}</h1>`,
    caption,
    description,
    `<p><a href="/search?q=${encodeURIComponent(name)}">جست‌وجوی ابیات مرتبط با ${escapeHtml(name)}</a></p>`,
    '<p><a href="/explore">کاوش شخصیت‌ها و دیارها</a></p>',
    '</main>'
  ].join('');
}

async function writePage(parts, html) {
  const file = path.join(DIST, ...parts);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html, 'utf8');
}

function buildSitemap(poetDetails, catEntries, persons, lastmod) {
  const rows = [];
  for (const page of STATIC_PAGES) {
    if (page.noindex) continue;
    const loc = page.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${page.path}/`;
    rows.push({ loc, lastmod, changefreq: page.changefreq, priority: page.priority });
  }
  for (const pd of poetDetails) {
    rows.push({ loc: `${SITE_URL}/poet/${pd.slug}/`, lastmod, changefreq: 'monthly', priority: '0.8' });
  }
  for (const entry of catEntries) {
    rows.push({ loc: `${SITE_URL}/poet/${entry.slug}/cat/${entry.catPath}/`, lastmod, changefreq: 'monthly', priority: '0.6' });
  }
  for (const person of persons) {
    rows.push({ loc: `${SITE_URL}/person/${person.Id}/`, lastmod, changefreq: 'monthly', priority: '0.5' });
  }
  const body = rows
    .map(
      (row) =>
        `  <url>\n    <loc>${row.loc}</loc>\n    <lastmod>${row.lastmod}</lastmod>\n    <changefreq>${row.changefreq}</changefreq>\n    <priority>${row.priority}</priority>\n  </url>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

async function main() {
  const template = await readFile(path.join(DIST, 'index.html'), 'utf8');
  if (!template.includes('<div id="app">')) {
    throw new Error('dist/index.html is missing <div id="app">');
  }

  const manifest = await fetchJson('manifest.json');
  const poets = Array.isArray(manifest.Poets) ? manifest.Poets : [];
  if (!poets.length) throw new Error('manifest has no poets');

  let persons = [];
  try {
    const rawPeople = await fetchJson('people.json');
    persons = Array.isArray(rawPeople) ? rawPeople : rawPeople && Array.isArray(rawPeople.People) ? rawPeople.People : [];
  } catch {
    persons = [];
  }

  const poetDetails = await mapPool(poets, CONCURRENCY, async (ref) => {
    const slug = slugOf(ref.FullUrl);
    let data = null;
    try {
      data = await fetchJson(`poets/${slug}/poet.json`);
    } catch {
      data = null;
    }
    return { slug, ref, data };
  });

  const poetBySlug = new Map(poetDetails.map((pd) => [pd.slug, pd.data || pd.ref]));

  const catUrls = [];
  for (let bucket = 0; bucket < 8; bucket++) {
    let shard;
    try {
      shard = await fetchJson(`index/cats-by-id/${bucket}.json`);
    } catch {
      break;
    }
    for (const url of Object.values(shard)) catUrls.push(url);
  }

  const catTrees = await mapPool(catUrls, CONCURRENCY, async (fullUrl) => {
    try {
      return await fetchJson(`poets${fullUrl}/_cat.json`);
    } catch {
      return null;
    }
  });

  const treeByUrl = new Map();
  catUrls.forEach((url, index) => treeByUrl.set(url, catTrees[index]));

  const catEntries = [];
  for (const url of catUrls) {
    const catPath = catPathOf(url);
    if (!catPath) continue; // poet-root category -> the poet page itself
    const slug = slugOf(url);
    if (!poetBySlug.has(slug)) continue;
    catEntries.push({ slug, catPath, fullUrl: url });
  }

  let count = 0;

  for (const pd of poetDetails) {
    const poet = pd.data || pd.ref;
    const tree = treeByUrl.get(`/${pd.slug}`);
    const seo = poetSeo(poet, pd.slug);
    await writePage(['poet', pd.slug, 'index.html'], renderPage(template, seo, poetFallback(poet, pd.slug, tree)));
    count++;
  }

  for (const entry of catEntries) {
    const category = treeByUrl.get(entry.fullUrl);
    const poet = poetBySlug.get(entry.slug);
    const seo = categorySeo(category, poet, entry.slug, entry.catPath);
    const html = renderPage(template, seo, categoryFallback(category, poet, entry.slug, entry.catPath));
    await writePage(['poet', entry.slug, 'cat', ...entry.catPath.split('/'), 'index.html'], html);
    count++;
  }

  for (const page of STATIC_PAGES) {
    if (!page.prerender) continue;
    const seo = staticSeo(page.path, page.title, page.description);
    await writePage(
      [...page.path.replace(/^\/+/, '').split('/'), 'index.html'],
      renderPage(template, seo, staticFallback(seo), { noindex: page.noindex })
    );
    count++;
  }

  for (const person of persons) {
    if (!person || !person.Id) continue;
    const seo = personSeo(person, person.Id);
    await writePage(['person', String(person.Id), 'index.html'], renderPage(template, seo, personFallback(person, person.Id)));
    count++;
  }

  for (const quiz of QUIZ_PAGES) {
    const seo = {
      ...staticSeo(`/memorize/quiz/${quiz.key}`, `${quiz.title} — آزمون حفظ شعر | غزل`, quiz.description),
      heading: quiz.title
    };
    await writePage(
      ['memorize', 'quiz', quiz.key, 'index.html'],
      renderPage(template, seo, staticFallback(seo), { noindex: true })
    );
    count++;
  }

  const lastmod = String(manifest.GeneratedAtUtc || new Date().toISOString()).slice(0, 10);
  await writeFile(path.join(DIST, 'sitemap.xml'), buildSitemap(poetDetails, catEntries, persons, lastmod), 'utf8');

  console.log(
    `[prerender] wrote ${count} pages (${poetDetails.length} poets, ${catEntries.length} categories, ${persons.length} persons, ${QUIZ_PAGES.length} quiz) + sitemap.xml`
  );
}

main().catch((error) => {
  console.warn(`[prerender] skipped: ${error && error.message ? error.message : error}`);
  console.warn('[prerender] the plain SPA build is still deployed; deep links will keep returning 404.');
});
