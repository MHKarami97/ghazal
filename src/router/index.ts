import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';

const SITE_URL = 'https://ghazal.mhkarami97.ir';
const DEFAULT_TITLE = 'غزل | کتابخانه و آموزش شعر فارسی';
const DEFAULT_DESCRIPTION =
  'غزل؛ وب‌اپلیکیشن آفلاین و جامع شعر فارسی با ۲۴۲ شاعر، آموزش صنایع ادبی و وزن عروضی، نقشه دیارها، فال حافظ و حفظ شعر با تکرار فاصله‌دار SM-2.';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue'),
    meta: {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION
    }
  },
  {
    path: '/poets',
    name: 'Poets',
    component: () => import('../views/PoetsView.vue'),
    meta: {
      title: 'شاعران پارسی‌گوی | غزل',
      description: 'فهرست ۲۴۲ شاعر پارسی‌گوی در ادوار مختلف ادبی همراه با امکان دانلود آفلاین دیوان‌ها در غزل.'
    }
  },
  {
    path: '/poet/:poetSlug',
    name: 'PoetDetail',
    component: () => import('../views/PoetDetailView.vue'),
    props: true,
    meta: {
      title: 'دیوان شاعر | غزل',
      description: 'مرور آثار، بخش‌ها و اشعار منتخب شاعر در کتابخانه شعر فارسی غزل.'
    }
  },
  {
    path: '/poet/:poetSlug/cat/:catPath(.*)*',
    name: 'Category',
    component: () => import('../views/CategoryView.vue'),
    props: true,
    meta: {
      title: 'بخش‌های دیوان | غزل',
      description: 'فهرست دفترها و بخش‌های دیوان شعر فارسی در وب‌اپلیکیشن غزل.'
    }
  },
  {
    path: '/read/:poetSlug/:catPath(.*)/:poemSlug',
    name: 'PoemDetail',
    component: () => import('../views/PoemDetailView.vue'),
    props: true,
    meta: {
      title: 'مطالعه شعر | غزل',
      description: 'متن کامل شعر همراه با وزن عروضی، آرایه‌های ادبی، واژه‌نامه و قرائت صوتی در غزل.'
    }
  },
  {
    path: '/read/:poetSlug/:poemSlug',
    name: 'PoemDetailSimple',
    component: () => import('../views/PoemDetailView.vue'),
    props: true,
    meta: {
      title: 'مطالعه شعر | غزل',
      description: 'متن کامل شعر همراه با وزن عروضی، آرایه‌های ادبی، واژه‌نامه و قرائت صوتی در غزل.'
    }
  },
  {
    path: '/poem/:poemId',
    name: 'PoemById',
    component: () => import('../views/PoemResolverView.vue'),
    meta: {
      title: 'نمایش شعر | غزل',
      description: 'دسترسی مستقیم به متن شعر و امکانات پژوهشی در کتابخانه غزل.'
    }
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('../views/SearchView.vue'),
    meta: {
      title: 'جستجو در اشعار فارسی | غزل',
      description: 'جستجوی سریع آنلاین و آفلاین در متن اشعار، ابیات و شاعران در کتابخانه غزل.'
    }
  },
  {
    path: '/faal',
    name: 'Faal',
    component: () => import('../views/FaalView.vue'),
    meta: {
      title: 'فال حافظ با تعبیر | غزل',
      description: 'فال حافظ شیرازی همراه با متن غزل، تعبیر روان و امکان نیت دوباره در غزل.'
    }
  },
  {
    path: '/memorize',
    name: 'Memorize',
    component: () => import('../views/MemorizeView.vue'),
    meta: {
      title: 'حفظ شعر با تکرار فاصله‌دار | غزل',
      description: 'حفظ هوشمند اشعار فارسی با الگوریتم SuperMemo 2 (SM-2) و ۷ حالت آزمون تعاملی.'
    }
  },
  {
    path: '/memorize/quiz/:mode',
    name: 'QuizSession',
    component: () => import('../views/QuizSessionView.vue'),
    props: true,
    meta: {
      title: 'آزمون حفظ شعر | غزل',
      description: 'تمرین و آزمون تعاملی حفظ ابیات فارسی با جعبه لایتنر در غزل.'
    }
  },
  {
    path: '/memorize/daily-challenge',
    name: 'DailyChallenge',
    component: () => import('../views/DailyChallengeView.vue'),
    meta: {
      title: 'چالش روزانه شعر | غزل',
      description: 'چالش روزانه شعر فارسی و آزمون‌های ادبی با ثبت امتیاز و استریک در غزل.'
    }
  },
  {
    path: '/metres',
    name: 'Metres',
    component: () => import('../views/MetresView.vue'),
    meta: {
      title: 'اوزان عروضی و قافیه | غزل',
      description: 'دسته‌بندی و جستجوی اشعار فارسی بر اساس وزن‌های عروضی مشهور ادب پارسی.'
    }
  },
  {
    path: '/songs',
    name: 'Songs',
    component: () => import('../views/SongsView.vue'),
    meta: {
      title: 'آهنگ‌ها و ترانه‌های مرتبط با اشعار | غزل',
      description: 'کاوش آثار موسیقی و تصنیف‌های اجراشده بر اساس اشعار شاعران پارسی‌گوی.'
    }
  },
  {
    path: '/dialects',
    name: 'Dialects',
    component: () => import('../views/DialectsView.vue'),
    meta: {
      title: 'اشعار گویش‌ها و زبان‌های بومی | غزل',
      description: 'مطالعه سروده‌ها در گویش‌ها و زبان‌های ایرانی شامل کردی، ترکی، عربی، طبری و گیلکی.'
    }
  },
  {
    path: '/collections',
    name: 'Collections',
    component: () => import('../views/CollectionsView.vue'),
    meta: {
      title: 'مجموعه‌ها و یادداشت‌های شخصی | غزل',
      description: 'مدیریت مجموعه‌های شعر، نشانک‌ها و خروجی PDF از اشعار برگزیده در غزل.'
    }
  },
  {
    path: '/compare',
    name: 'PoetCompare',
    component: () => import('../views/PoetCompareView.vue'),
    meta: {
      title: 'مقایسه سبک‌شناسی شاعران | غزل',
      description: 'مقایسه نموداری اوزان پرکاربرد، مضامین و جغرافیای دو شاعر پارسی‌گوی.'
    }
  },
  {
    path: '/education',
    name: 'Education',
    component: () => import('../views/EducationView.vue'),
    meta: {
      title: 'آموزش و نقد ادبی | غزل',
      description: 'آموزش صنایع بلاغی، بدیع و بیان، وزن عروضی و تحلیل ادبی ابیات فارسی.'
    }
  },
  {
    path: '/explore',
    name: 'Explore',
    component: () => import('../views/ExploreView.vue'),
    meta: {
      title: 'کاوش تاریخی، نقشه دیارها و خط زمان | غزل',
      description: 'نقشه جغرافیایی شهرها و دیارهای ادبی، خط زمان مفاخر و گراف روابط شخصیت‌ها.'
    }
  },
  {
    path: '/person/:personId',
    name: 'PersonDetail',
    component: () => import('../views/PersonDetailView.vue'),
    props: true,
    meta: {
      title: 'شناسه تاریخی و ادبی | غزل',
      description: 'پروفایل چهره‌ها و شخصیت‌های تاریخی و ادبی مرتبط با اشعار فارسی.'
    }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('../views/SettingsView.vue'),
    meta: {
      title: 'تنظیمات و مدیریت بسته‌ها | غزل',
      description: 'تنظیم پوسته، قلم، دانلود بسته‌های آفلاین شاعران و پشتیبان‌گیری داده‌ها در غزل.'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  }
});

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

router.afterEach((to) => {
  if (typeof document === 'undefined') return;
  // Poet and category pages own their <head> (build-time prerender + their views),
  // so the generic per-route meta must not overwrite the page-specific values.
  if (to.name === 'PoetDetail' || to.name === 'Category' || to.name === 'PersonDetail') return;
  const title = (to.meta.title as string | undefined) || DEFAULT_TITLE;
  const description = (to.meta.description as string | undefined) || DEFAULT_DESCRIPTION;
  // GitHub Pages resolves directory routes to a trailing slash (301 from the bare
  // path), so the canonical points at the URL that actually returns 200.
  const canonicalUrl = `${SITE_URL}${to.path === '/' ? '/' : to.path.replace(/\/+$/, '') + '/'}`;

  document.title = title;
  setMeta('meta[name="description"]', 'name', 'description', description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', description);
  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);
});
