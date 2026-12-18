<template>
  <div class="space-y-5">
    <!-- کارت معرفی، جست‌وجو و پیشنهادها -->
    <div class="p-4 sm:p-5 rounded-3xl bg-paper-warm/80 dark:bg-paper-surface/80 border border-ink-200 dark:border-paper-border space-y-4">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="max-w-2xl">
          <h3 class="font-black text-base text-ink-900 dark:text-ink-50 flex items-center gap-2">
            <Network class="w-4 h-4 text-brand-600 dark:text-brand-400" />
            نمودار خویشاوندی و نسبت‌های اشخاص
          </h3>
          <p class="text-xs text-ink-500 mt-1.5 leading-relaxed">
            با انتخاب هر شخصیت، نسبت‌های او (پدر، مادر، همسر، فرزند، خواهر و برادر و نیا) به صورت نمودار نمایش داده می‌شود.
            برای جابه‌جایی شخص کانونی روی هر کارت کلیک کنید.
          </p>
        </div>

        <!-- جست‌وجوی شخص -->
        <div class="relative w-full lg:w-80 shrink-0">
          <Search class="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" />
          <input
            v-model="searchQuery"
            type="text"
            aria-label="جست‌وجوی شخصیت برای نمایش در نمودار"
            placeholder="جست‌وجوی شخص (رستم، سهراب، فریدون...)"
            class="w-full pr-10 pl-9 py-2.5 rounded-xl border border-ink-200 dark:border-paper-border bg-paper-light dark:bg-paper-surface text-ink-900 dark:text-ink-100 text-xs font-medium outline-hidden focus:ring-2 focus:ring-brand-500"
            @focus="searchOpen = true"
            @input="searchOpen = true"
            @keydown.enter.prevent="selectFirstResult"
            @keydown.esc="searchOpen = false"
            @blur="searchOpen = false"
          />
          <button
            v-if="searchQuery"
            type="button"
            aria-label="پاک کردن جست‌وجو"
            class="absolute left-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg flex items-center justify-center text-ink-400 hover:text-ink-700 dark:hover:text-ink-200 hover:bg-ink-100 dark:hover:bg-paper-dark transition-colors"
            @mousedown.prevent
            @click="clearSearch"
          >
            <X class="w-3.5 h-3.5" />
          </button>

          <div
            v-if="searchOpen && searchResults.length"
            class="absolute z-30 mt-2 w-full max-h-72 overflow-y-auto rounded-2xl border border-ink-200 dark:border-paper-border bg-paper-light dark:bg-paper-surface shadow-lifted p-1.5"
          >
            <p class="px-2.5 pt-1 pb-1.5 text-[10px] font-bold text-ink-400">
              {{ searchQuery.trim() ? 'نتایج جست‌وجو' : 'پیشنهاد کاوش' }}
            </p>
            <button
              v-for="person in searchResults"
              :key="person.Id"
              type="button"
              class="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-right hover:bg-brand-500/10 transition-colors"
              @mousedown.prevent
              @click="selectPerson(person.Id)"
            >
              <span class="min-w-0">
                <span class="block text-xs font-bold text-ink-800 dark:text-ink-100 truncate">{{ person.Name }}</span>
                <span v-if="person.FamilyTreeCaption" class="block text-[10px] text-ink-400 truncate">{{ person.FamilyTreeCaption }}</span>
              </span>
              <span
                v-if="relationCount(person.Id)"
                class="shrink-0 text-[10px] px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-700 dark:text-brand-300 font-bold"
              >
                {{ toPersianDigits(relationCount(person.Id)) }} پیوند
              </span>
            </button>
          </div>
          <div
            v-else-if="searchOpen && searchQuery.trim()"
            class="absolute z-30 mt-2 w-full rounded-2xl border border-ink-200 dark:border-paper-border bg-paper-light dark:bg-paper-surface shadow-lifted p-3 text-xs text-ink-500"
          >
            شخصیتی با این نام یافت نشد.
          </div>
        </div>
      </div>

      <!-- شخصیت‌های پرپیوند برای شروع کاوش -->
      <div v-if="topPeople.length" class="flex items-center gap-2 flex-wrap text-[11px]">
        <span class="text-ink-400 font-medium inline-flex items-center gap-1">
          <Sparkles class="w-3.5 h-3.5" />
          شخصیت‌های پرپیوند:
        </span>
        <button
          v-for="person in topPeople"
          :key="person.Id"
          type="button"
          class="px-2.5 py-1 rounded-full border font-bold transition-all"
          :class="person.Id === effectiveFocusId
            ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
            : 'bg-paper-light dark:bg-paper-surface border-ink-200 dark:border-paper-border text-ink-600 dark:text-ink-300 hover:border-brand-500/50 hover:text-brand-700 dark:hover:text-brand-300'"
          @click="selectPerson(person.Id, true)"
        >
          {{ person.Name }}
        </button>
      </div>
    </div>

    <!-- حالت لودینگ -->
    <div v-if="literaryStore.isLoading && !literaryStore.people.length" class="text-center py-12">
      <div class="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin mx-auto mb-2"></div>
      <p class="text-xs text-ink-500">در حال دریافت داده‌های خویشاوندی و چیدمان نمودار...</p>
    </div>

    <!-- حالت خالی کلی -->
    <div
      v-else-if="!peopleWithRelations"
      class="text-center py-12 p-6 rounded-2xl bg-paper-warm/50 dark:bg-paper-surface/50 border border-dashed border-ink-300 dark:border-paper-border"
    >
      <p class="text-sm font-bold text-ink-700 dark:text-ink-300 mb-1">هیچ پیوند خویشاوندی ثبت نشده است</p>
      <p class="text-xs text-ink-500">پس از دریافت داده‌های تبارشناسی، نمودار اشخاص در این بخش نمایش داده می‌شود.</p>
    </div>

    <!-- نمودار -->
    <div
      v-else-if="layout && focusPerson"
      class="rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border shadow-soft overflow-hidden"
    >
      <!-- سربرگ نمودار -->
      <div
        ref="graphTopRef"
        class="p-4 border-b border-ink-200/70 dark:border-paper-border flex flex-col md:flex-row md:items-center justify-between gap-3"
      >
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0">
            <Network class="w-4 h-4" />
          </div>
          <div class="min-w-0">
            <h4 class="text-sm font-black text-ink-900 dark:text-ink-50 truncate">
              نمودار خویشاوندی «{{ focusPerson.Name }}»
            </h4>
            <p class="text-[11px] text-ink-500 mt-0.5">
              {{ toPersianDigits(layout.nodes.length) }} شخص در نمودار
              <span class="mx-1 text-ink-300 dark:text-ink-600">•</span>
              {{ toPersianDigits(layout.edges.length) }} پیوند
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          <router-link
            :to="`/person/${focusPerson.Id}`"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-paper-warm dark:bg-paper-dark border border-ink-200 dark:border-paper-border text-ink-700 dark:text-ink-300 hover:border-brand-500/50 hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
          >
            <ExternalLink class="w-3.5 h-3.5" />
            پروفایل شخص
          </router-link>

          <div class="inline-flex items-center gap-1 rounded-xl border border-ink-200 dark:border-paper-border bg-paper-warm dark:bg-paper-dark p-1">
            <button
              type="button"
              aria-label="بزرگ‌نمایی نمودار"
              class="w-7 h-7 rounded-lg flex items-center justify-center text-ink-600 dark:text-ink-300 hover:bg-brand-500/10 hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
              @click="zoomIn"
            >
              <Plus class="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="برازش نمودار با اندازه صفحه"
              class="px-2 h-7 rounded-lg text-[10px] font-bold text-ink-600 dark:text-ink-300 hover:bg-brand-500/10 hover:text-brand-700 dark:hover:text-brand-300 transition-colors flex items-center gap-1"
              @click="resetZoom"
            >
              <RotateCcw class="w-3 h-3" />
              {{ toPersianDigits(Math.round(zoom * 100)) }}٪
            </button>
            <button
              type="button"
              aria-label="کوچک‌نمایی نمودار"
              class="w-7 h-7 rounded-lg flex items-center justify-center text-ink-600 dark:text-ink-300 hover:bg-brand-500/10 hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
              @click="zoomOut"
            >
              <Minus class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <!-- راهنمای خطوط -->
      <div class="px-4 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] font-medium text-ink-500 border-b border-ink-200/70 dark:border-paper-border bg-paper-warm/40 dark:bg-paper-dark/30">
        <span class="inline-flex items-center gap-1.5">
          <span class="w-5 h-0.5 rounded bg-brand-500"></span>
          والد ← فرزند
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="w-5 h-0.5 rounded bg-rose-500"></span>
          همسر
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="w-5 border-t-2 border-dashed border-emerald-500"></span>
          خواهر / برادر
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="w-5 border-t-2 border-dotted border-violet-500"></span>
          نیا / نواده
        </span>
        <button
          type="button"
          class="mr-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold transition-colors"
          :class="showExtendedAncestors
            ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
            : 'bg-paper-light dark:bg-paper-surface border-ink-200 dark:border-paper-border text-ink-500 hover:border-violet-500/50 hover:text-violet-700 dark:hover:text-violet-300'"
          :aria-pressed="showExtendedAncestors"
          @click="showExtendedAncestors = !showExtendedAncestors"
        >
          <span class="w-2 h-2 rounded-full" :class="showExtendedAncestors ? 'bg-white' : 'bg-violet-500'"></span>
          نمایش نیاکان و نوادگان دور
        </button>
      </div>

      <!-- حالت بدون پیوند برای شخص انتخاب‌شده -->
      <div v-if="!graphModel || !graphModel.edges.length" class="p-8 text-center space-y-3">
        <p class="text-sm font-bold text-ink-700 dark:text-ink-300">
          برای «{{ focusPerson.Name }}» پیوند خویشاوندی ثبت نشده است
        </p>
        <p class="text-xs text-ink-500">
          می‌توانید یکی از شخصیت‌های پرپیوند زیر را برای مشاهده نمودار انتخاب کنید:
        </p>
        <div class="flex items-center justify-center gap-2 flex-wrap pt-1">
          <button
            v-for="person in topPeople.slice(0, 6)"
            :key="person.Id"
            type="button"
            class="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-paper-warm dark:bg-paper-dark border border-ink-200 dark:border-paper-border text-brand-700 dark:text-brand-300 hover:border-brand-500/60 transition-colors"
            @click="selectPerson(person.Id)"
          >
            {{ person.Name }}
          </button>
        </div>
      </div>

      <!-- بوم نمودار -->
      <template v-else>
        <div
          ref="scrollContainer"
          dir="ltr"
          class="relative overflow-auto bg-gradient-to-br from-paper-warm/50 via-paper-light to-paper-warm/30 dark:from-paper-dark/50 dark:via-paper-surface dark:to-paper-dark/50 cursor-grab active:cursor-grabbing select-none"
          :class="isPanning ? 'cursor-grabbing' : ''"
          style="max-height: 72vh"
          @pointerdown="onPanStart"
          @pointermove="onPanMove"
          @pointerup="onPanEnd"
          @pointercancel="onPanEnd"
        >
          <div class="mx-auto" :style="{ width: scaledWidth + 'px', height: scaledHeight + 'px' }">
            <div
              class="relative origin-top-left"
              :style="{
                width: layout.width + 'px',
                height: layout.height + 'px',
                transform: `scale(${zoom})`
              }"
            >
              <!-- لایه خطوط پیوند -->
              <svg
                class="absolute inset-0 pointer-events-none overflow-visible"
                :width="layout.width"
                :height="layout.height"
                :viewBox="`0 0 ${layout.width} ${layout.height}`"
                aria-hidden="true"
              >
                <defs>
                  <marker id="fg-arrow-parent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#b87c2c" />
                  </marker>
                  <marker id="fg-arrow-ancestor" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#8b5cf6" />
                  </marker>
                </defs>
                <g>
                  <path
                    v-for="edge in layout.edges"
                    :key="edge.key"
                    :d="edge.path"
                    fill="none"
                    :stroke="edgeStroke(edge.type)"
                    :stroke-width="edge.type === 'Parent' ? 2.1 : 1.8"
                    :stroke-dasharray="edgeDash(edge.type)"
                    stroke-linecap="round"
                    :marker-end="edgeMarker(edge.type)"
                    :opacity="edge.type === 'Ancestor' ? 0.75 : 0.9"
                  />
                </g>
              </svg>

              <!-- برچسب نسبت روی خطوط -->
              <span
                v-for="edge in layout.edges"
                :key="'label-' + edge.key"
                dir="rtl"
                class="absolute z-10 -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-help rounded-full border bg-paper-light/95 dark:bg-paper-surface/95 px-1.5 py-0.5 text-[10px] font-bold leading-none shadow-xs whitespace-nowrap"
                :class="edgeLabelClass(edge.type)"
                :style="{ left: edge.labelX + 'px', top: edge.labelY + 'px' }"
                :title="edge.description"
              >
                {{ edge.label }}
              </span>

              <!-- کارت اشخاص -->
              <button
                v-for="node in layout.nodes"
                :key="node.personId"
                type="button"
                dir="rtl"
                class="absolute z-20 flex items-center gap-2.5 rounded-2xl border px-3 text-right shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-light dark:focus-visible:ring-offset-paper-dark"
                :class="nodeCardClass(node)"
                :style="{
                  left: node.x + 'px',
                  top: node.y + 'px',
                  width: FAMILY_NODE_WIDTH + 'px',
                  height: FAMILY_NODE_HEIGHT + 'px'
                }"
                :aria-label="nodeAriaLabel(node)"
                :title="nodeAriaLabel(node)"
                @click="selectPerson(node.personId)"
              >
                <span
                  class="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0"
                  :class="avatarClass(node)"
                >
                  {{ node.person.Name.slice(0, 1) }}
                </span>
                <span class="min-w-0 flex-1 flex flex-col gap-1">
                  <span
                    class="text-[13px] font-bold truncate leading-tight"
                    :class="node.isFocus ? 'text-brand-800 dark:text-brand-200' : 'text-ink-900 dark:text-ink-50'"
                  >
                    {{ node.person.Name }}
                  </span>
                  <span class="flex items-center gap-1.5 min-w-0">
                    <span
                      class="text-[10px] font-bold px-1.5 py-0.5 rounded-full border leading-none whitespace-nowrap shrink-0"
                      :class="roleChipClass(node)"
                    >
                      {{ node.role }}
                    </span>
                    <span v-if="formatNodeYears(node.person)" class="text-[9px] text-ink-400 truncate">
                      {{ formatNodeYears(node.person) }}
                    </span>
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>

        <!-- کارت نسبت‌های شخص کانونی -->
        <div v-if="relationGroups.length" class="p-4 sm:p-5 border-t border-ink-200/70 dark:border-paper-border space-y-3">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <h5 class="font-bold text-xs text-ink-800 dark:text-ink-100">
              نسبت‌های «{{ focusPerson.Name }}»
            </h5>
            <span class="text-[10px] text-ink-400">
              برای جابه‌جایی نمودار به شخص مقابل، روی نام او بزنید
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div
              v-for="group in relationGroups"
              :key="group.key"
              class="rounded-2xl border border-ink-200/70 dark:border-paper-border bg-paper-warm/40 dark:bg-paper-dark/30 p-3 space-y-2"
            >
              <div class="flex items-center gap-1.5 text-[11px] font-bold" :class="group.titleClass">
                <span class="w-2 h-2 rounded-full shrink-0" :class="group.dotClass"></span>
                {{ group.label }}
                <span class="text-ink-400 font-medium">({{ toPersianDigits(group.items.length) }})</span>
              </div>
              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="item in group.items"
                  :key="item.personId"
                  type="button"
                  class="px-2.5 py-1 rounded-xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border text-[11px] font-medium text-ink-700 dark:text-ink-300 hover:border-brand-500/60 hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
                  @click="selectPerson(item.personId, true)"
                >
                  {{ item.name }}
                  <span class="text-[9px] text-ink-400 mr-1">({{ item.role }})</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { useLiteraryStore } from '../../stores/literaryStore';
