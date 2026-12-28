<template>
  <aside
    class="hidden md:flex flex-col relative h-screen sticky top-0 bg-paper-warm/70 dark:bg-paper-surface/60 backdrop-blur-md border-l border-ink-200/60 dark:border-paper-border transition-all duration-300"
    :class="isCollapsed ? 'w-16 p-2' : 'w-64 p-4'"
  >
    <button
      type="button"
      @click="toggleCollapsed"
      class="absolute top-6 -left-3 z-30 w-7 h-7 rounded-full border border-ink-200/80 dark:border-paper-border bg-paper-light dark:bg-paper-dark text-ink-600 dark:text-ink-300 hover:text-brand-600 dark:hover:text-brand-400 hover:border-brand-500/50 shadow-sm flex items-center justify-center transition-colors"
      :title="isCollapsed ? 'باز کردن منوی اصلی' : 'بستن منوی اصلی'"
      :aria-label="isCollapsed ? 'باز کردن منوی اصلی' : 'بستن منوی اصلی'"
      :aria-expanded="!isCollapsed"
    >
      <ChevronsLeft v-if="isCollapsed" class="w-3.5 h-3.5" />
      <ChevronsRight v-else class="w-3.5 h-3.5" />
    </button>

    <!-- نشان و نام برند -->
    <router-link
      to="/"
      class="flex items-center group min-w-0"
      :class="isCollapsed ? 'justify-center py-2 mb-2' : 'gap-3 px-2 py-4 mb-4'"
      :title="isCollapsed ? 'غزل' : undefined"
    >
      <div class="w-11 h-11 rounded-2xl bg-amber-50/90 dark:bg-paper-light/95 border border-brand-500/25 p-1 flex items-center justify-center shadow-md shadow-brand-500/15 shrink-0 overflow-hidden group-hover:scale-105 transition-transform">
        <img
          src="/icons/icon-96.png"
          alt="نشان غزل"
          class="w-full h-full object-contain"
          width="44"
          height="44"
        />
      </div>
      <div v-if="!isCollapsed" class="min-w-0">
        <h2 class="text-xl font-black text-ink-900 dark:text-ink-50 tracking-tight group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
          غـــــزل
        </h2>
        <p class="text-xs text-ink-500 dark:text-ink-400">
          گنجینه و آموزش شعر پارسی
        </p>
      </div>
    </router-link>

    <!-- پیوندهای اصلی ناوبری -->
    <nav class="flex-1 space-y-1.5 overflow-y-auto">
      <router-link
        v-for="item in navLinks"
        :key="item.path"
        :to="item.path"
        :title="isCollapsed ? item.label : undefined"
        :aria-label="item.label"
        class="relative flex items-center rounded-xl text-sm font-medium transition-all"
        :class="[
          isCollapsed ? 'justify-center w-11 mx-auto p-2.5' : 'gap-3 px-3.5 py-2.5',
          $route.path === item.path || ($route.path.startsWith(item.path) && item.path !== '/')
            ? 'bg-brand-500/10 text-brand-700 dark:text-brand-300 font-bold shadow-xs'
            : 'text-ink-600 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-paper-dark/50 hover:text-ink-900 dark:hover:text-ink-200'
        ]"
      >
        <component :is="item.icon" class="w-5 h-5 flex-shrink-0" />
        <span v-if="!isCollapsed">{{ item.label }}</span>
        <span
          v-if="item.badge && !isCollapsed"
          class="mr-auto text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-brand-500 text-white"
        >
          {{ item.badge }}
        </span>
        <span
          v-else-if="item.badge"
          class="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full font-bold bg-brand-500 text-white text-[9px] flex items-center justify-center"
        >
          {{ item.badge }}
        </span>
      </router-link>
    </nav>

    <!-- دکمه باز کردن در حالت جمع‌شده -->
    <button
      v-if="isCollapsed"
      type="button"
      @click="toggleCollapsed"
      class="mt-2 flex flex-col items-center justify-center gap-1 w-11 mx-auto py-2 rounded-xl text-ink-600 dark:text-ink-300 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-500/10 transition-colors"
      title="باز کردن منوی اصلی"
      aria-label="باز کردن منوی اصلی"
    >
      <Menu class="w-4 h-4" />
      <span class="text-[10px] font-bold leading-none">منو</span>
    </button>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useAppStore } from '../../stores/appStore';
import { useMemorizeStore } from '../../stores/memorizeStore';
import { toPersianDigits } from '../../utils/persianNormalizer';
import {
  Home,
  BookOpen,
  Search,
  Sparkles,
  Brain,
  Compass,
  Bookmark,
  BookmarkCheck,
  Music,
  Disc3,
  Globe2,
  Scale,
  Settings,
  ChevronsLeft,
  ChevronsRight,
  Menu
} from 'lucide-vue-next';

var appStore = useAppStore();
var memorizeStore = useMemorizeStore();

var isCollapsed = computed(function () {
  return appStore.isSectionCollapsed('mainSidebar');
});

function toggleCollapsed() {
  appStore.toggleSectionCollapsed('mainSidebar');
}

var dueCount = computed(function () {
  return memorizeStore.dueCards.length > 0
    ? toPersianDigits(memorizeStore.dueCards.length)
    : undefined;
});

var navLinks = computed(function () {
  return [
    { label: 'خانه', path: '/', icon: Home },
    { label: 'شاعران و دیوان‌ها', path: '/poets', icon: BookOpen },
    { label: 'جست‌وجوی شعر', path: '/search', icon: Search },
    { label: 'مجموعه‌های شخصی', path: '/collections', icon: BookmarkCheck },
    { label: 'ترانه‌ها و تصنیف‌ها', path: '/songs', icon: Disc3 },
    { label: 'موسیقی و وزن شعر', path: '/metres', icon: Music },
    { label: 'شعر در گویش‌ها', path: '/dialects', icon: Globe2 },
    { label: 'مقایسه دو شاعر', path: '/compare', icon: Scale },
    { label: 'فال حافظ', path: '/faal', icon: Sparkles },
    { label: 'حفظ شعر و آزمون', path: '/memorize', icon: Brain, badge: dueCount.value },
    { label: 'آموزش و آرایه‌ها', path: '/education', icon: Bookmark },
    { label: 'کاوش و تبارشناسی', path: '/explore', icon: Compass },
    { label: 'تنظیمات و داده‌ها', path: '/settings', icon: Settings }
  ];
});
</script>
