import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
import { getLiveTopics } from '@/lib/curriculum/selectors';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = site.siteUrl;
  const now = new Date();

  const topicEntries: MetadataRoute.Sitemap = getLiveTopics().map((t) => ({
    url: `${baseUrl}/learn/${t.phase}/${t.id}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/learn`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/playground`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/guide`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    ...topicEntries,
  ];
}