import { toPersianDigits, normalizePersian } from '../../utils/persianNormalizer';
import {
  FAMILY_NODE_WIDTH,
  FAMILY_NODE_HEIGHT,
  buildKinshipIndex,
  buildFamilyGraph,
  layoutFamilyGraph,
  type FamilyEdgeType,
  type PositionedFamilyNode
} from '../../utils/kinshipGraph';
import type { GanjoorPerson } from '../../types/ganjoor';
import { Search, X, Plus, Minus, RotateCcw, ExternalLink, Sparkles, Network } from 'lucide-vue-next';

interface RelationGroupView {
  key: string;
  label: string;
  titleClass: string;
  dotClass: string;
  items: { personId: number; name: string; role: string }[];
}

var literaryStore = useLiteraryStore();
var searchQuery = ref<string>('');
var searchOpen = ref<boolean>(false);
var focusPersonId = ref<number | null>(null);
var zoom = ref<number>(1);
var autoFit = ref<boolean>(true);
var showExtendedAncestors = ref<boolean>(false);
var isPanning = ref<boolean>(false);
var scrollContainer = ref<HTMLElement | null>(null);
var graphTopRef = ref<HTMLElement | null>(null);
var panStart = { x: 0, y: 0, left: 0, top: 0 };

onMounted(async function () {
  window.addEventListener('resize', handleResize);
  await literaryStore.loadBaseMeta();
  nextTick(fitGraph);
});

