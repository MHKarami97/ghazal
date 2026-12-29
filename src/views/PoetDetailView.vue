<template>
  <div class="space-y-8 pb-12">
    <!-- وضعیت بارگذاری -->
    <LoadingState v-if="isLoading" message="در حال دریافت اطلاعات دیوان و زندگینامه..." />

    <template v-else-if="poet">
      <!-- سربرگ بیوگرافی شاعر -->
      <div class="p-6 sm:p-8 rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border shadow-soft">
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center font-black text-2xl shadow-md">
              {{ poet.Nickname.slice(0, 1) }}
            </div>
            <div>
              <h2 class="text-2xl font-black text-ink-900 dark:text-ink-50">
                {{ poet.Name || poet.Nickname }}
              </h2>
              <span class="text-xs text-ink-500">
                متخلص به «{{ poet.Nickname }}»
              </span>
            </div>
          </div>

          <!-- دکمه‌های اقدام: دانلود، مقایسه و ترانه‌ها -->
          <div class="flex flex-wrap items-center gap-2">
            <router-link
              :to="`/songs?poet=${encodeURIComponent(poetSlug)}`"
              class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-ink-200 dark:border-paper-border hover:bg-paper-warm dark:hover:bg-paper-dark text-ink-800 dark:text-ink-200 font-bold text-xs transition-colors"
            >
              <Disc3 class="w-4 h-4 text-rose-600" />
              <span>ترانه‌های شاعر</span>
            </router-link>

            <router-link
              :to="`/compare?poet1=${poetSlug}`"
              class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-ink-200 dark:border-paper-border hover:bg-paper-warm dark:hover:bg-paper-dark text-ink-800 dark:text-ink-200 font-bold text-xs transition-colors"
            >
              <Scale class="w-4 h-4 text-brand-600" />
              <span>مقایسه با شاعر دیگر</span>
            </router-link>

            <span
              v-if="dataStore.isPoetInstalled(poetSlug)"
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold text-xs"
            >
              <CheckCircle class="w-4 h-4" />
              دیوان دانلود شده
            </span>
            <DownloadButton
              v-else
              variant="solid"
              :package-id="`poet:${poetSlug}`"
              idle-label="دانلود کل دیوان"
              @start="downloadPoet"
            />
          </div>
        </div>

        <!-- متن زندگینامه -->
        <p v-if="poet.Description" class="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed pt-4 border-t border-ink-200/60 dark:border-paper-border">
          {{ poet.Description }}
        </p>

        <div v-if="isStatsLoading" class="mt-6 pt-6 border-t border-ink-200/60 dark:border-paper-border flex items-center gap-2 text-xs text-ink-500">
          <InlineSpinner size="sm" class="text-brand-600" />
          <span>در حال محاسبه آمار دیوان...</span>
        </div>

        <!-- آمار جامع و ویژگی‌های شعری (در صورت موجود بودن در دیتابیس محلی) -->
        <div v-if="poetStats && poetStats.totalPoems > 0" class="mt-6 pt-6 border-t border-ink-200/60 dark:border-paper-border space-y-4">
          <div class="flex items-center justify-between">
            <h4 class="text-sm font-bold text-ink-900 dark:text-ink-100 flex items-center gap-2">
              <BarChart2 class="w-4 h-4 text-brand-600" />
              <span>آمار و ویژگی‌های شعری دیوان</span>
            </h4>
            <span class="text-xs text-ink-500">
              {{ toPersianDigits(poetStats.totalPoems) }} شعر / {{ toPersianDigits(poetStats.totalVerses) }} بیت
            </span>
          </div>

          <!-- اوزان پرکاربرد -->
          <div v-if="poetStats.topMetres.length > 0" class="space-y-2">
            <span class="text-xs font-bold text-ink-700 dark:text-ink-300">اوزان پربسامد در اشعار:</span>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <router-link
                v-for="m in poetStats.topMetres.slice(0, 4)"
                :key="m.rhythm"
                :to="`/search?rhythm=${encodeURIComponent(m.rhythm)}&poetId=${poet.Id}`"
                class="p-2.5 rounded-xl bg-paper-warm/60 dark:bg-paper-dark/60 border border-ink-200/40 dark:border-paper-border flex items-center justify-between text-xs hover:border-brand-500/50 transition-colors"
              >
                <span class="font-mono font-medium text-ink-800 dark:text-ink-200 truncate">{{ m.rhythm }}</span>
                <span class="text-brand-600 font-bold shrink-0 mr-2">{{ toPersianDigits(m.count) }} شعر (٪{{ toPersianDigits(m.percentage) }})</span>
              </router-link>
            </div>
          </div>

          <!-- واژگان پرتکرار -->
          <div v-if="poetStats.topKeywords.length > 0" class="pt-2">
            <span class="text-xs font-bold text-ink-700 dark:text-ink-300 block mb-2">واژگان پرتکرار:</span>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="kw in poetStats.topKeywords"
                :key="kw.word"
                class="px-2 py-0.5 rounded-lg bg-paper-warm/80 dark:bg-paper-dark/80 text-ink-700 dark:text-ink-300 text-[11px]"
              >
                {{ kw.word }} ({{ toPersianDigits(kw.count) }})
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- ساختار دفاتر و بخش‌های دیوان (کتاب‌ها) -->
      <div>
        <h3 class="font-bold text-base text-ink-900 dark:text-ink-50 mb-4">
          دفاتر و بخش‌های دیوان
        </h3>

        <div v-if="category" class="space-y-4">
          <!-- اگر دسته‌های فرزند دارد (مثل غزلیات، قصاید، رباعیات) -->
          <div v-if="category.ChildCats && category.ChildCats.length" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
            <div
              v-for="child in category.ChildCats"
              :key="child.Id"
              class="p-4 rounded-2xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border hover:border-brand-500/50 hover:shadow-sm transition-all flex items-center justify-between"
            >
              <router-link
                :to="getCategoryRoute(child.FullUrl)"
                class="font-bold text-sm text-ink-800 dark:text-ink-100 hover:text-brand-600 transition-colors flex-1"
              >
                {{ child.Title }}
              </router-link>

              <DownloadButton
                variant="icon"
                :package-id="getChildPackageId(child.FullUrl)"
                title="دانلود آفلاین این دفتر"
                @start="downloadChildCategory(child)"
              />
            </div>
          </div>

          <!-- اشعار مستقیم ریشه -->
          <div v-if="category.Poems && category.Poems.length" class="mt-6">
            <h4 class="text-sm font-bold text-ink-600 dark:text-ink-400 mb-3">
              اشعار موجود در این بخش:
            </h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <router-link
                v-for="poem in category.Poems"
                :key="poem.Id"
                :to="getPoemRoute(poem.FullUrl)"
                class="p-3 rounded-xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border hover:border-brand-500/50 hover:bg-brand-50/20 text-xs font-medium text-ink-800 dark:text-ink-200 transition-all flex items-center justify-between"
              >
                <span>{{ poem.Title }}</span>
                <ChevronLeft class="w-4 h-4 text-ink-400" />
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </template>

    <EmptyState
      v-else
      type="book"
      title="دریافت اطلاعات شاعر ناموفق بود"
      description="اتصال اینترنت را بررسی کنید و دوباره تلاش کنید."
    >
      <button
        @click="loadData"
        class="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md transition-colors"
      >
        تلاش مجدد
      </button>
    </EmptyState>
  </div>
