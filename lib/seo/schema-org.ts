import { site } from '@/lib/site';

type JsonLdRecord = Record<string, unknown>;

export interface BreadcrumbEntry {
  name: string;
  url: string;
}

export function generateWebSiteSchema(): JsonLdRecord {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    description: site.description,
    url: site.siteUrl,
    inLanguage: site.language,
  };
}

export function generateBreadcrumbSchema(items: BreadcrumbEntry[]): JsonLdRecord {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function generateLearningResourceSchema({
  title,
  description,
  url,
  phase,
  updated,
}: {
  title: string;
  description: string;
  url: string;
  phase: number;
  updated?: string;
}): JsonLdRecord {
  return {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: title,
    description,
    url,
    inLanguage: site.language,
    learningResourceType: 'Interactive lesson',
    educationalLevel: phase <= 6 ? 'Beginner' : phase <= 12 ? 'Intermediate' : 'Advanced',
    isAccessibleForFree: true,
    ...(updated ? { dateModified: updated } : {}),
    isPartOf: {
      '@type': 'Course',
      name: site.name,
      url: site.siteUrl,
    },
  };
}

export function combineSchemas(...schemas: JsonLdRecord[]): JsonLdRecord {
  return {
    '@context': 'https://schema.org',
    '@graph': schemas.map((schema) => {
      const rest = { ...schema };
      delete rest['@context'];
      return rest;
    }),
  };
}

