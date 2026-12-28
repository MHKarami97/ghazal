<template>
  <div class="max-w-3xl mx-auto space-y-6 pb-16">
    <div>
      <h2 class="text-2xl font-black text-ink-900 dark:text-ink-50">
        تنظیمات و مدیریت داده‌ها
      </h2>
      <p class="text-xs text-ink-500 mt-1">
        مدیریت ظاهر، مطالعه، آزمون، بسته‌های آفلاین و پشتیبان‌گیری
      </p>
    </div>

    <!-- نوار تب‌بندی تنظیمات -->
    <div
      class="flex items-center gap-1.5 p-1.5 rounded-2xl bg-paper-warm/80 dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="tablist"
      aria-label="بخش‌های تنظیمات"
    >
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="activeTab === tab.id"
        @click="activeTab = tab.id"
        class="flex-1 min-w-max flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap"
        :class="activeTab === tab.id
          ? 'bg-brand-600 text-white shadow-xs'
          : 'text-ink-600 dark:text-ink-300 hover:bg-paper-light dark:hover:bg-paper-dark'"
      >
        <component :is="tab.icon" class="w-4 h-4 shrink-0" />
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <!-- تب پروفایل -->
    <div v-show="activeTab === 'profile'" class="space-y-5">
      <div class="p-5 sm:p-6 rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border shadow-soft space-y-5">
        <div class="flex items-center gap-2 pb-3 border-b border-ink-200/60 dark:border-paper-border">
          <UserRound class="w-5 h-5 text-brand-600" />
          <h3 class="font-bold text-base text-ink-900 dark:text-ink-50">
            پروفایل کاربری
          </h3>
        </div>

        <div class="flex items-center gap-4">
          <div class="w-16 h-16 rounded-3xl bg-gradient-to-br from-brand-400 to-brand-600 text-white flex items-center justify-center text-2xl font-black shrink-0 shadow-lg shadow-brand-500/20">
            <span v-if="appStore.userName">{{ profileInitial }}</span>
            <UserRound v-else class="w-7 h-7" />
          </div>
          <div class="min-w-0">
            <p class="font-bold text-sm text-ink-900 dark:text-ink-50 truncate">
              {{ appStore.userName || 'کاربر مهمان' }}
            </p>
            <p class="text-[11px] text-ink-500 mt-1 leading-relaxed">
              این نام فقط روی همین دستگاه ذخیره می‌شود و برای خوش‌آمدگویی در صفحه اصلی به کار می‌رود.
            </p>
          </div>
        </div>

        <div class="space-y-2">
          <label for="profile-name" class="font-bold text-xs text-ink-800 dark:text-ink-200 block">
            نام نمایشی شما:
          </label>
          <div class="flex flex-col sm:flex-row gap-2">
            <input
              id="profile-name"
              v-model="profileNameInput"
              type="text"
              maxlength="40"
              placeholder="نام خود را وارد کنید..."
              class="flex-1 min-w-0 px-4 py-2.5 rounded-xl border border-ink-200 dark:border-paper-border bg-paper-warm/50 dark:bg-paper-dark text-sm focus:ring-2 focus:ring-brand-500 outline-hidden"
              @keyup.enter="saveProfile"
            />
            <button
              type="button"
              @click="saveProfile"
              class="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-xs transition-colors shrink-0"
            >
              ذخیره نام
            </button>
            <button
              v-if="appStore.userName"
              type="button"
              @click="clearProfileName"
              class="px-4 py-2.5 rounded-xl border border-ink-200 dark:border-paper-border text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-paper-dark font-bold text-xs transition-colors shrink-0"
            >
              حذف نام
            </button>
          </div>
          <p class="text-[10px] text-ink-400">
            حداکثر ۴۰ نویسه؛ خالی گذاشتن نام و ذخیره، آن را پاک می‌کند.
          </p>
        </div>
      </div>
    </div>

    <!-- تب ۱: ظاهر و قلم -->
    <div v-show="activeTab === 'appearance'" class="space-y-5">
      <!-- تم برنامه -->
      <div class="p-5 sm:p-6 rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border shadow-soft space-y-4">
        <div class="flex items-center gap-2 pb-3 border-b border-ink-200/60 dark:border-paper-border">
          <Palette class="w-5 h-5 text-brand-600" />
          <h3 class="font-bold text-base text-ink-900 dark:text-ink-50">
            پوسته و رنگ برنامه
          </h3>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <span class="font-bold text-ink-800 dark:text-ink-200 block">حالت نمایش (تم):</span>
            <span class="text-[11px] text-ink-500">انتخاب تم روشن، تاریک یا هماهنگ با تنظیمات دستگاه</span>
          </div>
          <div class="flex bg-ink-200/60 dark:bg-paper-dark p-1 rounded-xl self-start sm:self-auto">
            <button
              type="button"
              @click="appStore.applyTheme('light')"
              class="px-3.5 py-1.5 rounded-lg font-bold transition-all"
              :class="appStore.theme === 'light' ? 'bg-paper-light shadow-xs text-amber-600' : 'text-ink-600 dark:text-ink-400'"
            >
              روشن
            </button>
            <button
              type="button"
              @click="appStore.applyTheme('dark')"
              class="px-3.5 py-1.5 rounded-lg font-bold transition-all"
              :class="appStore.theme === 'dark' ? 'bg-paper-surface shadow-xs text-blue-400' : 'text-ink-600 dark:text-ink-400'"
            >
              تاریک
            </button>
            <button
              type="button"
              @click="appStore.applyTheme('system')"
              class="px-3.5 py-1.5 rounded-lg font-bold transition-all"
              :class="appStore.theme === 'system' ? 'bg-paper-light dark:bg-paper-surface shadow-xs text-ink-900 dark:text-ink-100' : 'text-ink-600 dark:text-ink-400'"
            >
              خودکار
            </button>
          </div>
        </div>
      </div>

      <!-- فونت و اندازه متن شعر -->
      <div class="p-5 sm:p-6 rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border shadow-soft space-y-5">
        <div class="flex items-center gap-2 pb-3 border-b border-ink-200/60 dark:border-paper-border">
          <Type class="w-5 h-5 text-brand-600" />
          <h3 class="font-bold text-base text-ink-900 dark:text-ink-50">
            قلم و اندازه متن اشعار
          </h3>
        </div>

        <div class="space-y-2.5">
          <div>
            <span class="font-bold text-xs text-ink-800 dark:text-ink-200 block">
              فونت متن اشعار:
            </span>
            <span class="text-[11px] text-ink-500">
              این قلم تنها برای متن اشعار (صفحه شعر، فال و شعر روز) به‌کار می‌رود و ظاهر کلی برنامه تغییر نمی‌کند.
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <button
              v-for="font in POEM_FONTS"
              :key="font.id"
              type="button"
              @click="appStore.poemFont = font.id"
              class="p-3.5 rounded-2xl border text-right transition-all flex flex-col justify-between gap-2"
              :class="appStore.poemFont === font.id
                ? 'border-brand-600 bg-brand-500/10 ring-1 ring-brand-500/30 shadow-2xs'
                : 'border-ink-200/80 dark:border-paper-border bg-paper-warm/50 dark:bg-paper-dark/60 hover:border-brand-500/40'"
            >
              <div>
                <div class="flex items-center justify-between gap-2">
                  <span class="font-bold text-xs text-ink-900 dark:text-ink-50">{{ font.label }}</span>
                  <span
                    v-if="appStore.poemFont === font.id"
                    class="text-[10px] px-1.5 py-0.5 rounded-md bg-brand-600 text-white font-bold"
                  >
                    فعال
                  </span>
                </div>
                <p class="text-[10px] text-ink-500 mt-0.5 leading-relaxed">
                  {{ font.description }}
                </p>
              </div>
              <div
                class="pt-2 border-t border-ink-200/50 dark:border-paper-border/60 text-sm text-ink-800 dark:text-ink-100 leading-relaxed truncate"
                :style="{ fontFamily: font.cssFamily }"
              >
                شب تاریک و بیم موج و گردابی چنین هایل
              </div>
            </button>
          </div>
        </div>

        <!-- اندازه قلم شعر -->
        <div class="flex items-center justify-between gap-3 pt-3 border-t border-ink-200/60 dark:border-paper-border text-xs">
          <div>
            <span class="font-bold text-ink-800 dark:text-ink-200 block">اندازه قلم ابیات:</span>
            <span class="text-[11px] text-ink-500">تنظیم بزرگی متن اشعار ({{ toPersianDigits(appStore.fontSize) }} پیکسل)</span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              @click="appStore.fontSize = Math.max(16, appStore.fontSize - 1)"
              class="w-8 h-8 rounded-xl border border-ink-200 dark:border-paper-border bg-paper-warm/70 dark:bg-paper-dark hover:border-brand-500/50 font-bold text-sm text-ink-800 dark:text-ink-100 transition-colors"
              title="کوچک‌تر کردن قلم"
            >
              -
            </button>
            <span class="min-w-[3rem] text-center font-bold text-ink-900 dark:text-ink-50">
              {{ toPersianDigits(appStore.fontSize) }}
            </span>
            <button
              type="button"
              @click="appStore.fontSize = Math.min(32, appStore.fontSize + 1)"
              class="w-8 h-8 rounded-xl border border-ink-200 dark:border-paper-border bg-paper-warm/70 dark:bg-paper-dark hover:border-brand-500/50 font-bold text-sm text-ink-800 dark:text-ink-100 transition-colors"
              title="بزرگ‌تر کردن قلم"
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- تب ۲: صفحه شعر و آزمون -->
    <div v-show="activeTab === 'reading'" class="space-y-5">
      <!-- تنظیمات آزمون و مرور -->
      <div class="p-5 sm:p-6 rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border shadow-soft space-y-4">
        <div class="flex items-center gap-2 pb-3 border-b border-ink-200/60 dark:border-paper-border">
          <Brain class="w-5 h-5 text-brand-600" />
          <h3 class="font-bold text-base text-ink-900 dark:text-ink-50">
            تنظیمات آزمون‌ها و یادآوری
          </h3>
        </div>

        <!-- رفتار رفتن به سوال بعدی در آزمون‌ها -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div class="min-w-0">
            <span class="font-bold text-ink-800 dark:text-ink-200 block">
              انتقال به سؤال بعدی پس از پاسخ در آزمون‌ها:
            </span>
            <span class="text-[11px] text-ink-500 block mt-0.5 leading-relaxed">
              تعیین کنید پس از پاسخ به هر سؤال، با زدن دکمه تایید توسط شما به سؤال بعد برود یا به‌صورت خودکار منتقل شود.
            </span>
          </div>
          <div class="flex bg-ink-200/60 dark:bg-paper-dark p-1 rounded-xl shrink-0 self-start sm:self-auto">
            <button
              type="button"
              @click="appStore.quizAutoAdvance = false"
              class="px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap"
              :class="!appStore.quizAutoAdvance ? 'bg-paper-light dark:bg-paper-surface shadow-xs text-brand-600 dark:text-brand-400' : 'text-ink-600 dark:text-ink-400'"
            >
              با تایید کاربر
            </button>
            <button
              type="button"
              @click="appStore.quizAutoAdvance = true"
              class="px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap"
              :class="appStore.quizAutoAdvance ? 'bg-paper-light dark:bg-paper-surface shadow-xs text-amber-600 dark:text-amber-400' : 'text-ink-600 dark:text-ink-400'"
            >
              خودکار
            </button>
          </div>
        </div>

        <!-- اعلان روزانه -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs pt-3 border-t border-ink-200/60 dark:border-paper-border">
          <div>
            <span class="font-bold text-ink-800 dark:text-ink-200 flex items-center gap-1.5">
              <Bell class="w-3.5 h-3.5 text-brand-600" />
              <span>یادآور روزانه مرور ابیات:</span>
            </span>
            <span class="text-[11px] text-ink-500 block mt-0.5">
              ارسال اعلان برای ابیاتی که سررسید مرور آنها فرا رسیده است
            </span>
          </div>
          <button
            type="button"
            @click="toggleNotification"
            class="self-start sm:self-auto px-4 py-1.5 rounded-xl border border-brand-500/40 text-brand-600 dark:text-brand-400 font-bold hover:bg-brand-50 dark:hover:bg-brand-950/20 transition-colors shrink-0"
          >
            {{ notificationService.hasPermission() ? 'مجوز داده شده ✓' : 'فعال‌سازی اعلان' }}
          </button>
        </div>
      </div>

      <!-- امکانات صفحه مطالعه شعر -->
      <div class="p-5 sm:p-6 rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border shadow-soft space-y-4">
        <div class="flex items-center gap-2 pb-3 border-b border-ink-200/60 dark:border-paper-border">
          <SlidersHorizontal class="w-5 h-5 text-brand-600" />
          <h3 class="font-bold text-base text-ink-900 dark:text-ink-50">
            امکانات و ابزارهای صفحه شعر
          </h3>
        </div>

        <!-- کلیک روی کلمه -->
        <div class="flex items-center justify-between gap-3 text-xs">
          <div class="min-w-0">
            <span class="font-bold text-ink-800 dark:text-ink-200 block">
              پنجره معنی و جست‌وجو با کلیک روی کلمات
            </span>
            <span class="text-[11px] text-ink-500 block mt-0.5 leading-relaxed">
              با کلیک روی هر واژه در شعر، معنی لغت‌نامه، جست‌وجو در گوگل و واژه‌یاب باز می‌شود.
            </span>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="appStore.wordClickEnabled"
            @click="appStore.wordClickEnabled = !appStore.wordClickEnabled"
            class="px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 border"
            :class="appStore.wordClickEnabled
              ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
              : 'bg-paper-warm dark:bg-paper-dark border-ink-200 dark:border-paper-border text-ink-600 dark:text-ink-300'"
          >
            {{ appStore.wordClickEnabled ? 'فعال ✓' : 'غیرفعال' }}
          </button>
        </div>

        <!-- نمایش ابجد -->
        <div class="flex items-center justify-between gap-3 pt-3 border-t border-ink-200/60 dark:border-paper-border text-xs">
          <div class="min-w-0">
            <span class="font-bold text-ink-800 dark:text-ink-200 flex items-center gap-1.5">
              <Calculator class="w-3.5 h-3.5 text-amber-600" />
              <span>نمایش محاسبه ابجد شعر و ابیات</span>
            </span>
            <span class="text-[11px] text-ink-500 block mt-0.5 leading-relaxed">
              نمایش خودکار حساب ابجد کبیر و صغیر برای کل شعر و هر بیت در صفحه مطالعه
            </span>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="appStore.showAbjad"
            @click="appStore.showAbjad = !appStore.showAbjad"
            class="px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 border"
            :class="appStore.showAbjad
              ? 'bg-amber-600 border-amber-600 text-white shadow-2xs'
              : 'bg-paper-warm dark:bg-paper-dark border-ink-200 dark:border-paper-border text-ink-600 dark:text-ink-300'"
          >
            {{ appStore.showAbjad ? 'فعال ✓' : 'غیرفعال' }}
          </button>
        </div>

        <!-- نمایش بخش پخش صوت و دکلمه -->
        <div class="flex items-center justify-between gap-3 pt-3 border-t border-ink-200/60 dark:border-paper-border text-xs">
          <div class="min-w-0">
            <span class="font-bold text-ink-800 dark:text-ink-200 flex items-center gap-1.5">
              <Headphones class="w-3.5 h-3.5 text-brand-600" />
              <span>نمایش نوار پخش صوت و دکلمه در بالای شعر</span>
            </span>
            <span class="text-[11px] text-ink-500 block mt-0.5 leading-relaxed">
              امکان شنیدن خوانش‌های صوتی و همگام‌سازی کلمه به کلمه متن با صدا
            </span>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="appStore.showAudioPlayer"
            @click="appStore.showAudioPlayer = !appStore.showAudioPlayer"
            class="px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 border"
            :class="appStore.showAudioPlayer
              ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
              : 'bg-paper-warm dark:bg-paper-dark border-ink-200 dark:border-paper-border text-ink-600 dark:text-ink-300'"
          >
            {{ appStore.showAudioPlayer ? 'فعال ✓' : 'غیرفعال' }}
          </button>
        </div>

        <!-- نمایش نوار دسترسی و اقدام‌های سریع بیت -->
        <div class="flex items-center justify-between gap-3 pt-3 border-t border-ink-200/60 dark:border-paper-border text-xs">
          <div class="min-w-0">
            <span class="font-bold text-ink-800 dark:text-ink-200 flex items-center gap-1.5">
              <Zap class="w-3.5 h-3.5 text-brand-600" />
              <span>نوار اقدام‌های سریع هر بیت</span>
            </span>
            <span class="text-[11px] text-ink-500 block mt-0.5 leading-relaxed">
              ابزار شناور پخش، نشانک، جعبه حفظ و اشتراک‌گذاری در کنار ابیات (در موبایل با نگه‌داشتن انگشت روی بیت ظاهر می‌شود)
            </span>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="appStore.showCoupletQuickActions"
            @click="appStore.showCoupletQuickActions = !appStore.showCoupletQuickActions"
            class="px-3.5 py-1.5 rounded-xl font-bold transition-all shrink-0 border"
            :class="appStore.showCoupletQuickActions
              ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
              : 'bg-paper-warm dark:bg-paper-dark border-ink-200 dark:border-paper-border text-ink-600 dark:text-ink-300'"
          >
            {{ appStore.showCoupletQuickActions ? 'فعال ✓' : 'غیرفعال' }}
          </button>
        </div>

        <!-- وضعیت باز یا بسته بودن بخش‌های صفحه شعر و منوی تحلیل -->
        <div class="pt-4 border-t border-ink-200/60 dark:border-paper-border space-y-3 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="font-bold text-ink-800 dark:text-ink-200 flex items-center gap-1.5">
                <LayoutList class="w-3.5 h-3.5 text-brand-600" />
                <span>مدیریت باز و بسته بودن بخش‌های صفحه شعر</span>
              </span>
              <span class="text-[11px] text-ink-500 block mt-0.5 leading-relaxed">
                تعیین کنید کدام بخش‌ها در صفحه شعر و منوی تحلیل به‌صورت پیش‌فرض باز یا جمع‌شده (بسته) باشند تا صفحه خلوت‌تر بماند.
              </span>
            </div>

            <div class="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                @click="appStore.setAllSectionsCollapsed(false)"
                class="px-2.5 py-1 rounded-xl border border-ink-200 dark:border-paper-border bg-paper-warm/70 dark:bg-paper-dark hover:border-brand-500 text-[11px] font-bold text-ink-700 dark:text-ink-200 transition-colors"
              >
                باز کردن همه
              </button>
              <button
                type="button"
                @click="appStore.setAllSectionsCollapsed(true)"
                class="px-2.5 py-1 rounded-xl border border-ink-200 dark:border-paper-border bg-paper-warm/70 dark:bg-paper-dark hover:border-brand-500 text-[11px] font-bold text-ink-700 dark:text-ink-200 transition-colors"
              >
                بستن همه
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div class="p-3 rounded-2xl bg-paper-warm/50 dark:bg-paper-dark/60 border border-ink-200/60 dark:border-paper-border space-y-2">
              <div class="flex items-center justify-between gap-2 pb-1.5 border-b border-ink-200/50 dark:border-paper-border">
                <span class="font-bold text-[11px] text-ink-700 dark:text-ink-300">بخش‌های صفحه شعر (بالا و پایین)</span>
                <div class="flex items-center gap-1.5 text-[10px]">
                  <button
                    type="button"
                    @click="appStore.setAllSectionsCollapsed(false, 'poem')"
                    class="text-brand-600 dark:text-brand-400 hover:underline font-bold"
                  >
                    باز همه
                  </button>
                  <span class="text-ink-300">·</span>
                  <button
                    type="button"
                    @click="appStore.setAllSectionsCollapsed(true, 'poem')"
                    class="text-ink-500 hover:text-ink-800 dark:hover:text-ink-200 hover:underline font-bold"
                  >
                    بسته همه
                  </button>
                </div>
              </div>

              <div
                v-for="sec in poemCollapsibleSections"
                :key="sec.key"
                class="flex items-center justify-between gap-2 py-1"
              >
                <span class="text-ink-800 dark:text-ink-200 font-medium truncate">
                  {{ sec.label }}
                </span>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="!appStore.isSectionCollapsed(sec.key)"
                  @click="appStore.toggleSectionCollapsed(sec.key)"
                  class="px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all shrink-0 border"
                  :class="!appStore.isSectionCollapsed(sec.key)
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                    : 'bg-paper-light dark:bg-paper-surface border-ink-200 dark:border-paper-border text-ink-600 dark:text-ink-300'"
                >
                  {{ appStore.isSectionCollapsed(sec.key) ? 'بسته' : 'باز ✓' }}
                </button>
              </div>
            </div>

            <div class="p-3 rounded-2xl bg-paper-warm/50 dark:bg-paper-dark/60 border border-ink-200/60 dark:border-paper-border space-y-2">
              <div class="flex items-center justify-between gap-2 pb-1.5 border-b border-ink-200/50 dark:border-paper-border">
                <span class="font-bold text-[11px] text-ink-700 dark:text-ink-300">بخش‌های منوی تحلیل و جزئیات شعر</span>
                <div class="flex items-center gap-1.5 text-[10px]">
                  <button
                    type="button"
                    @click="appStore.setAllSectionsCollapsed(false, 'panel')"
                    class="text-brand-600 dark:text-brand-400 hover:underline font-bold"
                  >
                    باز همه
                  </button>
                  <span class="text-ink-300">·</span>
                  <button
                    type="button"
                    @click="appStore.setAllSectionsCollapsed(true, 'panel')"
                    class="text-ink-500 hover:text-ink-800 dark:hover:text-ink-200 hover:underline font-bold"
                  >
                    بسته همه
                  </button>
                </div>
              </div>

              <div
                v-for="sec in panelCollapsibleSections"
                :key="sec.key"
                class="flex items-center justify-between gap-2 py-1"
              >
                <span class="text-ink-800 dark:text-ink-200 font-medium truncate">
                  {{ sec.label }}
                </span>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="!appStore.isSectionCollapsed(sec.key)"
                  @click="appStore.toggleSectionCollapsed(sec.key)"
                  class="px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all shrink-0 border"
                  :class="!appStore.isSectionCollapsed(sec.key)
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                    : 'bg-paper-light dark:bg-paper-surface border-ink-200 dark:border-paper-border text-ink-600 dark:text-ink-300'"
                >
                  {{ appStore.isSectionCollapsed(sec.key) ? 'بسته' : 'باز ✓' }}
                </button>
              </div>
            </div>

            <div class="p-3 rounded-2xl bg-paper-warm/50 dark:bg-paper-dark/60 border border-ink-200/60 dark:border-paper-border space-y-2">
              <div class="flex items-center justify-between gap-2 pb-1.5 border-b border-ink-200/50 dark:border-paper-border">
                <span class="font-bold text-[11px] text-ink-700 dark:text-ink-300">سایدبارها در صفحات بزرگ</span>
                <div class="flex items-center gap-1.5 text-[10px]">
                  <button
                    type="button"
                    @click="appStore.setAllSectionsCollapsed(false, 'layout')"
                    class="text-brand-600 dark:text-brand-400 hover:underline font-bold"
                  >
                    باز همه
                  </button>
                  <span class="text-ink-300">·</span>
                  <button
                    type="button"
                    @click="appStore.setAllSectionsCollapsed(true, 'layout')"
                    class="text-ink-500 hover:text-ink-800 dark:hover:text-ink-200 hover:underline font-bold"
                  >
                    بسته همه
                  </button>
                </div>
              </div>

              <div
                v-for="sec in layoutCollapsibleSections"
                :key="sec.key"
                class="flex items-center justify-between gap-2 py-1"
              >
                <span class="text-ink-800 dark:text-ink-200 font-medium truncate">
                  {{ sec.label }}
                </span>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="!appStore.isSectionCollapsed(sec.key)"
                  @click="appStore.toggleSectionCollapsed(sec.key)"
                  class="px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all shrink-0 border"
                  :class="!appStore.isSectionCollapsed(sec.key)
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                    : 'bg-paper-light dark:bg-paper-surface border-ink-200 dark:border-paper-border text-ink-600 dark:text-ink-300'"
                >
                  {{ appStore.isSectionCollapsed(sec.key) ? 'بسته' : 'باز ✓' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- تب ۳: داده‌ها و پشتیبان -->
    <div v-show="activeTab === 'data'" class="space-y-5">
      <!-- دانلود گروهی شاعران -->
      <PoetBatchDownloadManager />

      <!-- بسته‌های آفلاین نصب‌شده -->
      <div class="p-5 sm:p-6 rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border shadow-soft space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-ink-200/60 dark:border-paper-border">
          <div class="flex items-center gap-2">
            <HardDrive class="w-5 h-5 text-brand-600" />
            <h3 class="font-bold text-base text-ink-900 dark:text-ink-50">
              بسته‌های داده محلی ({{ toPersianDigits(displayPackages.length) }})
            </h3>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              v-if="outdatedPackagesCount > 0"
              type="button"
              :disabled="isUpdatingAll"
              @click="updateAllOutdated"
              class="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-[11px] font-bold transition-colors inline-flex items-center gap-1.5"
            >
              <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isUpdatingAll }" />
              <span>به‌روزرسانی همه ({{ toPersianDigits(outdatedPackagesCount) }})</span>
            </button>

            <DownloadButton
              v-if="!dataStore.isBasePackageInstalled()"
              variant="link"
              package-id="base:meta"
              idle-label="دانلود بسته پایه (آرایه‌ها و اشخاص)"
              @start="downloadBasePackage"
            />
          </div>
        </div>

        <div v-if="displayPackages.length > 0" class="space-y-3">
          <div
            v-for="pkg in displayPackages"
            :key="pkg.id"
            class="p-4 rounded-2xl bg-paper-warm/70 dark:bg-paper-dark border border-ink-200/60 dark:border-paper-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-bold text-sm text-ink-900 dark:text-ink-100">{{ pkg.title }}</span>
                <span
                  v-if="isActive(pkg.id)"
                  class="text-[10px] px-2 py-0.5 rounded-full bg-brand-500/15 text-brand-700 dark:text-brand-300 font-bold inline-flex items-center gap-1"
                >
                  <InlineSpinner size="xs" />
                  در حال دانلود
                </span>
                <span
                  v-else-if="isIncomplete(pkg)"
                  class="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 font-bold"
                >
                  دانلود ناقص
                </span>
                <span
                  v-else-if="pkg.status === 'update_available'"
                  class="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold"
                >
                  به‌روزرسانی موجود است
                </span>
              </div>

              <div class="text-[11px] text-ink-400 mt-1 flex flex-wrap gap-x-3 gap-y-1">
                <span>حجم: {{ formatBytes(packageBytes(pkg)) }}</span>
                <span v-if="pkg.totalPoems">
                  تعداد اشعار: {{ toPersianDigits(packageCompleted(pkg)) }} از {{ toPersianDigits(pkg.totalPoems) }}
                </span>
                <span>SHA: {{ pkg.commitSha?.slice(0, 7) }}</span>
              </div>

              <div
                v-if="isActive(pkg.id) || isIncomplete(pkg)"
                class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-200 dark:bg-ink-800"
                role="progressbar"
                :aria-valuenow="packagePercent(pkg)"
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <div
                  class="h-full rounded-full transition-all duration-300"
                  :class="isActive(pkg.id) ? 'bg-brand-500' : 'bg-rose-400'"
                  :style="{ width: packagePercent(pkg) + '%' }"
                ></div>
              </div>
            </div>

            <div class="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
              <button
                v-if="isActive(pkg.id)"
                @click="dataStore.isDownloadPanelOpen = true"
                class="px-3 py-1.5 rounded-xl border border-brand-500/40 text-brand-600 dark:text-brand-400 text-[11px] font-bold hover:bg-brand-50 dark:hover:bg-brand-950/20 transition-colors"
              >
                مشاهده وضعیت
              </button>
              <button
                v-else-if="isIncomplete(pkg)"
                @click="dataStore.resumePackage(pkg)"
                class="px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-bold transition-colors"
              >
                ادامه دانلود
              </button>
              <button
                v-else-if="pkg.status === 'update_available'"
                type="button"
                :disabled="updatingPkgId === pkg.id || isUpdatingAll"
                @click="updateSinglePackage(pkg)"
                class="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-[11px] font-bold transition-colors inline-flex items-center gap-1"
                title="دریافت نسخه جدید این بسته"
              >
                <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': updatingPkgId === pkg.id }" />
                <span>به‌روزرسانی</span>
              </button>

              <button
                @click="removePackage(pkg.id)"
                :disabled="isActive(pkg.id)"
                class="p-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                title="حذف بسته و آزادسازی حافظه"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div v-else class="text-center py-6 text-xs text-ink-400 italic">
          هنوز هیچ بسته‌ای برای استفاده آفلاین دانلود نشده است.
        </div>
      </div>

      <!-- پشتیبان‌گیری و بازیابی داده‌های کاربر (JSON) -->
      <div class="p-5 sm:p-6 rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border shadow-soft space-y-4">
        <div class="flex items-center gap-2 pb-3 border-b border-ink-200/60 dark:border-paper-border">
          <ShieldCheck class="w-5 h-5 text-brand-600" />
          <h3 class="font-bold text-base text-ink-900 dark:text-ink-50">
            پشتیبان‌گیری و بازیابی داده‌های کاربر
          </h3>
        </div>

        <p class="text-xs text-ink-500 leading-relaxed">
          همه نشانک‌ها، یادداشت‌های شخصی و پیشرفت کارت‌های حفظ شعر شما تنها در همین دستگاه نگهداری می‌شوند. می‌توانید یک نسخه پشتیبان JSON دریافت کرده و در دستگاهی دیگر بازیابی کنید:
        </p>

        <div class="flex flex-wrap items-center gap-3 pt-2">
          <button
            @click="exportBackup"
            class="py-2.5 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-xs flex items-center gap-2 transition-colors"
          >
            <Download class="w-4 h-4" />
            دریافت فایل پشتیبان (Export JSON)
          </button>

          <label
            class="py-2.5 px-5 rounded-xl border border-ink-200 dark:border-paper-border hover:bg-ink-100 dark:hover:bg-paper-dark text-ink-800 dark:text-ink-200 font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Upload class="w-4 h-4" />
            بازیابی فایل پشتیبان (Import JSON)
            <input type="file" accept=".json" @change="handleFileImport" class="hidden" />
          </label>
        </div>

        <div
          v-if="importResult"
          class="p-4 rounded-2xl text-xs leading-relaxed border"
          :class="importResult.success ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200' : 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-200'"
        >
          <div class="font-bold mb-1">
            {{ importResult.success ? 'بازیابی با موفقیت انجام شد:' : 'خطا در بازیابی:' }}
          </div>
          <div v-if="importResult.success">
            تعداد {{ toPersianDigits(importResult.importedBookmarks) }} نشانک و {{ toPersianDigits(importResult.importedCards) }} کارت حفظ بازیابی شد.
            <div v-if="importResult.missingPoemsCount > 0" class="mt-1 text-amber-600 dark:text-amber-400">
              توجه: تعداد {{ toPersianDigits(importResult.missingPoemsCount) }} شعر مربوط به نشانک‌ها هنوز روی این دستگاه دانلود نشده است.
            </div>
          </div>
          <div v-else>{{ importResult.errorMessage }}</div>
        </div>
      </div>

      <!-- نسخه داده‌ها و وضعیت سازگاری و حافظه پایدار -->
      <div class="p-5 sm:p-6 rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border shadow-soft space-y-4">
        <div class="flex items-center gap-2 pb-3 border-b border-ink-200/60 dark:border-paper-border">
          <Database class="w-5 h-5 text-brand-600" />
          <h3 class="font-bold text-base text-ink-900 dark:text-ink-50">
            اطلاعات نسخه، سازگاری و حافظه مرورگر
          </h3>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div class="p-3.5 rounded-2xl bg-paper-warm/70 dark:bg-paper-dark border border-ink-200/60 dark:border-paper-border">
            <span class="text-ink-400 block mb-1">نسخه Commit پین‌شده برنامه:</span>
            <code class="font-mono text-brand-700 dark:text-brand-300 font-bold break-all">
              {{ dataStore.versionStatus?.appCommitSha || DATA_COMMIT_SHA }}
            </code>
          </div>

          <div class="p-3.5 rounded-2xl bg-paper-warm/70 dark:bg-paper-dark border border-ink-200/60 dark:border-paper-border">
            <span class="text-ink-400 block mb-1">نسخه Schema مورد انتظار:</span>
            <span class="font-bold text-ink-800 dark:text-ink-200">
              نسخه {{ toPersianDigits(dataStore.versionStatus?.appSchemaVersion || 4) }} (ایندکس ابیات از ۰)
            </span>
          </div>
        </div>

        <div
          v-if="dataStore.versionStatus?.errorMessage"
          class="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs leading-relaxed"
        >
          {{ dataStore.versionStatus.errorMessage }}
        </div>

        <div
          v-else-if="dataStore.versionStatus?.hasUpdates"
          class="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs flex flex-wrap items-center justify-between gap-2"
        >
          <span>برای {{ toPersianDigits(dataStore.versionStatus.outdatedPackagesCount) }} بسته نصب‌شده، نسخه جدیدتری موجود است.</span>
          <button
            v-if="outdatedPackagesCount > 0"
            type="button"
            :disabled="isUpdatingAll"
            @click="updateAllOutdated"
            class="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-[11px] font-bold transition-colors inline-flex items-center gap-1"
          >
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isUpdatingAll }" />
            <span>به‌روزرسانی همه</span>
          </button>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs">
          <div>
            <span class="font-bold text-ink-800 dark:text-ink-200 block">مجوز ذخیره‌سازی پایدار (Persistent Storage):</span>
            <span class="text-[11px] text-ink-500">جلوگیری از پاک‌شدن خودکار داده‌های آفلاین توسط مرورگر در کمبود حافظه</span>
          </div>
          <button
            @click="requestPersistence"
            class="shrink-0 self-start sm:self-center px-3.5 py-1.5 rounded-xl border border-brand-500/40 text-brand-600 dark:text-brand-400 font-bold hover:bg-brand-50 dark:hover:bg-brand-950/20 transition-colors whitespace-nowrap"
          >
            {{ isPersisted ? 'فعال است ✓' : 'درخواست مجوز' }}
          </button>
        </div>
      </div>
    </div>

    <!-- تب پاک‌سازی داده‌ها -->
    <div v-show="activeTab === 'cleanup'" class="space-y-5">
      <div class="p-5 sm:p-6 rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border shadow-soft space-y-4">
        <div class="flex items-center gap-2 pb-3 border-b border-ink-200/60 dark:border-paper-border">
          <Eraser class="w-5 h-5 text-rose-600" />
          <h3 class="font-bold text-base text-ink-900 dark:text-ink-50">
            پاک‌سازی داده‌های کاربر
          </h3>
        </div>

        <p class="text-xs text-ink-500 leading-relaxed">
          بخش‌هایی را که می‌خواهید پاک کنید انتخاب کنید، یا یک‌جا همه داده‌های شخصی خود را حذف کنید. این عملیات قابل بازگشت نیست؛ در صورت نیاز پیش از پاک کردن از داده‌ها پشتیبان بگیرید.
        </p>

        <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span class="text-ink-500">
            {{ toPersianDigits(selectedCleanupSections.length) }} بخش انتخاب شده
          </span>
          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="selectAllCleanupSections"
              class="text-brand-600 dark:text-brand-400 hover:underline font-bold"
            >
              انتخاب همه
            </button>
            <span class="text-ink-300">·</span>
            <button
              type="button"
              @click="selectedCleanupSections = []"
              class="text-ink-500 hover:text-ink-800 dark:hover:text-ink-200 hover:underline font-bold"
            >
              لغو انتخاب
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            v-for="section in cleanupSections"
            :key="section.id"
            type="button"
            :aria-pressed="isCleanupSelected(section.id)"
            @click="toggleCleanupSection(section.id)"
            class="p-3.5 rounded-2xl border text-right transition-all flex items-start gap-3"
            :class="isCleanupSelected(section.id)
              ? 'border-rose-500/60 bg-rose-500/5 ring-1 ring-rose-500/20'
              : 'border-ink-200/80 dark:border-paper-border bg-paper-warm/50 dark:bg-paper-dark/60 hover:border-brand-500/40'"
          >
            <span
              class="w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors"
              :class="isCleanupSelected(section.id)
                ? 'bg-rose-600 border-rose-600 text-white'
                : 'border-ink-300 dark:border-paper-border text-transparent'"
            >
              <Check class="w-3.5 h-3.5" />
            </span>
            <span class="min-w-0 flex-1">
              <span class="flex items-center justify-between gap-2">
                <span class="font-bold text-xs text-ink-900 dark:text-ink-50">{{ section.label }}</span>
                <span class="text-[10px] px-1.5 py-0.5 rounded-md bg-ink-200/60 dark:bg-paper-dark text-ink-500 font-bold shrink-0">
                  {{ formatSectionCount(section) }}
                </span>
              </span>
              <span class="text-[10px] text-ink-500 mt-0.5 leading-relaxed block">{{ section.description }}</span>
            </span>
          </button>
        </div>

        <div
          v-if="totalUserDataCount === 0"
          class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-800 dark:text-emerald-200 leading-relaxed"
        >
          در حال حاضر هیچ داده‌ای از شما برای پاک کردن وجود ندارد.
        </div>

        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-3 border-t border-ink-200/60 dark:border-paper-border">
          <button
            type="button"
            @click="clearSelectedSections"
            :disabled="isClearing || selectedCleanupSections.length === 0"
            class="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs shadow-xs inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Trash2 class="w-4 h-4" />
            <span>پاک کردن موارد انتخاب‌شده ({{ toPersianDigits(selectedCleanupSections.length) }})</span>
          </button>

          <button
            type="button"
            @click="clearAllUserData"
            :disabled="isClearing || totalUserDataCount === 0"
            class="py-2.5 px-4 rounded-xl border border-rose-500/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Eraser class="w-4 h-4" />
            <span>پاک کردن همه داده‌های کاربر</span>
          </button>
        </div>

        <p class="text-[10px] text-ink-400 leading-relaxed pt-1">
          بسته‌های آفلاین دانلودشده (اشعار و شاعران) و تنظیمات ظاهری برنامه با این بخش حذف نمی‌شوند؛ برای مدیریت بسته‌ها به تب «داده‌ها و پشتیبان» بروید.
        </p>
      </div>
    </div>

    <!-- تب ۴: درباره غزل -->
    <div v-show="activeTab === 'about'" class="space-y-5">
      <div class="p-5 sm:p-6 rounded-3xl bg-paper-light dark:bg-paper-surface border border-ink-200/80 dark:border-paper-border shadow-soft space-y-4">
        <div class="flex items-center gap-2 pb-3 border-b border-ink-200/60 dark:border-paper-border">
          <Info class="w-5 h-5 text-brand-600" />
          <h3 class="font-bold text-base text-ink-900 dark:text-ink-50">
            درباره غزل و منابع داده‌ها
          </h3>
        </div>

        <div class="space-y-3 text-xs leading-relaxed text-ink-700 dark:text-ink-300">
          <p>
            نرم‌افزار «غزل» یک پروژه متن‌باز، محلی و غیرانتفاعی جهت پاسداشت و ترویج ادبیات فاخر، اوزان عروضی و فرهنگ شعر پارسی است.
          </p>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <a
              href="https://mhkarami97.ir"
              target="_blank"
              rel="noopener noreferrer"
              class="p-4 rounded-2xl bg-paper-warm/70 dark:bg-paper-dark/70 border border-ink-200/60 dark:border-paper-border hover:border-brand-500/50 hover:shadow-xs transition-all flex items-center justify-between group"
            >
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-600 flex items-center justify-center font-bold">
                  <Globe class="w-5 h-5" />
                </div>
                <div>
                  <span class="font-bold text-ink-900 dark:text-ink-100 group-hover:text-brand-600 transition-colors block">
                    وب‌سایت و مرجع:
                  </span>
                  <span class="text-xs text-brand-600 font-mono dir-ltr inline-block">
                    mhkarami97.ir
                  </span>
                </div>
              </div>
              <ExternalLink class="w-4 h-4 text-ink-400 group-hover:text-brand-600 transition-colors" />
            </a>

            <a
              href="https://ganjoor.net"
              target="_blank"
              rel="noopener noreferrer"
              class="p-4 rounded-2xl bg-paper-warm/70 dark:bg-paper-dark/70 border border-ink-200/60 dark:border-paper-border hover:border-brand-500/50 hover:shadow-xs transition-all flex items-center justify-between group"
            >
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                  <BookOpen class="w-5 h-5" />
                </div>
                <div>
                  <span class="font-bold text-ink-900 dark:text-ink-100 group-hover:text-brand-600 transition-colors block">
                    منبع داده‌های شعر:
                  </span>
                  <span class="text-xs text-amber-700 dark:text-amber-400 font-mono dir-ltr inline-block">
                    Ganjoor (ganjoor.net)
                  </span>
                </div>
              </div>
              <ExternalLink class="w-4 h-4 text-ink-400 group-hover:text-brand-600 transition-colors" />
            </a>
          </div>

          <p class="text-[11px] text-ink-400 pt-2 border-t border-ink-200/40 dark:border-paper-border text-center">
            کلیه متون و گنجینه اشعار برگرفته از پایگاه ارزشمند «گنجور» (Ganjoor) بوده و با سپاس بیکران از زحمات گردآورندگان آن، به صورت کاملاً آفلاین و محلی بازپردازش و ارائه شده است.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { DataPackage } from '../types/user';