</template>

<script setup lang="ts">
import EmptyState from '../components/common/EmptyState.vue';
import InlineSpinner from '../components/common/InlineSpinner.vue';
import DownloadButton from '../components/common/DownloadButton.vue';
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { cdnClient } from '../services/CDNClient';
import { loadCategoryData } from '../services/CategoryRepository';
import { db } from '../db/GhazalDB';
import { useDataStore } from '../stores/dataStore';
import { poetAnalytics, type PoetStatsResult } from '../services/PoetAnalyticsService';
import { poetSeo } from '../seo/builders.js';
import { applySeo } from '../utils/seo';
import { toPersianDigits } from '../utils/persianNormalizer';
import LoadingState from '../components/common/LoadingState.vue';
import type { GanjoorPoet, GanjoorCategory } from '../types/ganjoor';
import { Download, CheckCircle, ChevronLeft, Scale, BarChart2, Disc3 } from 'lucide-vue-next';

var route = useRoute();
var dataStore = useDataStore();

var poetSlug = computed(function () {
  return (route.params.poetSlug as string) || '';
});

var poet = ref<GanjoorPoet | null>(null);
var category = ref<GanjoorCategory | null>(null);
var poetStats = ref<PoetStatsResult | null>(null);
var isLoading = ref<boolean>(true);
var isStatsLoading = ref<boolean>(false);

onMounted(async function () {
  await loadData();
});

watch(poetSlug, function (newSlug, oldSlug) {
  if (newSlug && newSlug !== oldSlug) void loadData();
});

async function loadData() {
  isLoading.value = true;
  try {
    // ابتدا از IndexedDB
    var prefix = `/${poetSlug.value}`;
    poet.value = await db.poets.where('FullUrl').equals(prefix).first() || null;
    if (!poet.value) {
      var remotePoet = await cdnClient.getPoet(poetSlug.value);
      if (remotePoet) {
        await db.poets.put(JSON.parse(JSON.stringify(remotePoet)));
        poet.value = remotePoet;
      }
    }

    category.value = await loadCategoryData(poetSlug.value);

    if (poet.value) {
      applySeo(poetSeo(poet.value, poetSlug.value));
    }
  } catch (e) {
    console.error('Error loading poet details:', e);
  } finally {
    isLoading.value = false;
  }

  if (poet.value) {
    await loadStats(poet.value.Nickname);
  }
}

async function loadStats(nickname: string) {
  isStatsLoading.value = true;
  try {
    poetStats.value = await poetAnalytics.getPoetStats(poetSlug.value, nickname);
  } catch (e) {
    console.error('Error computing poet stats:', e);
  } finally {
    isStatsLoading.value = false;
  }
}

function getChildPackageId(fullUrl: string): string {
  var cleanCatPath = fullUrl.replace(`/${poetSlug.value}`, '').replace(/^\//, '');
  return `cat:${poetSlug.value}:${cleanCatPath}`;
}

async function downloadPoet() {
  if (poet.value) {
    await dataStore.downloadPoet(poetSlug.value, poet.value.Nickname);
  }
}

function getCategoryRoute(fullUrl: string): string {
  // /hafez/ghazal -> /poet/hafez/cat/ghazal
  var clean = fullUrl.replace(`/${poetSlug.value}`, '').replace(/^\//, '');
  return `/poet/${poetSlug.value}/cat/${clean}`;
}

function getPoemRoute(fullUrl: string): string {
  var clean = fullUrl.replace(/^\/+|\/+$/g, '');
  return `/read/${clean}`;
}

async function downloadChildCategory(child: { Title: string; FullUrl: string }) {
  var cleanCatPath = child.FullUrl.replace(`/${poetSlug.value}`, '').replace(/^\//, '');
  await dataStore.downloadCategory(poetSlug.value, cleanCatPath, child.Title);
}
</script>
