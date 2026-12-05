import { db } from '../db/GhazalDB';

export type UserDataSectionId =
  | 'profile'
  | 'faals'
  | 'readHistory'
  | 'bookmarks'
  | 'collections'
  | 'memorize'
  | 'dailyChallenges'
  | 'cache';

export interface UserDataSectionMeta {
  id: UserDataSectionId;
  label: string;
  description: string;
  unit: string;
}

/**
 * فهرست بخش‌های داده کاربر که امکان پاک‌سازی جداگانه یا یکجای آن‌ها وجود دارد.
 * بسته‌های آفلاین (اشعار و شاعران) جزو داده کاربر نیستند و از تب «داده‌ها و پشتیبان» مدیریت می‌شوند.
 */
export var USER_DATA_SECTIONS: UserDataSectionMeta[] = [
  {
    id: 'profile',
    label: 'نام نمایشی پروفایل',
    description: 'نامی که در تب پروفایل ذخیره کرده‌اید',
    unit: 'نام'
  },
  {
    id: 'faals',
    label: 'تاریخچه فال‌ها',
    description: 'فال‌های حافظی که تاکنون گرفته‌اید',
    unit: 'فال'
  },
  {
    id: 'readHistory',
    label: 'تاریخچه مطالعه اشعار',
    description: 'اشعاری که در صفحه مطالعه باز کرده‌اید',
    unit: 'بازدید'
  },
  {
    id: 'bookmarks',
    label: 'نشانک‌ها و یادداشت‌ها',
    description: 'ابیات نشانک‌شده و یادداشت‌های شخصی',
    unit: 'نشانک'
  },
  {
    id: 'collections',
    label: 'مجموعه‌های شخصی',
    description: 'دفترها و مجموعه‌های ساخته‌شده از ابیات',
    unit: 'مجموعه'
  },
  {
    id: 'memorize',
    label: 'حفظ و آزمون‌ها',
    description: 'فهرست‌های حفظ، کارت‌های مرور و پیشرفت آزمون‌ها',
    unit: 'بیت'
  },
  {
    id: 'dailyChallenges',
    label: 'چالش روزانه و امتیازها',
    description: 'پاسخ‌های ثبت‌شده و امتیاز چالش‌های روزانه',
    unit: 'چالش'
  },
  {
    id: 'cache',
    label: 'حافظه محاسبات',
    description: 'نتایج محاسبات ذخیره‌شده برای بارگذاری سریع‌تر (با پاک شدن، دوباره ساخته می‌شود)',
    unit: 'مورد'
  }
];

export var ALL_USER_DATA_SECTIONS: UserDataSectionId[] = USER_DATA_SECTIONS.map(function (section) {
  return section.id;
});

export class UserDataService {
  private hasStoredUserName(): boolean {
    try {
      return !!localStorage.getItem('ghazal-user-name');
    } catch (e) {
      return false;
    }
  }

  /**
   * شمارش تعداد رکوردهای یک بخش
   */
  async countSection(section: UserDataSectionId): Promise<number> {
    switch (section) {
      case 'profile':
        return this.hasStoredUserName() ? 1 : 0;
      case 'faals':
        return db.userHistory.where('type').equals('faal').count();
      case 'readHistory':
        return db.userHistory.where('type').equals('read').count();
      case 'bookmarks':
        return db.userBookmarks.count();
      case 'collections':
        return db.userCollections.count();
      case 'memorize':
        return db.memorizeCards.count();
      case 'dailyChallenges':
        return db.dailyChallenges.count();
      case 'cache':
        return db.cachedStats.count();
      default:
        return 0;
    }
  }

  /**
   * شمارش همه بخش‌ها به‌صورت یکجا
   */
  async countAllSections(): Promise<Record<UserDataSectionId, number>> {
    var counts: Record<UserDataSectionId, number> = {
      profile: 0,
      faals: 0,
      readHistory: 0,
      bookmarks: 0,
      collections: 0,
      memorize: 0,
      dailyChallenges: 0,
      cache: 0
    };

    for (var i = 0; i < USER_DATA_SECTIONS.length; i++) {
      var sectionId = USER_DATA_SECTIONS[i].id;
      counts[sectionId] = await this.countSection(sectionId);
    }

    return counts;
  }

  /**
   * پاک کردن داده یک بخش و بازگرداندن تعداد رکوردهای حذف‌شده
   */
  async clearSection(section: UserDataSectionId): Promise<number> {
    switch (section) {
      case 'profile': {
        if (!this.hasStoredUserName()) return 0;
        try {
          localStorage.removeItem('ghazal-user-name');
        } catch (e) {}
        return 1;
      }
      case 'faals':
        return db.userHistory.where('type').equals('faal').delete();
      case 'readHistory':
        return db.userHistory.where('type').equals('read').delete();
      case 'bookmarks': {
        var bookmarksCount = await db.userBookmarks.count();
        await db.userBookmarks.clear();
        return bookmarksCount;
      }
      case 'collections': {
        var collectionsCount = await db.userCollections.count();
        await db.userCollections.clear();
        return collectionsCount;
      }
      case 'memorize': {
        var deletedCards = await db.transaction('rw', db.memorizeCards, db.memorizeDecks, async function () {
          var cardsCount = await db.memorizeCards.count();
          await db.memorizeCards.clear();
          await db.memorizeDecks.clear();
          return cardsCount;
        });
        return deletedCards;
      }
      case 'dailyChallenges': {
        var challengesCount = await db.dailyChallenges.count();
        await db.dailyChallenges.clear();
        return challengesCount;
      }
      case 'cache': {
        var cacheCount = await db.cachedStats.count();
        await db.cachedStats.clear();
        return cacheCount;
      }
      default:
        return 0;
    }
  }

  /**
   * پاک کردن چند بخش انتخاب‌شده
   */
  async clearSections(sections: UserDataSectionId[]): Promise<number> {
    var total = 0;
    for (var i = 0; i < sections.length; i++) {
      total += await this.clearSection(sections[i]);
    }
    return total;
  }

  /**
   * پاک کردن کل داده‌های کاربر
   */
  async clearAllUserData(): Promise<number> {
    return this.clearSections(ALL_USER_DATA_SECTIONS);
  }
}

export var userDataService = new UserDataService();