import InlineSpinner from '../components/common/InlineSpinner.vue';
import DownloadButton from '../components/common/DownloadButton.vue';
import PoetBatchDownloadManager from '../components/common/PoetBatchDownloadManager.vue';
import { ref, computed, onMounted, watch } from 'vue';
import { useAppStore, COLLAPSIBLE_SECTIONS_META } from '../stores/appStore';
import { useDataStore } from '../stores/dataStore';
import { useDialogStore } from '../stores/dialogStore';
import { useMemorizeStore } from '../stores/memorizeStore';
import { useReadingStore } from '../stores/readingStore';
import { toLocalDateString } from '../utils/dateUtils';
import { db } from '../db/GhazalDB';
import { DATA_COMMIT_SHA } from '../config/dataConfig';
import { exportService, type ImportResult } from '../services/ExportService';
import { notificationService } from '../services/NotificationService';
import { userDataService, USER_DATA_SECTIONS, type UserDataSectionId, type UserDataSectionMeta } from '../services/UserDataService';
import { formatBytes } from '../utils/formatters';
import { toPersianDigits } from '../utils/persianNormalizer';
import { POEM_FONTS, preloadAllPoemFonts } from '../config/fontConfig';
import {
  Database,
  HardDrive,
  ShieldCheck,
  Bell,
  Trash2,
  Download,
  Upload,
  Info,
  Globe,
  ExternalLink,
  BookOpen,
  Type,
  Calculator,
  LayoutList,
  Headphones,
  Zap,
  Palette,
  SlidersHorizontal,
  Brain,
  RefreshCw,
  UserRound,
  Eraser,
  Check
} from 'lucide-vue-next';

