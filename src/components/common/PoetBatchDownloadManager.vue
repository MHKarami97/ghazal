<template>
  <section class="p-4 sm:p-5 rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border shadow-soft space-y-4">
    <!-- سربرگ -->
    <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-ink-200/60 dark:border-paper-border">
      <div class="flex items-center gap-2.5 min-w-0">
        <div class="w-9 h-9 rounded-xl bg-brand-500/15 text-brand-700 dark:text-brand-300 flex items-center justify-center shrink-0">
          <DownloadCloud class="w-5 h-5" />
        </div>
        <div class="min-w-0">
          <h3 class="font-bold text-sm sm:text-base text-ink-900 dark:text-ink-50">
            مدیریت دانلود گروهی شاعران
          </h3>
          <p class="text-[11px] text-ink-500 mt-0.5">
            چند شاعر یا یکی از فهرست‌های پیش‌فرض را انتخاب کنید تا همه به‌صورت یکجا دانلود شوند.
          </p>
        </div>
      </div>

      <span class="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold whitespace-nowrap">
        {{ toPersianDigits(installedPoetsCount) }} از {{ toPersianDigits(poetEntries.length) }} شاعر آفلاین
      </span>
    </div>

    <!-- وضعیت زنده صف دانلود گروهی -->
    <div
      v-if="dataStore.batchProgress.active"
      class="p-4 rounded-2xl bg-brand-500/10 border border-brand-500/30 space-y-3"
    >
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div class="flex items-center gap-2 min-w-0">
          <InlineSpinner size="sm" class="text-brand-600 shrink-0" />
          <span class="font-bold text-ink-900 dark:text-ink-50 truncate">
            در حال دانلود {{ toPersianDigits(Math.min(dataStore.batchProgress.completed + 1, dataStore.batchProgress.total)) }} از {{ toPersianDigits(dataStore.batchProgress.total) }}:
            <span class="text-brand-700 dark:text-brand-300">{{ dataStore.batchProgress.currentTitle }}</span>
          </span>
        </div>

        <button
          type="button"
          @click="dataStore.cancelBatchDownload()"
          class="px-3 py-1 rounded-xl border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-[11px] font-bold transition-colors shrink-0"
        >
          توقف صف دانلود
        </button>
      </div>

      <div class="h-2 w-full rounded-full bg-ink-200/80 dark:bg-paper-dark overflow-hidden">
        <div
          class="h-full rounded-full bg-brand-600 transition-all duration-300"
          :style="{ width: `${batchPercent}%` }"
        ></div>
      </div>

      <div class="flex items-center justify-between text-[11px] text-ink-500">
        <span>پیشرفت کل صف: ٪{{ toPersianDigits(batchPercent) }}</span>
        <span v-if="currentPoetPercent !== null">
          بسته فعلی: ٪{{ toPersianDigits(currentPoetPercent) }}
        </span>
      </div>
    </div>

    <!-- فهرست‌های پیش‌فرض -->
    <div class="space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span class="font-bold text-ink-700 dark:text-ink-300">فهرست‌های پیش‌فرض:</span>
        <div class="flex items-center gap-2 text-[11px]">
          <button
            type="button"
            @click="selectAllDownloadable"
            :disabled="dataStore.batchProgress.active || remainingPoetsCount === 0"
            class="font-bold text-brand-600 dark:text-brand-400 hover:underline disabled:opacity-40"
          >
            انتخاب همه دانلودنشده‌ها ({{ toPersianDigits(remainingPoetsCount) }})
          </button>
          <span v-if="selectedSlugs.size > 0" class="text-ink-300">·</span>
          <button
            v-if="selectedSlugs.size > 0"
            type="button"
            @click="clearSelection"
            :disabled="dataStore.batchProgress.active"
            class="font-bold text-ink-500 hover:text-rose-600 hover:underline disabled:opacity-40"
          >
            پاک کردن انتخاب
          </button>
        </div>
      </div>

      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="preset in presetSummaries"
          :key="preset.id"
          type="button"
          :disabled="dataStore.batchProgress.active || preset.pendingSlugs.length === 0"
          @click="togglePreset(preset)"
          class="px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all flex items-center gap-1.5 disabled:opacity-50"
          :class="preset.allSelected
            ? 'bg-brand-600 border-brand-600 text-white shadow-xs'
            : preset.pendingSlugs.length === 0
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-paper-warm/70 dark:bg-paper-dark border-ink-200/80 dark:border-paper-border text-ink-700 dark:text-ink-200 hover:border-brand-500/50'"
          :title="preset.description"
        >
          <span>{{ preset.label }}</span>
          <span
            v-if="preset.pendingSlugs.length === 0"
            class="text-[10px] opacity-90"
          >
            ✓
          </span>
          <span
            v-else
            class="px-1.5 py-0.5 rounded-full text-[10px]"
            :class="preset.allSelected ? 'bg-white/20 text-white' : 'bg-ink-200/70 dark:bg-paper-surface text-ink-600 dark:text-ink-300'"
          >
            {{ toPersianDigits(preset.pendingSlugs.length) }}
          </span>
        </button>
      </div>
    </div>

    <!-- جست‌وجو و فیلتر شاعران -->
    <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
      <div class="relative flex-1">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="جست‌وجوی نام شاعر در فهرست دانلود..."
          class="w-full py-2 pr-9 pl-8 rounded-xl border border-ink-200 dark:border-paper-border bg-paper-warm/50 dark:bg-paper-dark text-xs text-ink-900 dark:text-ink-100 outline-hidden focus:border-brand-500"
        />
        <Search class="w-4 h-4 text-ink-400 absolute right-3 top-2.5" />
        <button
          v-if="searchQuery"
          type="button"
          @click="searchQuery = ''"
          class="absolute left-2.5 top-2.5 text-ink-400 hover:text-ink-700"
        >
          <X class="w-3.5 h-3.5" />
        </button>
      </div>

      <div class="flex items-center p-1 rounded-xl bg-ink-200/50 dark:bg-paper-dark border border-ink-200/60 dark:border-paper-border text-[11px] shrink-0 self-start sm:self-auto">
        <button
          type="button"
          @click="listFilter = 'all'"
          class="px-2.5 py-1 rounded-lg font-bold transition-all"
          :class="listFilter === 'all' ? 'bg-paper-light dark:bg-paper-surface text-brand-600 dark:text-brand-400 shadow-xs' : 'text-ink-600 dark:text-ink-400'"
        >
          همه
        </button>
        <button
          type="button"
          @click="listFilter = 'pending'"
          class="px-2.5 py-1 rounded-lg font-bold transition-all"
          :class="listFilter === 'pending' ? 'bg-paper-light dark:bg-paper-surface text-brand-600 dark:text-brand-400 shadow-xs' : 'text-ink-600 dark:text-ink-400'"
        >
          دانلودنشده
        </button>
        <button
          type="button"
          @click="listFilter = 'selected'"
          class="px-2.5 py-1 rounded-lg font-bold transition-all"
          :class="listFilter === 'selected' ? 'bg-paper-light dark:bg-paper-surface text-brand-600 dark:text-brand-400 shadow-xs' : 'text-ink-600 dark:text-ink-400'"
        >
          انتخاب‌شده ({{ toPersianDigits(selectedSlugs.size) }})
        </button>
      </div>
    </div>

    <!-- فهرست چندانتخابی شاعران -->
    <div v-if="dataStore.isLoadingManifest && poetEntries.length === 0" class="py-8 text-center text-xs text-ink-500">
      در حال دریافت فهرست شاعران...
    </div>

    <div
      v-else-if="filteredPoets.length > 0"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto p-1"
    >
      <button
        v-for="poet in filteredPoets"
        :key="poet.slug"
        type="button"
        :disabled="poet.installed || poet.downloading || dataStore.batchProgress.active"
        @click="togglePoet(poet.slug)"
        class="p-2.5 rounded-xl border text-right transition-all flex items-center justify-between gap-2 text-xs"
        :class="poet.installed
          ? 'bg-emerald-500/5 border-emerald-500/25 text-ink-600 dark:text-ink-300 cursor-default'
          : poet.downloading
            ? 'bg-brand-500/10 border-brand-500/30 text-brand-700 dark:text-brand-300 cursor-wait'
            : selectedSlugs.has(poet.slug)
              ? 'bg-brand-500/10 border-brand-500 text-ink-900 dark:text-ink-50 font-bold shadow-2xs'
              : 'bg-paper-warm/50 dark:bg-paper-dark/60 border-ink-200/70 dark:border-paper-border text-ink-800 dark:text-ink-200 hover:border-brand-500/40'"
      >
        <div class="flex items-center gap-2 min-w-0">
          <span
            class="w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors"
            :class="poet.installed
              ? 'bg-emerald-600 border-emerald-600 text-white'
              : selectedSlugs.has(poet.slug)
                ? 'bg-brand-600 border-brand-600 text-white'
                : 'border-ink-300 dark:border-ink-600 bg-paper-light dark:bg-paper-surface'"
          >
            <Check v-if="poet.installed || selectedSlugs.has(poet.slug)" class="w-3 h-3" />
          </span>
          <span class="truncate">{{ poet.name }}</span>
        </div>

        <span v-if="poet.installed" class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
          آفلاین
        </span>
        <span v-else-if="poet.downloading" class="text-[10px] font-bold text-brand-600 shrink-0 inline-flex items-center gap-1">
          <InlineSpinner size="xs" />
          در حال دریافت
        </span>
      </button>
    </div>

    <div v-else class="py-6 text-center text-xs text-ink-400">
      شاعری مطابق فیلتر فعلی یافت نشد.
    </div>

    <!-- نوار اقدام دانلود شاعران انتخاب‌شده -->
    <div class="pt-3 border-t border-ink-200/60 dark:border-paper-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="text-xs text-ink-600 dark:text-ink-300">
        <template v-if="selectedSlugs.size > 0">
          <strong class="text-brand-700 dark:text-brand-300">{{ toPersianDigits(selectedSlugs.size) }} شاعر</strong>
          برای دانلود آفلاین انتخاب شده است.
        </template>
        <template v-else>
          برای شروع، شاعران دلخواه یا یک فهرست پیش‌فرض را انتخاب کنید.
        </template>
      </div>

      <button
        type="button"
        :disabled="selectedSlugs.size === 0 || dataStore.batchProgress.active"
        @click="startBatchDownload"
        class="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs shadow-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 shrink-0"
      >
        <Download class="w-4 h-4" />
        <span>
          {{ selectedSlugs.size > 0
            ? `دانلود ${toPersianDigits(selectedSlugs.size)} شاعر انتخاب‌شده`
            : 'دانلود شاعران انتخاب‌شده' }}
        </span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useDataStore } from '../../stores/dataStore';
