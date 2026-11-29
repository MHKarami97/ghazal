<template>
  <section class="mb-4 p-3.5 sm:p-4 rounded-2xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border shadow-2xs text-xs">
    <!-- سربرگ قابل باز و بسته شدن ابزارهای نمایش -->
    <div
      class="flex items-center justify-between gap-2"
      :class="!isCollapsed ? 'pb-3 mb-3 border-b border-ink-200/60 dark:border-paper-border' : ''"
    >
      <button
        type="button"
        @click="appStore.toggleSectionCollapsed('readerToolbar')"
        :aria-expanded="!isCollapsed"
        class="flex items-center gap-2.5 text-right group min-w-0 flex-1"
      >
        <div class="w-8 h-8 rounded-xl bg-brand-500/15 text-brand-700 dark:text-brand-300 flex items-center justify-center shrink-0">
          <SlidersHorizontal class="w-4 h-4" />
        </div>
        <div class="min-w-0">
          <h3 class="font-bold text-xs sm:text-sm text-ink-900 dark:text-ink-50 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors truncate">
            ابزارهای مطالعه و قلم
          </h3>
          <p class="text-[11px] text-ink-500 truncate">
            قلم {{ currentFontLabel }} · اندازه {{ toPersianDigits(appStore.fontSize) }}
          </p>
        </div>
      </button>

      <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <!-- دکمه باز کردن پنل آرایه‌ها در موبایل -->
        <button
          type="button"
          @click="$emit('toggle-literary-panel')"
          class="lg:hidden flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-ink-200/80 dark:border-paper-border bg-paper-warm/60 dark:bg-paper-dark text-ink-700 dark:text-ink-200 hover:border-brand-500/50 transition-colors text-[11px] font-bold whitespace-nowrap"
          title="مشاهده پنل جزئیات آرایه‌ها"
        >
          <Sparkles class="w-3.5 h-3.5 text-brand-600 shrink-0" />
          <span>تحلیل</span>
        </button>

        <button
          type="button"
          @click="appStore.toggleSectionCollapsed('readerToolbar')"
          :aria-expanded="!isCollapsed"
          :title="isCollapsed ? 'باز کردن ابزارهای مطالعه' : 'بستن ابزارهای مطالعه'"
          class="w-8 h-8 rounded-xl border border-ink-200/80 dark:border-paper-border bg-paper-warm/60 dark:bg-paper-dark hover:bg-brand-500/10 hover:border-brand-500/40 text-ink-600 dark:text-ink-300 hover:text-brand-600 transition-colors flex items-center justify-center shrink-0"
        >
          <ChevronDown v-if="isCollapsed" class="w-4 h-4" />
          <ChevronUp v-else class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- بدنه ابزارها -->
    <div v-show="!isCollapsed" class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
      <!-- کنترل اندازه و نوع قلم شعر -->
      <div class="flex items-center justify-between gap-2 w-full sm:w-auto pb-2.5 sm:pb-0 border-b sm:border-b-0 border-ink-200/50 dark:border-paper-border/50">
        <div class="flex items-center gap-1.5 shrink-0">
          <span class="text-ink-500 dark:text-ink-400 font-medium ml-0.5 hidden sm:inline">اندازه:</span>
          <button
            type="button"
            @click="decreaseFont"
            class="w-7 h-7 rounded-lg border border-ink-200 dark:border-paper-border bg-paper-warm/60 dark:bg-paper-dark flex items-center justify-center font-bold text-ink-700 dark:text-ink-300 hover:border-brand-500/50 active:scale-95 transition-all"
            title="کوچک‌تر کردن متن"
          >
            -
          </button>
          <span class="w-6 text-center font-bold text-brand-600 dark:text-brand-400">
            {{ toPersianDigits(appStore.fontSize) }}
          </span>
          <button
            type="button"
            @click="increaseFont"
            class="w-7 h-7 rounded-lg border border-ink-200 dark:border-paper-border bg-paper-warm/60 dark:bg-paper-dark flex items-center justify-center font-bold text-ink-700 dark:text-ink-300 hover:border-brand-500/50 active:scale-95 transition-all"
            title="بزرگ‌تر کردن متن"
          >
            +
          </button>
        </div>

        <!-- انتخاب فونت فقط برای متن شعر -->
        <div class="flex items-center gap-1.5 min-w-0">
          <Type class="w-3.5 h-3.5 text-ink-400 shrink-0" />
          <select
            v-model="appStore.poemFont"
            aria-label="فونت متن شعر"
            title="انتخاب فونت متن شعر"
            @focus="preloadAllPoemFonts"
            @mouseenter="preloadAllPoemFonts"
            class="px-2.5 py-1 rounded-xl border border-ink-200 dark:border-paper-border bg-paper-warm/60 dark:bg-paper-dark text-ink-800 dark:text-ink-100 text-[11px] font-bold outline-hidden cursor-pointer max-w-[155px] sm:max-w-none truncate"
          >
            <option v-for="font in POEM_FONTS" :key="font.id" :value="font.id">
              {{ font.label }}
            </option>
          </select>
        </div>
      </div>

      <!-- دکمه‌های کنترل نمایش آرایه‌ها، مفهوم، ابجد و حالت مطالعه -->
      <div class="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
        <button
          type="button"
          @click="appStore.showLiteraryTags = !appStore.showLiteraryTags"
          class="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border transition-all text-[11px] sm:text-xs whitespace-nowrap"
          :class="[
            appStore.showLiteraryTags
              ? 'border-brand-500/40 bg-brand-500/10 text-brand-800 dark:text-brand-300 font-bold'
              : 'border-ink-200 dark:border-paper-border text-ink-500 hover:bg-ink-100 dark:hover:bg-paper-dark'
          ]"
          :title="appStore.showLiteraryTags ? 'مخفی‌سازی خط‌چین‌ها و نشانگر آرایه‌ها' : 'نمایش زیرخط آرایه‌ها روی کلمات'"
        >
          <Sparkles v-if="appStore.showLiteraryTags" class="w-3.5 h-3.5 text-brand-600 shrink-0" />
          <EyeOff v-else class="w-3.5 h-3.5 text-ink-400 shrink-0" />
          <span class="hidden sm:inline">{{ appStore.showLiteraryTags ? 'آرایه‌ها روشن' : 'آرایه‌ها خاموش' }}</span>
          <span class="sm:hidden">آرایه‌ها</span>
        </button>

        <button
          type="button"
          @click="appStore.showCoupletSummary = !appStore.showCoupletSummary"
          class="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border transition-all text-[11px] sm:text-xs whitespace-nowrap"
          :class="[
            appStore.showCoupletSummary
              ? 'border-brand-500/40 bg-brand-500/10 text-brand-800 dark:text-brand-300 font-bold'
              : 'border-ink-200 dark:border-paper-border text-ink-500 hover:bg-ink-100 dark:hover:bg-paper-dark'
          ]"
          :title="appStore.showCoupletSummary ? 'مخفی‌سازی کادرهای شرح و مفهوم زیر بیت‌ها' : 'نمایش شرح و مفهوم زیر ابیات'"
        >
          <BookOpenText v-if="appStore.showCoupletSummary" class="w-3.5 h-3.5 text-brand-600 shrink-0" />
          <FileText v-else class="w-3.5 h-3.5 text-ink-400 shrink-0" />
          <span class="hidden sm:inline">{{ appStore.showCoupletSummary ? 'مفهوم بیت روشن' : 'مفهوم بیت خاموش' }}</span>
          <span class="sm:hidden">مفهوم</span>
        </button>

        <button
          type="button"
          @click="appStore.showDiacritics = !appStore.showDiacritics"
          class="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border transition-all text-[11px] sm:text-xs whitespace-nowrap"
          :class="[
            appStore.showDiacritics
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-bold'
              : 'border-ink-200 dark:border-paper-border text-ink-500 hover:bg-ink-100 dark:hover:bg-paper-dark'
          ]"
          :title="appStore.showDiacritics ? 'حذف موقت اعراب (حرکات) از متن ابیات' : 'نمایش اعراب (حرکات) روی کلمات'"
        >
          <Type v-if="appStore.showDiacritics" class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <EyeOff v-else class="w-3.5 h-3.5 text-ink-400 shrink-0" />
          <span class="hidden sm:inline">{{ appStore.showDiacritics ? 'اعراب روشن' : 'بدون اعراب' }}</span>
          <span class="sm:hidden">{{ appStore.showDiacritics ? 'اعراب' : 'بی‌اعراب' }}</span>
        </button>

        <button
          type="button"
          @click="appStore.showAbjad = !appStore.showAbjad"
          class="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border transition-all text-[11px] sm:text-xs whitespace-nowrap"
          :class="[
            appStore.showAbjad
              ? 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 font-bold'
              : 'border-ink-200 dark:border-paper-border text-ink-500 hover:bg-ink-100 dark:hover:bg-paper-dark'
          ]"
          :title="appStore.showAbjad ? 'مخفی‌سازی اعداد ابجد' : 'نمایش ابجد کبیر کل شعر و هر بیت'"
        >
          <Calculator class="w-3.5 h-3.5 shrink-0" :class="appStore.showAbjad ? 'text-amber-600 dark:text-amber-400' : 'text-ink-400'" />
          <span>ابجد</span>
        </button>

        <button
          type="button"
          @click="appStore.readingMode = !appStore.readingMode"
          class="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border transition-all text-[11px] sm:text-xs whitespace-nowrap"
          :class="[
            appStore.readingMode
              ? 'bg-brand-600 text-white border-brand-600 font-bold shadow-xs'
              : 'border-ink-200 dark:border-paper-border text-ink-700 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-paper-dark'
          ]"
          title="حالت مطالعه تمام‌صفحه بدون سایدبار و نوارها"
        >
          <Maximize2 v-if="!appStore.readingMode" class="w-3.5 h-3.5 shrink-0" />
          <Minimize2 v-else class="w-3.5 h-3.5 shrink-0" />
          <span class="hidden sm:inline">{{ appStore.readingMode ? 'خروج از مطالعه' : 'حالت مطالعه' }}</span>
          <span class="sm:hidden">مطالعه</span>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useAppStore } from '../../stores/appStore';
import { POEM_FONTS, getPoemFontOption, preloadAllPoemFonts } from '../../config/fontConfig';
import { toPersianDigits } from '../../utils/persianNormalizer';
import {
  Maximize2,
  Minimize2,
  Sparkles,
  EyeOff,
  BookOpenText,
  FileText,
  Calculator,
  Type,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp
} from 'lucide-vue-next';

defineEmits(['toggle-literary-panel']);

var appStore = useAppStore();

var isCollapsed = computed(function () {
  return appStore.isSectionCollapsed('readerToolbar');
});

var currentFontLabel = computed(function () {
  return getPoemFontOption(appStore.poemFont).label;
});

onMounted(function () {
  preloadAllPoemFonts();
});

function increaseFont() {
  if (appStore.fontSize < 32) {
    appStore.fontSize += 2;
  }
}

function decreaseFont() {
  if (appStore.fontSize > 16) {
    appStore.fontSize -= 2;
  }
}
</script>