type SettingsTabId = 'profile' | 'appearance' | 'reading' | 'data' | 'cleanup' | 'about';

var appStore = useAppStore();
var dataStore = useDataStore();
var dialogStore = useDialogStore();
var memorizeStore = useMemorizeStore();
var readingStore = useReadingStore();

var activeTab = ref<SettingsTabId>('appearance');

var tabs: { id: SettingsTabId; label: string; icon: any }[] = [
  { id: 'profile', label: 'پروفایل', icon: UserRound },
  { id: 'appearance', label: 'ظاهر و قلم', icon: Palette },
  { id: 'reading', label: 'صفحه شعر و آزمون', icon: SlidersHorizontal },
  { id: 'data', label: 'داده‌ها و پشتیبان', icon: HardDrive },
  { id: 'cleanup', label: 'پاک‌سازی داده', icon: Eraser },
  { id: 'about', label: 'درباره غزل', icon: Info }
];

var poemCollapsibleSections = COLLAPSIBLE_SECTIONS_META.filter(function (item) {
  return item.group === 'poem';
});

var panelCollapsibleSections = COLLAPSIBLE_SECTIONS_META.filter(function (item) {
  return item.group === 'panel';
});

var layoutCollapsibleSections = COLLAPSIBLE_SECTIONS_META.filter(function (item) {
  return item.group === 'layout';
});

