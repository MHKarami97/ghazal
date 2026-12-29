export const SITE_URL: string;

export interface SeoJsonLd {
  '@context': string;
  '@graph': Array<Record<string, unknown>>;
}

export interface SeoResult {
  title: string;
  description: string;
  canonical: string;
  heading: string;
  jsonLd: SeoJsonLd;
}

export interface PoetLike {
  Name?: string | null;
  Nickname?: string | null;
  Description?: string | null;
}

export interface CategoryLike {
  Title?: string | null;
  Description?: string | null;
  Poems?: Array<unknown> | null;
}

export interface PersonLike {
  Name?: string | null;
  Description?: string | null;
  FamilyTreeCaption?: string | null;
}

export function poetSeo(poet: PoetLike | null | undefined, slug: string): SeoResult;
export function categorySeo(
  category: CategoryLike | null | undefined,
  poet: PoetLike | null | undefined,
  slug: string,
  catPath: string
): SeoResult;
export function staticSeo(routePath: string, title: string, description: string): SeoResult;
export function personSeo(person: PersonLike | null | undefined, id: number | string): SeoResult;