import { useDialogStore } from '../../stores/dialogStore';
import { POET_DOWNLOAD_PRESETS } from '../../config/poetPresets';
import { normalizePersian, toPersianDigits } from '../../utils/persianNormalizer';
import InlineSpinner from './InlineSpinner.vue';
import { DownloadCloud, Download, Search, X, Check } from 'lucide-vue-next';

var dataStore = useDataStore();
var dialogStore = useDialogStore();

var searchQuery = ref<string>('');
var listFilter = ref<'all' | 'pending' | 'selected'>('all');
var selectedSlugs = ref<Set<string>>(new Set());

var poetEntries = computed(function () {
  return dataStore.poets.map(function (p) {
    var slug = p.FullUrl.replace(/^\/+|\/+$/g, '');
    return {
      id: p.Id,
      name: p.Nickname,
      slug: slug,
      installed: dataStore.isPoetInstalled(slug),
      downloading: dataStore.isDownloadActive(`poet:${slug}`)
    };
  });
});

var poetBySlug = computed(function () {
  var map = new Map<string, { name: string; slug: string; installed: boolean; downloading: boolean }>();
  for (var i = 0; i < poetEntries.value.length; i++) {
    map.set(poetEntries.value[i].slug, poetEntries.value[i]);
  }
  return map;
});