var profileNameInput = ref<string>(appStore.userName);

var profileInitial = computed(function () {
  var name = appStore.userName.trim();
  return name ? Array.from(name)[0] : '';
});

var cleanupSections: UserDataSectionMeta[] = USER_DATA_SECTIONS;
var cleanupCounts = ref<Record<UserDataSectionId, number>>({
  profile: 0,
  faals: 0,
  readHistory: 0,
  bookmarks: 0,
  collections: 0,
  memorize: 0,
  dailyChallenges: 0,
  cache: 0
});
var selectedCleanupSections = ref<UserDataSectionId[]>([]);
var isClearing = ref<boolean>(false);

var totalUserDataCount = computed(function () {
  return USER_DATA_SECTIONS.reduce(function (sum, section) {
    return sum + (cleanupCounts.value[section.id] || 0);
  }, 0);
});

var displayPackages = computed(function () {
  return dataStore.installedPackages.filter(function (pkg) {
    if (pkg.type === 'base') return true;
    if (isActive(pkg.id)) return true;
    if (isIncomplete(pkg) && (pkg.downloadedPoems || 0) === 0 && (pkg.sizeBytes || 0) === 0) {
      return false;
    }
    return true;
  });
});

var isPersisted = ref<boolean>(false);
var importResult = ref<ImportResult | null>(null);
var updatingPkgId = ref<string | null>(null);
var isUpdatingAll = ref<boolean>(false);

