import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { db } from '../db/GhazalDB';
import { cdnClient } from '../services/CDNClient';
import { dataVersionService, type VersionStatus } from '../services/DataVersionService';
import { packageDownloadService, type DownloadProgress } from '../services/PackageDownloadService';
import type { GanjoorManifest, GanjoorPoetRef } from '../types/ganjoor';
import type { DataPackage } from '../types/user';

var ACTIVE_STATUSES = ['preparing', 'downloading', 'paused', 'finalizing'];
var TERMINAL_DISMISS_DELAY_MS = 4000;

export const useDataStore = defineStore('data', () => {
  var manifest = ref<GanjoorManifest | null>(null);
  var installedPackages = ref<DataPackage[]>([]);
  var versionStatus = ref<VersionStatus | null>(null);
  var activeProgress = ref<Record<string, DownloadProgress>>({});
  var isLoadingManifest = ref<boolean>(false);
  var isDownloadPanelOpen = ref<boolean>(false);
  var error = ref<string | null>(null);
  var batchProgress = ref<{
    active: boolean;
    cancelled: boolean;
    total: number;
    completed: number;
    failed: number;
    currentTitle: string;
    currentPackageId: string;
  }>({
    active: false,
    cancelled: false,
    total: 0,
    completed: 0,
    failed: 0,
    currentTitle: '',
    currentPackageId: ''
  });

  var isSubscribed = false;
  var dismissTimers = new Map<string, ReturnType<typeof setTimeout>>();

  var poets = computed<GanjoorPoetRef[]>(function () {
    return manifest.value?.Poets || [];
  });

  var downloadList = computed<DownloadProgress[]>(function () {
    return Object.values(activeProgress.value);
  });

  var hasActiveDownloads = computed<boolean>(function () {
    return downloadList.value.some(function (p) {
      return ACTIVE_STATUSES.indexOf(p.status) !== -1;
    });
  });

  function subscribeToDownloads(): void {
    if (isSubscribed) return;
    isSubscribed = true;
    packageDownloadService.onAnyProgress(handleProgress);
  }

  function handleProgress(prog: DownloadProgress): void {
    var isNew = !activeProgress.value[prog.packageId];
    activeProgress.value = { ...activeProgress.value, [prog.packageId]: prog };

    var timer = dismissTimers.get(prog.packageId);
    if (timer) {
      clearTimeout(timer);
      dismissTimers.delete(prog.packageId);
    }

    if (isNew && prog.status === 'preparing') {
      isDownloadPanelOpen.value = true;
    }

    var isTerminal = ACTIVE_STATUSES.indexOf(prog.status) === -1;
    if (!isTerminal) return;

    void loadInstalledPackages();

    if (prog.status !== 'error') {
      dismissTimers.set(
        prog.packageId,
        setTimeout(function () {
          dismissProgress(prog.packageId);
        }, TERMINAL_DISMISS_DELAY_MS)
      );
    }
  }

  function dismissProgress(packageId: string): void {
    var next = { ...activeProgress.value };
    delete next[packageId];
    activeProgress.value = next;
    dismissTimers.delete(packageId);
    if (Object.keys(next).length === 0) {
      isDownloadPanelOpen.value = false;
    }
  }

  async function init() {
    subscribeToDownloads();
    await packageDownloadService.recoverInterruptedPackages();
    await loadInstalledPackages();
    await checkVersion();
    await loadManifest();
  }

  async function checkVersion() {
    versionStatus.value = await dataVersionService.checkVersionCompatibility();
  }

  async function loadManifest() {
    error.value = null;
    try {
      if (!manifest.value) {
        var cachedMeta = await db.baseMeta.get('manifest_cached');
        if (cachedMeta && cachedMeta.data) {
          manifest.value = cachedMeta.data;
        } else {
          isLoadingManifest.value = true;
        }
      }

      var remoteManifest = await cdnClient.getManifest();
      if (remoteManifest) {
        manifest.value = remoteManifest;
        void db.baseMeta.put({
          key: 'manifest_cached',
          data: JSON.parse(JSON.stringify(remoteManifest)),
          updatedAt: new Date().toISOString()
        });
      }
    } catch (err: any) {
      if (!manifest.value) {
        error.value = err.message;
      }
    } finally {
      isLoadingManifest.value = false;
    }
  }

  async function loadInstalledPackages() {
    installedPackages.value = await db.packages.toArray();
  }

  function isPackageInstalled(packageId: string): boolean {
    return installedPackages.value.some(function (p) {
      return p.id === packageId && p.status === 'ready';
    });
  }

  function isPackageAvailableOffline(packageId: string): boolean {
    if (isPackageInstalled(packageId)) return true;

    var parts = packageId.split(':');
    if (parts[0] !== 'cat' || parts.length < 3) return false;

    var poetSlug = parts[1];
    var segments = parts.slice(2).join(':').split('/').filter(Boolean);

    if (isPoetInstalled(poetSlug)) return true;

    for (var depth = segments.length - 1; depth > 0; depth--) {
      var ancestorId = `cat:${poetSlug}:${segments.slice(0, depth).join('/')}`;
      if (isPackageInstalled(ancestorId)) return true;
    }
    return false;
  }

  function isPoetInstalled(poetSlug: string): boolean {
    return isPackageInstalled(`poet:${poetSlug}`);
  }

  function isBasePackageInstalled(): boolean {
    return isPackageInstalled('base:meta');
  }

  function getProgress(packageId: string): DownloadProgress | undefined {
    return activeProgress.value[packageId];
  }

  function isDownloadActive(packageId: string): boolean {
    var prog = activeProgress.value[packageId];
    return !!prog && ACTIVE_STATUSES.indexOf(prog.status) !== -1;
  }

  async function downloadPoet(poetSlug: string, poetName: string, options?: { forceRefresh?: boolean }) {
    subscribeToDownloads();
    await packageDownloadService.downloadPoet(poetSlug, poetName, options);
    await loadInstalledPackages();
  }

  async function downloadCategory(
    poetSlug: string,
    catPath: string,
    catTitle: string,
    options?: { forceRefresh?: boolean }
  ) {
    subscribeToDownloads();
    await packageDownloadService.downloadCategory(poetSlug, catPath, catTitle, options);
    await loadInstalledPackages();
  }

  async function downloadBasePackage() {
    subscribeToDownloads();
    await packageDownloadService.downloadBasePackage();
    await loadInstalledPackages();
  }

  async function updatePackage(pkg: DataPackage) {
    if (pkg.type === 'poet') {
      await downloadPoet(pkg.slug, pkg.title, { forceRefresh: true });
      await packageDownloadService.waitForCompletion(pkg.id);
    } else if (pkg.type === 'category') {
      var separator = pkg.slug.indexOf('/');
      await downloadCategory(pkg.slug.slice(0, separator), pkg.slug.slice(separator + 1), pkg.title, {
        forceRefresh: true
      });
      await packageDownloadService.waitForCompletion(pkg.id);
    } else {
      await downloadBasePackage();
    }
    await loadInstalledPackages();
    await checkVersion();
  }

  async function updateAllOutdatedPackages() {
    var outdated = installedPackages.value.filter(function (pkg) {
      return pkg.status === 'update_available' && !isDownloadActive(pkg.id);
    });
    for (var i = 0; i < outdated.length; i++) {
      await updatePackage(outdated[i]);
    }
  }

  async function downloadPoetsBatch(items: { slug: string; name: string }[]): Promise<{ total: number; succeeded: number; failed: number; cancelled: boolean }> {
    if (batchProgress.value.active) {
      return { total: 0, succeeded: 0, failed: 0, cancelled: false };
    }

    var queue = items.filter(function (item) {
      return !isPoetInstalled(item.slug) && !isDownloadActive(`poet:${item.slug}`);
    });

    if (queue.length === 0) {
      return { total: 0, succeeded: 0, failed: 0, cancelled: false };
    }

    subscribeToDownloads();
    batchProgress.value = {
      active: true,
      cancelled: false,
      total: queue.length,
      completed: 0,
      failed: 0,
      currentTitle: queue[0].name,
      currentPackageId: `poet:${queue[0].slug}`
    };

    var succeeded = 0;
    var failed = 0;

    try {
      for (var i = 0; i < queue.length; i++) {
        if (batchProgress.value.cancelled) break;
        var item = queue[i];
        var pkgId = `poet:${item.slug}`;
        batchProgress.value.currentTitle = item.name;
        batchProgress.value.currentPackageId = pkgId;

        await downloadPoet(item.slug, item.name);
        var finalStatus = await packageDownloadService.waitForCompletion(pkgId);

        if (finalStatus === 'completed') {
          succeeded++;
        } else if (finalStatus === 'error') {
          failed++;
        }

        batchProgress.value.completed = i + 1;
        batchProgress.value.failed = failed;

        if (batchProgress.value.cancelled) break;
      }
    } finally {
      var wasCancelled = batchProgress.value.cancelled;
      batchProgress.value = {
        active: false,
        cancelled: false,
        total: 0,
        completed: 0,
        failed: 0,
        currentTitle: '',
        currentPackageId: ''
      };
      await loadInstalledPackages();
      return { total: queue.length, succeeded: succeeded, failed: failed, cancelled: wasCancelled };
    }
  }

  function cancelBatchDownload() {
    if (!batchProgress.value.active) return;
    batchProgress.value.cancelled = true;
    var currentId = batchProgress.value.currentPackageId;
    if (currentId && isDownloadActive(currentId)) {
      cancelDownload(currentId);
    }
  }

  async function resumePackage(pkg: DataPackage) {
    if (pkg.type === 'poet') {
      await downloadPoet(pkg.slug, pkg.title);
    } else if (pkg.type === 'category') {
      var separator = pkg.slug.indexOf('/');
      await downloadCategory(pkg.slug.slice(0, separator), pkg.slug.slice(separator + 1), pkg.title);
    } else {
      await downloadBasePackage();
    }
  }

  async function retryDownload(packageId: string) {
    var title = activeProgress.value[packageId]?.title || packageId;
    dismissProgress(packageId);

    if (packageId.startsWith('poet:')) {
      await downloadPoet(packageId.slice('poet:'.length), title);
    } else if (packageId.startsWith('cat:')) {
      var rest = packageId.slice('cat:'.length);
      var split = rest.indexOf(':');
      await downloadCategory(rest.slice(0, split), rest.slice(split + 1), title);
    } else {
      await downloadBasePackage();
    }
  }

  function pauseDownload(packageId: string) {
    packageDownloadService.pause(packageId);
  }

  function resumeDownload(packageId: string) {
    packageDownloadService.resume(packageId);
  }

  function cancelDownload(packageId: string) {
    packageDownloadService.cancel(packageId);
  }

  async function removePackage(packageId: string) {
    await packageDownloadService.removePackage(packageId);
    dismissProgress(packageId);
    await loadInstalledPackages();
  }

  return {
    manifest,
    poets,
    installedPackages,
    versionStatus,
    activeProgress,
    downloadList,
    hasActiveDownloads,
    isDownloadPanelOpen,
    isLoadingManifest,
    batchProgress,
    error,
    init,
    checkVersion,
    loadManifest,
    loadInstalledPackages,
    isPackageInstalled,
    isPoetInstalled,
    isPackageAvailableOffline,
    isBasePackageInstalled,
    getProgress,
    isDownloadActive,
    downloadPoet,
    downloadCategory,
    downloadBasePackage,
    updatePackage,
    updateAllOutdatedPackages,
    downloadPoetsBatch,
    cancelBatchDownload,
    resumePackage,
    retryDownload,
    pauseDownload,
    resumeDownload,
    cancelDownload,
    dismissProgress,
    removePackage
  };
});