var installedPoetsCount = computed(function () {
  return poetEntries.value.filter(function (p) { return p.installed; }).length;
});

var remainingPoetsCount = computed(function () {
  return poetEntries.value.filter(function (p) { return !p.installed && !p.downloading; }).length;
});

// پاک کردن خودکار شاعرانی که دانلودشان تکمیل شده از فهرست انتخاب‌شده
watch(
  function () {
    return dataStore.installedPackages.length;
  },
  function () {
    if (selectedSlugs.value.size === 0) return;
    var next = new Set<string>();
    selectedSlugs.value.forEach(function (slug) {
      if (!dataStore.isPoetInstalled(slug)) {
        next.add(slug);
      }
    });
    selectedSlugs.value = next;
  }
);

var presetSummaries = computed(function () {
  return POET_DOWNLOAD_PRESETS.map(function (preset) {
    var pendingSlugs = preset.slugs.filter(function (slug) {
      var entry = poetBySlug.value.get(slug);
      return !!entry && !entry.installed && !entry.downloading;
    });
    var allSelected =
      pendingSlugs.length > 0 &&
      pendingSlugs.every(function (slug) {
        return selectedSlugs.value.has(slug);
      });
    return {
      ...preset,
      pendingSlugs: pendingSlugs,
      allSelected: allSelected
    };
  });
});