var outdatedPackagesCount = computed(function () {
  return displayPackages.value.filter(function (pkg) {
    return pkg.status === 'update_available';
  }).length;
});

onMounted(async function () {
  preloadAllPoemFonts();
  await dataStore.init();
  await loadCleanupCounts();
  if (navigator.storage && navigator.storage.persisted) {
    isPersisted.value = await navigator.storage.persisted();
  }
});

watch(activeTab, function (tab) {
  if (tab === 'cleanup') {
    void loadCleanupCounts();
  }
});

async function loadCleanupCounts() {
  cleanupCounts.value = await userDataService.countAllSections();
  selectedCleanupSections.value = selectedCleanupSections.value.filter(function (id) {
    return (cleanupCounts.value[id] || 0) > 0;
  });
}

function isCleanupSelected(sectionId: UserDataSectionId): boolean {
  return selectedCleanupSections.value.indexOf(sectionId) !== -1;
}

function toggleCleanupSection(sectionId: UserDataSectionId) {
  if (isCleanupSelected(sectionId)) {
    selectedCleanupSections.value = selectedCleanupSections.value.filter(function (id) {
      return id !== sectionId;
    });
  } else {
    selectedCleanupSections.value = selectedCleanupSections.value.concat(sectionId);
  }
}

function selectAllCleanupSections() {
  selectedCleanupSections.value = USER_DATA_SECTIONS
    .filter(function (section) { return (cleanupCounts.value[section.id] || 0) > 0; })
    .map(function (section) { return section.id; });
}

