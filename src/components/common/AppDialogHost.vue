<template>
  <teleport to="body">
    <!-- پنجره تایید سفارشی -->
    <transition name="dialog-fade">
      <div
        v-if="dialogStore.activeConfirm"
        class="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        :aria-label="dialogStore.activeConfirm.title"
        @click.self="dialogStore.resolveConfirm(false)"
      >
        <div class="w-full max-w-sm rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200 dark:border-paper-border p-5 sm:p-6 shadow-2xl space-y-4">
          <div class="flex items-start gap-3">
            <div
              class="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              :class="dialogStore.activeConfirm.variant === 'danger'
                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                : 'bg-brand-500/15 text-brand-600 dark:text-brand-400'"
            >
              <AlertTriangle v-if="dialogStore.activeConfirm.variant === 'danger'" class="w-5 h-5" />
              <HelpCircle v-else class="w-5 h-5" />
            </div>

            <div class="min-w-0 flex-1">
              <h3 class="text-sm sm:text-base font-black text-ink-900 dark:text-ink-50">
                {{ dialogStore.activeConfirm.title }}
              </h3>
              <p class="text-xs sm:text-[13px] text-ink-600 dark:text-ink-300 mt-1.5 leading-relaxed">
                {{ dialogStore.activeConfirm.message }}
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              @click="dialogStore.resolveConfirm(true)"
              class="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white shadow-xs transition-all active:scale-[0.98]"
              :class="dialogStore.activeConfirm.variant === 'danger'
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-brand-600 hover:bg-brand-700'"
            >
              {{ dialogStore.activeConfirm.confirmText }}
            </button>
            <button
              type="button"
              @click="dialogStore.resolveConfirm(false)"
              class="flex-1 py-2.5 px-4 rounded-xl border border-ink-200 dark:border-paper-border bg-paper-warm/70 dark:bg-paper-dark hover:bg-ink-100 dark:hover:bg-paper-border text-ink-700 dark:text-ink-200 text-xs font-bold transition-colors"
            >
              {{ dialogStore.activeConfirm.cancelText }}
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- اعلانات پیام کوتاه (Toast) -->
    <div
      v-if="dialogStore.toasts.length > 0"
      class="fixed top-20 left-1/2 -translate-x-1/2 z-[65] w-[calc(100%-2rem)] max-w-md space-y-2 pointer-events-none"
      aria-live="polite"
    >
      <transition-group name="toast-slide">
        <div
          v-for="toast in dialogStore.toasts"
          :key="toast.id"
          class="pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-lifted backdrop-blur-md text-xs font-bold"
          :class="toastClasses(toast.variant)"
        >
          <CheckCircle2 v-if="toast.variant === 'success'" class="w-4 h-4 shrink-0" />
          <AlertCircle v-else-if="toast.variant === 'warning' || toast.variant === 'error'" class="w-4 h-4 shrink-0" />
          <Info v-else class="w-4 h-4 shrink-0" />

          <span class="flex-1 leading-relaxed">{{ toast.message }}</span>

          <button
            type="button"
            @click="dialogStore.dismissToast(toast.id)"
            class="p-1 rounded-lg opacity-70 hover:opacity-100 transition-opacity shrink-0"
            aria-label="بستن اعلان"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
      </transition-group>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue';
import { useDialogStore, type ToastVariant } from '../../stores/dialogStore';
import { AlertTriangle, HelpCircle, CheckCircle2, AlertCircle, Info, X } from 'lucide-vue-next';

var dialogStore = useDialogStore();

function toastClasses(variant: ToastVariant): string {
  if (variant === 'success') {
    return 'bg-emerald-50/95 dark:bg-emerald-950/95 border-emerald-500/40 text-emerald-900 dark:text-emerald-100';
  }
  if (variant === 'warning') {
    return 'bg-amber-50/95 dark:bg-amber-950/95 border-amber-500/40 text-amber-900 dark:text-amber-100';
  }
  if (variant === 'error') {
    return 'bg-rose-50/95 dark:bg-rose-950/95 border-rose-500/40 text-rose-900 dark:text-rose-100';
  }
  return 'bg-paper-light/95 dark:bg-paper-surface/95 border-brand-500/35 text-ink-900 dark:text-ink-50';
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && dialogStore.activeConfirm) {
    dialogStore.resolveConfirm(false);
  }
}

onMounted(function () {
  window.addEventListener('keydown', onKeydown);
});

onBeforeUnmount(function () {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<style scoped>
.dialog-fade-enter-active,
.dialog-fade-leave-active {
  transition: opacity 0.18s ease;
}
.dialog-fade-enter-from,
.dialog-fade-leave-to {
  opacity: 0;
}

.toast-slide-enter-active,
.toast-slide-leave-active {
  transition: all 0.22s ease;
}
.toast-slide-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}
.toast-slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