onBeforeUnmount(function () {
  window.removeEventListener('resize', handleResize);
});

var kinshipIndex = computed(function () {
  return buildKinshipIndex(literaryStore.people, literaryStore.relations);
});

var topPeople = computed(function () {
  var idx = kinshipIndex.value;
  var people = literaryStore.people.filter(function (p) {
    return (idx.neighborIdsOf.get(p.Id) || []).length > 0;
  });
  return [...people]
    .sort(function (a, b) {
      var da = (idx.neighborIdsOf.get(a.Id) || []).length;
      var db = (idx.neighborIdsOf.get(b.Id) || []).length;
      if (db !== da) return db - da;
      var ia = a.Importance === 'Important' ? 1 : 0;
      var ib = b.Importance === 'Important' ? 1 : 0;
      if (ib !== ia) return ib - ia;
      return a.Name.localeCompare(b.Name, 'fa');
    })
    .slice(0, 8);
});

var peopleWithRelations = computed(function () {
  return topPeople.value.length > 0;
});

var effectiveFocusId = computed(function () {
  if (focusPersonId.value !== null && literaryStore.getPersonById(focusPersonId.value)) {
    return focusPersonId.value;
  }
  if (topPeople.value.length) return topPeople.value[0].Id;
  return literaryStore.people.length ? literaryStore.people[0].Id : null;
});

