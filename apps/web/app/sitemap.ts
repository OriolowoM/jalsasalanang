import { MetadataRoute } from 'next';

const BASE_URL = 'https://jalsasalana.ng';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static core routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/registration`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/dashboard`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/live-crowd`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/editions`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/editions/2026`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/editions/2025`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/editions/2024`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/speeches`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/galleries`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/editorial-policy`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.5,
    },
  ];

  // Dynamic published article slugs and active event gallery routes (if DB / API reachable)
  const dynamicEntries: MetadataRoute.Sitemap = [];
  const apiUrl = process.env.INTERNAL_API_URL || `${BASE_URL}/api/v1`;

  try {
    const res = await fetch(`${apiUrl}/articles?limit=100`, { next: { revalidate: 3600 } }).catch(() => null);
    if (res && res.ok) {
      const data = await res.json();
      if (data?.data && Array.isArray(data.data)) {
        for (const art of data.data) {
          dynamicEntries.push({
            url: `${BASE_URL}/articles/${art.slug}`,
            lastModified: art.updatedAt ? new Date(art.updatedAt) : new Date(),
            changeFrequency: 'monthly',
            priority: 0.8,
          });
        }
      }
    }
  } catch (_) {
    // Offline/static build fallback
  }

  try {
    const eventsRes = await fetch(`${apiUrl}/gallery/events`, { next: { revalidate: 3600 } }).catch(() => null);
    if (eventsRes && eventsRes.ok) {
      const eventsJson = await eventsRes.json();
      const events = Array.isArray(eventsJson?.data) ? eventsJson.data : [];
      for (const ev of events) {
        dynamicEntries.push({
          url: `${BASE_URL}/galleries/${ev.slug}`,
          lastModified: new Date(),
          changeFrequency: 'daily',
          priority: 0.85,
        });
        const structRes = await fetch(`${apiUrl}/gallery/${encodeURIComponent(ev.slug)}/structure`, {
          next: { revalidate: 3600 },
        }).catch(() => null);
        if (structRes && structRes.ok) {
          const structJson = await structRes.json();
          const days = Array.isArray(structJson?.data?.days) ? structJson.data.days : [];
          for (const day of days) {
            dynamicEntries.push({
              url: `${BASE_URL}/galleries/${ev.slug}/${day.slug}`,
              lastModified: new Date(),
              changeFrequency: 'daily',
              priority: 0.75,
            });
            for (const session of day.sessions || []) {
              if (session.photoCount > 0) {
                dynamicEntries.push({
                  url: `${BASE_URL}/galleries/${ev.slug}/${day.slug}/${session.slug}`,
                  lastModified: new Date(),
                  changeFrequency: 'weekly',
                  priority: 0.7,
                });
              }
            }
          }
        }
      }
    }
  } catch (_) {
    // Offline/static build fallback
  }

  return [...staticRoutes, ...dynamicEntries];
}
