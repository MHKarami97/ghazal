import { defineStore } from 'pinia';
import { ref } from 'vue';

export type ConfirmVariant = 'primary' | 'danger';
export type ToastVariant = 'success' | 'info' | 'warning' | 'error';

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmVariant;
}

export interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface PendingConfirm {
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  variant: ConfirmVariant;
  resolve: (result: boolean) => void;
}

export const useDialogStore = defineStore('dialog', function () {
  var activeConfirm = ref<PendingConfirm | null>(null);
  var toasts = ref<ToastItem[]>([]);
  var nextToastId = 1;

  /**
   * نمایش پنجره تایید سفارشی به‌جای confirm مرورگر
   */
  function confirm(options: ConfirmOptions | string): Promise<boolean> {
    var normalized: ConfirmOptions = typeof options === 'string' ? { message: options } : options;

    if (activeConfirm.value) {
      activeConfirm.value.resolve(false);
      activeConfirm.value = null;
    }

    return new Promise<boolean>(function (resolve) {
      activeConfirm.value = {
        title: normalized.title || 'تایید عملیات',
        message: normalized.message,
        confirmText: normalized.confirmText || 'تایید',
        cancelText: normalized.cancelText || 'انصراف',
        variant: normalized.variant || 'primary',
        resolve: resolve
      };
    });
  }

  function resolveConfirm(result: boolean) {
    if (!activeConfirm.value) return;
    var resolver = activeConfirm.value.resolve;
    activeConfirm.value = null;
    resolver(result);
  }

  /**
   * نمایش اعلان سبک به‌جای alert مرورگر
   */
  function notify(message: string, variant: ToastVariant = 'info', durationMs = 3600) {
    var id = nextToastId++;
    toasts.value.push({ id: id, message: message, variant: variant });
    if (durationMs > 0 && typeof window !== 'undefined') {
      window.setTimeout(function () {
        dismissToast(id);
      }, durationMs);
    }
  }

  function dismissToast(id: number) {
    toasts.value = toasts.value.filter(function (item) {
      return item.id !== id;
    });
  }

  return {
    activeConfirm,
    toasts,
    confirm,
    resolveConfirm,
    notify,
    dismissToast
  };
});