var focusPerson = computed(function () {
  if (effectiveFocusId.value === null) return null;
  return literaryStore.getPersonById(effectiveFocusId.value) || null;
});

var searchResults = computed(function () {
  var q = normalizePersian(searchQuery.value);
  var idx = kinshipIndex.value;
  if (!q) return topPeople.value.slice(0, 8);

  var matches = literaryStore.people.filter(function (p) {
    if (normalizePersian(p.Name).indexOf(q) !== -1) return true;
    if (p.FamilyTreeCaption && normalizePersian(p.FamilyTreeCaption).indexOf(q) !== -1) return true;
    return false;
  });

  return matches
    .sort(function (a, b) {
      var aHasRelation = (idx.neighborIdsOf.get(a.Id) || []).length > 0 ? 0 : 1;
      var bHasRelation = (idx.neighborIdsOf.get(b.Id) || []).length > 0 ? 0 : 1;
      if (aHasRelation !== bHasRelation) return aHasRelation - bHasRelation;
      var aStarts = normalizePersian(a.Name).startsWith(q) ? 0 : 1;
      var bStarts = normalizePersian(b.Name).startsWith(q) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      return a.Name.localeCompare(b.Name, 'fa');
    })
    .slice(0, 10);
});

var focusHasCloseRelations = computed(function () {
  var id = effectiveFocusId.value;
  if (id === null) return false;
  var idx = kinshipIndex.value;
  return (
    (idx.parentIdsOf.get(id) || []).length > 0 ||
    (idx.childIdsOf.get(id) || []).length > 0 ||
    (idx.spouseIdsOf.get(id) || []).length > 0 ||
    (idx.siblingIdsOf.get(id) || []).length > 0
  );
});