var filteredPoets = computed(function () {
  var q = searchQuery.value.trim() ? normalizePersian(searchQuery.value) : '';
  return poetEntries.value.filter(function (p) {
    if (listFilter.value === 'pending' && p.installed) return false;
    if (listFilter.value === 'selected' && !selectedSlugs.value.has(p.slug)) return false;
    if (q && !normalizePersian(p.name).includes(q)) return false;
    return true;
  });
});

var batchPercent = computed(function () {
  if (!dataStore.batchProgress.active || dataStore.batchProgress.total === 0) return 0;
  var currentId = dataStore.batchProgress.currentPackageId;
  var currentSub = currentId ? (dataStore.getProgress(currentId)?.percent || 0) / 100 : 0;
  var done = dataStore.batchProgress.completed + currentSub;
  return Math.min(100, Math.round((done / dataStore.batchProgress.total) * 100));
});

var currentPoetPercent = computed(function () {
  var currentId = dataStore.batchProgress.currentPackageId;
  if (!currentId) return null;
  var prog = dataStore.getProgress(currentId);
  return prog ? prog.percent : null;
});

function togglePoet(slug: string) {
  var entry = poetBySlug.value.get(slug);
  if (!entry || entry.installed || entry.downloading) return;
  var next = new Set(selectedSlugs.value);
  if (next.has(slug)) {
    next.delete(slug);
  } else {
    next.add(slug);
  }
  selectedSlugs.value = next;
}

function togglePreset(preset: { pendingSlugs: string[]; allSelected: boolean }) {
  if (preset.pendingSlugs.length === 0) return;
  var next = new Set(selectedSlugs.value);
  if (preset.allSelected) {
    for (var i = 0; i < preset.pendingSlugs.length; i++) {
      next.delete(preset.pendingSlugs[i]);
    }
  } else {
    for (var j = 0; j < preset.pendingSlugs.length; j++) {
      next.add(preset.pendingSlugs[j]);
    }
  }
  selectedSlugs.value = next;
}

function selectAllDownloadable() {
  var next = new Set<string>();
  for (var i = 0; i < poetEntries.value.length; i++) {
    var p = poetEntries.value[i];
    if (!p.installed && !p.downloading) {
      next.add(p.slug);
    }
  }
  selectedSlugs.value = next;
}

function clearSelection() {
  selectedSlugs.value = new Set();
}

async function startBatchDownload() {
  var items: { slug: string; name: string }[] = [];
  selectedSlugs.value.forEach(function (slug) {
    var entry = poetBySlug.value.get(slug);
    if (entry && !entry.installed && !entry.downloading) {
      items.push({ slug: entry.slug, name: entry.name });
    }
  });

  if (items.length === 0) return;

  var result = await dataStore.downloadPoetsBatch(items);
  if (result.cancelled) {
    dialogStore.notify(
      `صف دانلود متوقف شد (${toPersianDigits(result.succeeded)} شاعر دانلود شد).`,
      'warning'
    );
  } else if (result.failed > 0) {
    dialogStore.notify(
      `${toPersianDigits(result.succeeded)} شاعر با موفقیت دانلود شد و ${toPersianDigits(result.failed)} مورد با خطا مواجه شد.`,
      'warning'
    );
  } else if (result.succeeded > 0) {
    dialogStore.notify(
      `دانلود ${toPersianDigits(result.succeeded)} شاعر با موفقیت کامل شد.`,
      'success'
    );
  }
}
</script>
