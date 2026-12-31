function getBaseUrl(): string {
  if (typeof window !== 'undefined') {
    // In browser: use relative /api/v1 so requests are same-origin
    return '/api/v1';
  }
  if (process.env.INTERNAL_API_URL) return process.env.INTERNAL_API_URL;
  if (process.env.NEXT_PUBLIC_SITE_URL) return `${process.env.NEXT_PUBLIC_SITE_URL}/api/v1`;
  if (process.env.PORT && !isNaN(Number(process.env.PORT))) {
    return `http://127.0.0.1:${process.env.PORT}/api/v1`;
  }
  return 'https://jalsasalana.ng/api/v1';
}

export async function fetchApi<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const base = getBaseUrl();
  const url = endpoint.startsWith('http') ? endpoint : `${base}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const res = await fetch(url, {
    cache: 'no-store',
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }

  return data;
}

// Articles API
export async function getArticles(params: Record<string, string | number> = {}) {
  const query = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') query.append(k, String(v));
  }
  return fetchApi(`/articles?${query.toString()}`);
}

export async function getArticleBySlug(slug: string) {
  return fetchApi(`/articles/${slug}`);
}

// Editions API
export async function getEditions() {
  return fetchApi('/editions');
}

export async function getCurrentEdition() {
  return fetchApi('/editions/current');
}

export async function getEditionByYear(year: string | number) {
  return fetchApi(`/editions/${year}`);
}

// Speeches API
export async function getSpeeches(params: Record<string, string | number> = {}) {
  const query = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') query.append(k, String(v));
  }
  return fetchApi(`/speeches?${query.toString()}`);
}

export async function getSpeechBySlug(slug: string) {
  return fetchApi(`/speeches/${slug}`);
}

// Galleries API (Legacy Manual Archives)
export async function getGalleries() {
  return fetchApi('/galleries');
}

export async function getGalleryBySlug(slug: string) {
  return fetchApi(`/galleries/${slug}`);
}

// Drive-Synced Event Gallery API (PRD v2.1)
function withTimeoutSignal(ms = 3500): AbortSignal | undefined {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return AbortSignal.timeout(ms);
  }
  return undefined;
}

export async function getGalleryEvents() {
  return fetchApi('/gallery/events', { signal: withTimeoutSignal(4000) });
}

export async function getGalleryEventStructure(eventSlug: string) {
  return fetchApi(`/gallery/${encodeURIComponent(eventSlug)}/structure`, {
    signal: withTimeoutSignal(4000),
  });
}

export async function getGallerySessionMedia(
  eventSlug: string,
  daySlug: string,
  categorySlug: string,
  page = 1,
  limit = 40
) {
  return fetchApi(
    `/gallery/${encodeURIComponent(eventSlug)}/${encodeURIComponent(daySlug)}/${encodeURIComponent(categorySlug)}/media?page=${page}&limit=${limit}`,
    { signal: withTimeoutSignal(5000) }
  );
}

export async function getGalleryPhotoByDriveId(driveFileId: string) {
  return fetchApi(`/gallery/media/${encodeURIComponent(driveFileId)}`, {
    signal: withTimeoutSignal(3500),
  });
}

// Categories API
export async function getCategories() {
  return fetchApi('/categories');
}

export async function getCategoryBySlug(slug: string) {
  return fetchApi(`/categories/${slug}`);
}

// Pages API (Static & Event Pages)
export async function getPages() {
  return fetchApi('/pages');
}

export async function getPageBySlug(slug: string) {
  return fetchApi(`/pages/${slug}`);
}

// Settings API
export async function getSiteSettings() {
  return fetchApi('/settings');
}

// Search API
export async function searchContent(q: string) {
  return fetchApi(`/search?q=${encodeURIComponent(q)}`);
}

export async function semanticSearch(q: string) {
  return fetchApi(`/ai/semantic-search?q=${encodeURIComponent(q)}`);
}

// Newsletter
export async function subscribeNewsletter(email: string, fullName?: string, websiteHp?: string) {
  return fetchApi('/newsletter/subscribe', {
    method: 'POST',
    body: JSON.stringify({ email, fullName, websiteHp }),
  });
}