var graphModel = computed(function () {
  if (effectiveFocusId.value === null) return null;
  var includeExtended = showExtendedAncestors.value || !focusHasCloseRelations.value;
  return buildFamilyGraph(kinshipIndex.value, effectiveFocusId.value, includeExtended);
});

var layout = computed(function () {
  if (!graphModel.value) return null;
  return layoutFamilyGraph(graphModel.value, kinshipIndex.value);
});

var scaledWidth = computed(function () {
  return layout.value ? Math.round(layout.value.width * zoom.value) : 0;
});

var scaledHeight = computed(function () {
  return layout.value ? Math.round(layout.value.height * zoom.value) : 0;
});

var relationGroups = computed(function (): RelationGroupView[] {
  var model = graphModel.value;
  if (!model) return [];

  var config: {
    key: string;
    label: string;
    kinds: string[];
    titleClass: string;
    dotClass: string;
  }[] = [
    { key: 'parents', label: 'پدر و مادر', kinds: ['parent'], titleClass: 'text-brand-700 dark:text-brand-300', dotClass: 'bg-brand-500' },
    { key: 'spouses', label: 'همسران', kinds: ['spouse'], titleClass: 'text-rose-700 dark:text-rose-300', dotClass: 'bg-rose-500' },
    { key: 'children', label: 'فرزندان', kinds: ['child'], titleClass: 'text-emerald-700 dark:text-emerald-300', dotClass: 'bg-emerald-500' },
    { key: 'siblings', label: 'خواهر و برادر', kinds: ['sibling'], titleClass: 'text-violet-700 dark:text-violet-300', dotClass: 'bg-violet-500' },
    { key: 'ancestors', label: 'نیا و نیاکان', kinds: ['grandparent', 'ancestor'], titleClass: 'text-violet-700 dark:text-violet-300', dotClass: 'bg-violet-500' },
    { key: 'descendants', label: 'نوادگان', kinds: ['grandchild', 'descendant'], titleClass: 'text-emerald-700 dark:text-emerald-300', dotClass: 'bg-emerald-500' }
  ];

  var modelNodes = model.nodes;
  var groups: RelationGroupView[] = [];
  config.forEach(function (cfg) {
    var items = modelNodes
      .filter(function (n) {
        return !n.isFocus && cfg.kinds.indexOf(n.kind) !== -1;
      })
      .map(function (n) {
        return { personId: n.personId, name: getPersonName(n.personId), role: n.role };
      });
    if (items.length) {
      groups.push({
        key: cfg.key,
        label: cfg.label,
        titleClass: cfg.titleClass,
        dotClass: cfg.dotClass,
        items
      });
    }
  });
  return groups;
});