function formatSectionCount(section: UserDataSectionMeta): string {
  return `${toPersianDigits(cleanupCounts.value[section.id] || 0)} ${section.unit}`;
}

async function refreshUserDataStores(syncProfile: boolean) {
  if (syncProfile) {
    appStore.setUserName(localStorage.getItem('ghazal-user-name') || '');
    profileNameInput.value = appStore.userName;
  }

  await Promise.all([
    memorizeStore.init(),
    readingStore.loadBookmarks()
  ]);
}

async function clearSelectedSections() {
  if (isClearing.value || selectedCleanupSections.value.length === 0) return;

  var selectedLabels = USER_DATA_SECTIONS
    .filter(function (section) { return isCleanupSelected(section.id); })
    .map(function (section) { return `«${section.label}»`; })
    .join('، ');

  var confirmed = await dialogStore.confirm({
    title: 'پاک کردن داده‌های انتخاب‌شده',
    message: `آیا از پاک کردن ${selectedLabels} مطمئن هستید؟ این کار قابل بازگشت نیست.`,
    confirmText: 'پاک کردن',
    cancelText: 'انصراف',
    variant: 'danger'
  });
  if (!confirmed) return;

  isClearing.value = true;
  try {
    var shouldSyncProfile = isCleanupSelected('profile');
    var deleted = await userDataService.clearSections(selectedCleanupSections.value.slice());
    selectedCleanupSections.value = [];
    await loadCleanupCounts();
    await refreshUserDataStores(shouldSyncProfile);
    dialogStore.notify(
      deleted > 0 ? `${toPersianDigits(deleted)} مورد از داده‌های انتخاب‌شده پاک شد.` : 'داده‌ای برای پاک کردن وجود نداشت.',
      'success'
    );
  } catch (err: any) {
    dialogStore.notify(`خطا در پاک کردن داده‌ها: ${err?.message || 'خطای نامشخص'}`, 'error');
  } finally {
    isClearing.value = false;
  }
}

