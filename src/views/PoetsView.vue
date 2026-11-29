<template>
  <div class="space-y-6 pb-12">
    <!-- عنوان و توضیح صفحه -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h2 class="text-2xl font-black text-ink-900 dark:text-ink-50">
          شاعران و سخن‌سرایان پارسی
        </h2>
        <p class="text-xs text-ink-500 mt-1">
          مجموعه {{ toPersianDigits(dataStore.poets.length || 246) }} شاعر از گنجینه ادبیات کهن و معاصر ایران‌زمین
        </p>
      </div>

      <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
        <!-- دکمه باز و بسته کردن بخش دانلود گروهی -->
        <button
          type="button"
          @click="showBatchManager = !showBatchManager"
          class="px-4 py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 shrink-0"
          :class="showBatchManager || dataStore.batchProgress.active
            ? 'bg-brand-600 border-brand-600 text-white shadow-xs'
            : 'bg-paper-light dark:bg-paper-surface border-ink-200 dark:border-paper-border text-ink-800 dark:text-ink-100 hover:border-brand-500/50'"
        >
          <DownloadCloud class="w-4 h-4 shrink-0" />
          <span>{{ showBatchManager ? 'بستن مدیریت دانلود' : 'مدیریت دانلود گروهی' }}</span>
          <span
            v-if="dataStore.batchProgress.active"
            class="px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 text-white"
          >
            {{ toPersianDigits(dataStore.batchProgress.completed + 1) }}/{{ toPersianDigits(dataStore.batchProgress.total) }}
          </span>
        </button>

        <!-- جست‌وجوی شاعر -->
        <div class="relative w-full sm:w-64">
          <input
            v-model="search"
            type="text"
            placeholder="جست‌وجوی نام شاعر..."
            class="w-full pr-10 pl-4 py-2.5 rounded-xl border border-ink-200 dark:border-paper-border bg-paper-light dark:bg-paper-surface text-ink-900 dark:text-ink-100 text-sm focus:ring-2 focus:ring-brand-500 outline-hidden"
          />
          <Search class="w-4 h-4 absolute right-3.5 top-3 text-ink-400" />
        </div>
      </div>
    </div>

    <!-- بخش مدیریت دانلود گروهی و فهرست‌های پیش‌فرض -->
    <PoetBatchDownloadManager v-if="showBatchManager || dataStore.batchProgress.active" />

    <!-- وضعیت لودینگ اولیه -->
    <LoadingState v-if="dataStore.isLoadingManifest" message="در حال دریافت فهرست شاعران..." />

    <!-- شبکه کارت‌های شاعران -->
    <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
      <div
        v-for="poet in filteredPoets"
        :key="poet.Id"
        class="group p-4 rounded-2xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border hover:border-brand-500/50 hover:shadow-md transition-all flex flex-col justify-between"
      >
        <router-link :to="`/poet${poet.FullUrl}`" class="block mb-3">
          <!-- نماد دایره‌ای با حرف اول -->
          <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-50 to-brand-100 dark:from-paper-dark dark:to-paper-border border border-brand-500/20 text-brand-700 dark:text-brand-300 flex items-center justify-center font-black text-lg mb-3 group-hover:scale-105 transition-transform">
            {{ poet.Nickname.slice(0, 1) }}
          </div>

          <h3 class="font-bold text-sm text-ink-900 dark:text-ink-50 group-hover:text-brand-600 transition-colors line-clamp-1">
            {{ poet.Nickname }}
          </h3>
          <span class="text-[11px] text-ink-400">
            ورود به اشعار
          </span>
        </router-link>

        <!-- وضعیت دانلود آفلاین -->
        <div class="pt-2.5 border-t border-ink-200/60 dark:border-paper-border flex items-center justify-between text-xs">
          <span
            v-if="isDownloaded(poet.FullUrl)"
            class="text-[11px] font-bold text-emerald-600 flex items-center gap-1"
          >
            <CheckCircle class="w-3.5 h-3.5" />
            آفلاین
          </span>
          <DownloadButton
            v-else
            variant="link"
            :package-id="`poet:${getPoetSlug(poet.FullUrl)}`"
            @start="downloadPoet(poet)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import DownloadButton from '../components/common/DownloadButton.vue';
import PoetBatchDownloadManager from '../components/common/PoetBatchDownloadManager.vue';
import { ref, computed, onMounted } from 'vue';
import { useDataStore } from '../stores/dataStore';
import { normalizePersian, toPersianDigits } from '../utils/persianNormalizer';
import LoadingState from '../components/common/LoadingState.vue';
import type { GanjoorPoetRef } from '../types/ganjoor';
import { Search, CheckCircle, DownloadCloud } from 'lucide-vue-next';

var dataStore = useDataStore();
var search = ref<string>('');
var showBatchManager = ref<boolean>(false);

onMounted(async function () {
  await dataStore.init();
});

var filteredPoets = computed(function () {
  var list = dataStore.poets;
  if (!search.value.trim()) return list;
  var q = normalizePersian(search.value);
  return list.filter(function (p) {
    return normalizePersian(p.Nickname).includes(q);
  });
});

function getPoetSlug(fullUrl: string): string {
  return fullUrl.replace(/^\/+|\/+$/g, '');
}

function isDownloaded(fullUrl: string): boolean {
  var slug = getPoetSlug(fullUrl);
  return dataStore.isPoetInstalled(slug);
}

async function downloadPoet(poet: GanjoorPoetRef) {
  var slug = getPoetSlug(poet.FullUrl);
  await dataStore.downloadPoet(slug, poet.Nickname);
}
</script>
