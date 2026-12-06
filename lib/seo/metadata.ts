import type { Metadata } from 'next';
import { site } from '@/lib/site';

export function absoluteUrl(path: string): string {
  if (path.startsWith('http')) return path;
  return `${site.siteUrl}${path.startsWith('/') ? '' : '/'}${path}`;
}

export function generateTitle(title: string): string {
  return `${title} | ${site.name}`;
}

export function createPageMetadata({
  title,
  description,
  path,
  ogImage = '/opengraph-image',
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  noIndex?: boolean;
}): Metadata {
  const url = absoluteUrl(path);
  const imageUrl = absoluteUrl(ogImage);

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: site.name,
      locale: site.language,
      type: 'website',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
    robots: noIndex
      ? { index: false, follow: true }
      : { index: true, follow: true },
  };
}