async function clearAllUserData() {
  if (isClearing.value) return;

  var confirmed = await dialogStore.confirm({
    title: 'پاک کردن همه داده‌های کاربر',
    message: 'آیا از پاک کردن کل داده‌های شخصی خود (نام پروفایل، فال‌ها، تاریخچه مطالعه، نشانک‌ها، مجموعه‌ها، حفظ و آزمون‌ها، چالش روزانه و حافظه محاسبات) مطمئن هستید؟ این کار قابل بازگشت نیست.',
    confirmText: 'پاک کردن همه',
    cancelText: 'انصراف',
    variant: 'danger'
  });
  if (!confirmed) return;

  isClearing.value = true;
  try {
    var deleted = await userDataService.clearAllUserData();
    selectedCleanupSections.value = [];
    await loadCleanupCounts();
    await refreshUserDataStores(true);
    dialogStore.notify(
      deleted > 0 ? `کل داده‌های کاربر (${toPersianDigits(deleted)} مورد) پاک شد.` : 'داده‌ای برای پاک کردن وجود نداشت.',
      'success'
    );
  } catch (err: any) {
    dialogStore.notify(`خطا در پاک کردن داده‌ها: ${err?.message || 'خطای نامشخص'}`, 'error');
  } finally {
    isClearing.value = false;
  }
}