watch(
  function () {
    return [
      effectiveFocusId.value,
      showExtendedAncestors.value,
      layout.value ? layout.value.width : 0,
      graphModel.value ? graphModel.value.edges.length : 0
    ] as const;
  },
  function () {
    nextTick(fitGraph);
  }
);

function getPersonName(id: number): string {
  var person = literaryStore.getPersonById(id);
  return person ? person.Name : `شخص کد ${id}`;
}

function relationCount(id: number): number {
  return (kinshipIndex.value.neighborIdsOf.get(id) || []).length;
}

function selectPerson(id: number, shouldScroll = false): void {
  focusPersonId.value = id;
  searchQuery.value = '';
  searchOpen.value = false;
  nextTick(function () {
    fitGraph();
    if (shouldScroll && graphTopRef.value) {
      graphTopRef.value.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

function selectFirstResult(): void {
  if (!searchQuery.value.trim() || !searchResults.value.length) return;
  selectPerson(searchResults.value[0].Id);
}

function clearSearch(): void {
  searchQuery.value = '';
  searchOpen.value = true;
}

function fitGraph(): void {
  var el = scrollContainer.value;
  var currentLayout = layout.value;
  if (!el || !currentLayout) return;
  var available = el.clientWidth - 24;
  if (available <= 0) return;
  var fit = Math.min(1, available / currentLayout.width);
  zoom.value = Math.max(0.55, Math.round(fit * 100) / 100);
  autoFit.value = true;
  centerScroll();
}

function centerScroll(): void {
  nextTick(function () {
    var el = scrollContainer.value;
    if (!el) return;
    el.scrollLeft = Math.max(0, Math.round((el.scrollWidth - el.clientWidth) / 2));
    el.scrollTop = 0;
  });
}

function zoomIn(): void {
  autoFit.value = false;
  zoom.value = Math.min(1.6, Math.round((zoom.value + 0.1) * 100) / 100);
}

function zoomOut(): void {
  autoFit.value = false;
  zoom.value = Math.max(0.5, Math.round((zoom.value - 0.1) * 100) / 100);
}

function resetZoom(): void {
  fitGraph();
}

function handleResize(): void {
  if (autoFit.value) fitGraph();
}

function onPanStart(e: PointerEvent): void {
  if (e.pointerType === 'touch' || e.button !== 0) return;
  var target = e.target as HTMLElement | null;
  if (target && target.closest('button, a, input')) return;
  var el = scrollContainer.value;
  if (!el) return;
  isPanning.value = true;
  panStart = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop };
  el.setPointerCapture(e.pointerId);
}

function onPanMove(e: PointerEvent): void {
  if (!isPanning.value) return;
  var el = scrollContainer.value;
  if (!el) return;
  el.scrollLeft = panStart.left - (e.clientX - panStart.x);
  el.scrollTop = panStart.top - (e.clientY - panStart.y);
}

function onPanEnd(e: PointerEvent): void {
  if (!isPanning.value) return;
  isPanning.value = false;
  var el = scrollContainer.value;
  if (el && el.hasPointerCapture(e.pointerId)) {
    el.releasePointerCapture(e.pointerId);
  }
}

function edgeStroke(type: FamilyEdgeType): string {
  switch (type) {
    case 'Parent': return '#b87c2c';
    case 'Spouse': return '#f43f5e';
    case 'Sibling': return '#10b981';
    case 'Ancestor': return '#8b5cf6';
  }
}

function edgeDash(type: FamilyEdgeType): string | undefined {
  if (type === 'Sibling') return '6 5';
  if (type === 'Ancestor') return '2 6';
  return undefined;
}

function edgeMarker(type: FamilyEdgeType): string | undefined {
  if (type === 'Parent') return 'url(#fg-arrow-parent)';
  if (type === 'Ancestor') return 'url(#fg-arrow-ancestor)';
  return undefined;
}

function edgeLabelClass(type: FamilyEdgeType): string {
  switch (type) {
    case 'Parent': return 'border-brand-500/35 text-brand-700 dark:text-brand-300';
    case 'Spouse': return 'border-rose-500/35 text-rose-700 dark:text-rose-300';
    case 'Sibling': return 'border-emerald-500/35 text-emerald-700 dark:text-emerald-300';
    case 'Ancestor': return 'border-violet-500/35 text-violet-700 dark:text-violet-300';
  }
}

function nodeAccent(node: PositionedFamilyNode): 'brand' | 'rose' | 'violet' | 'emerald' {
  if (node.kind === 'spouse') return 'rose';
  if (node.kind === 'sibling') return 'violet';
  if (node.kind === 'child' || node.kind === 'grandchild' || node.kind === 'descendant') return 'emerald';
  return 'brand';
}

var ROLE_CHIP_CLASSES: Record<string, string> = {
  brand: 'bg-brand-500/10 text-brand-700 dark:text-brand-300 border-brand-500/25',
  rose: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25',
  violet: 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25',
  emerald: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
};

function roleChipClass(node: PositionedFamilyNode): string {
  if (node.isFocus) return 'bg-brand-600 text-white border-brand-600';
  return ROLE_CHIP_CLASSES[nodeAccent(node)];
}

function avatarClass(node: PositionedFamilyNode): string {
  if (node.isFocus) return 'bg-brand-600 text-white';
  if (node.gender === 'male') return 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300';
  if (node.gender === 'female') return 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300';
  return 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300';
}

function nodeCardClass(node: PositionedFamilyNode): string {
  if (node.isFocus) return 'bg-brand-50 dark:bg-brand-950/40 border-brand-500 ring-2 ring-brand-500/25';
  return 'bg-paper-light dark:bg-paper-surface border-ink-200 dark:border-paper-border hover:border-brand-500/60';
}

function nodeAriaLabel(node: PositionedFamilyNode): string {
  var focusName = focusPerson.value ? focusPerson.value.Name : '';
  var roleText = node.isFocus ? 'شخص کانونی نمودار' : `${node.role} نسبت به ${focusName}`;
  return `${node.person.Name} — ${roleText}`;
}

function formatNodeYears(person: GanjoorPerson): string {
  if (person.BirthYearInLHijri && person.DeathYearInLHijri) {
    return `${toPersianDigits(person.BirthYearInLHijri)}–${toPersianDigits(person.DeathYearInLHijri)} هـ.ق`;
  }
  if (person.BirthYearInLHijri) {
    return `زاده ${toPersianDigits(person.BirthYearInLHijri)} هـ.ق`;
  }
  return '';
}
</script>