function saveProfile() {
  var name = profileNameInput.value.trim();
  appStore.setUserName(name);
  profileNameInput.value = name;
  dialogStore.notify(name ? 'نام نمایشی شما ذخیره شد.' : 'نام نمایشی پاک شد.', 'success');
}

function clearProfileName() {
  profileNameInput.value = '';
  appStore.setUserName('');
  dialogStore.notify('نام نمایشی پاک شد.', 'info');
}

async function requestPersistence() {
  isPersisted.value = await db.requestPersistence();
  if (isPersisted.value) {
    dialogStore.notify('ذخیره‌سازی پایدار با موفقیت فعال شد.', 'success');
  } else {
    dialogStore.notify('مرورگر مجوز ذخیره‌سازی پایدار را صادر نکرد.', 'warning');
  }
}

function isActive(pkgId: string): boolean {
  return dataStore.isDownloadActive(pkgId);
}

function isIncomplete(pkg: DataPackage): boolean {
  var brokenStates = ['interrupted', 'downloading', 'paused', 'error'];
  return !isActive(pkg.id) && brokenStates.indexOf(pkg.status) !== -1;
}

function packageBytes(pkg: DataPackage): number {
  var live = dataStore.getProgress(pkg.id);
  return (live && live.bytes) || pkg.sizeBytes || 0;
}

function packageCompleted(pkg: DataPackage): number {
  var live = dataStore.getProgress(pkg.id);
  return live ? live.completed : pkg.downloadedPoems || 0;
}

function packagePercent(pkg: DataPackage): number {
  var live = dataStore.getProgress(pkg.id);
  if (live) return live.percent;
  if (!pkg.totalPoems) return 0;
  return Math.min(100, Math.round(((pkg.downloadedPoems || 0) / pkg.totalPoems) * 100));
}

async function removePackage(pkgId: string) {
  var confirmed = await dialogStore.confirm({
    title: 'حذف بسته داده',
    message: 'آیا از حذف این بسته و آزادسازی حافظه دستگاه مطمئن هستید؟',
    confirmText: 'حذف بسته',
    cancelText: 'انصراف',
    variant: 'danger'
  });
  if (confirmed) {
    await dataStore.removePackage(pkgId);
    dialogStore.notify('بسته داده با موفقیت حذف شد.', 'info');
  }
}

async function downloadBasePackage() {
  await dataStore.downloadBasePackage();
}

async function updateSinglePackage(pkg: DataPackage) {
  if (updatingPkgId.value || isUpdatingAll.value) return;
  updatingPkgId.value = pkg.id;
  try {
    await dataStore.updatePackage(pkg);
    dialogStore.notify(`بسته «${pkg.title}» با موفقیت به‌روزرسانی شد.`, 'success');
  } catch (err: any) {
    dialogStore.notify(`خطا در به‌روزرسانی بسته: ${err?.message || 'خطای نامشخص'}`, 'error');
  } finally {
    updatingPkgId.value = null;
  }
}

async function updateAllOutdated() {
  if (isUpdatingAll.value) return;
  isUpdatingAll.value = true;
  try {
    await dataStore.updateAllOutdatedPackages();
    dialogStore.notify('همه بسته‌های دارای نسخه جدید به‌روزرسانی شدند.', 'success');
  } catch (err: any) {
    dialogStore.notify(`خطا در به‌روزرسانی بسته‌ها: ${err?.message || 'خطای نامشخص'}`, 'error');
  } finally {
    isUpdatingAll.value = false;
  }
}

async function exportBackup() {
  var json = await exportService.exportUserData();
  var blob = new Blob([json], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = `ghazal-backup-${toLocalDateString()}.json`;
  a.click();
  setTimeout(function () { URL.revokeObjectURL(url); }, 0);
}

async function handleFileImport(e: Event) {
  var target = e.target as HTMLInputElement;
  var file = target.files?.[0];
  if (!file) return;

  var reader = new FileReader();
  reader.onload = async function (evt) {
    var content = evt.target?.result as string;
    importResult.value = await exportService.importUserData(content);
    await memorizeStore.init();
  };
  reader.onerror = function () {
    importResult.value = {
      success: false,
      importedBookmarks: 0,
      importedCards: 0,
      importedDecks: 0,
      missingPoemsCount: 0,
      missingPoemIds: [],
      errorMessage: 'خواندن فایل ناموفق بود.'
    };
  };
  reader.readAsText(file);
  target.value = '';
}

async function toggleNotification() {
  var granted = await notificationService.requestPermission();
  if (granted) {
    dialogStore.notify('مجوز اعلان مرور با موفقیت داده شد.', 'success');
  } else {
    dialogStore.notify('مجوز ارسال اعلان از سوی مرورگر صادر نشد.', 'warning');
  }
}
</script>
