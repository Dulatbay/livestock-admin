import type { NewsArticle, PaginatedResponse } from '@/types/news';
import { apiFetch } from './api';

export type NewsListParams = {
  query?: string;
  page?: number;
  size?: number;
  sort?: string;
};

export async function fetchNewsList(
  params: NewsListParams = {},
): Promise<PaginatedResponse<NewsArticle>> {
  const sp = new URLSearchParams();
  if (params.query) sp.set('query', params.query);
  if (params.page !== undefined) sp.set('page', String(params.page));
  if (params.size !== undefined) sp.set('size', String(params.size));
  if (params.sort) sp.set('sort', params.sort);

  const qs = sp.toString();
  return apiFetch<PaginatedResponse<NewsArticle>>(
    `/news${qs ? `?${qs}` : ''}`,
    { auth: false },
  );
}

export async function fetchNewsById(id: number): Promise<NewsArticle> {
  return apiFetch<NewsArticle>(`/news/${id}`, { auth: false });
}

export async function createNews(
  data: { title: string; description: string },
  image?: File,
): Promise<NewsArticle> {
  const form = new FormData();
  form.append(
    'data',
    new Blob([JSON.stringify(data)], { type: 'application/json' }),
  );
  if (image) form.append('image', image);

  return apiFetch<NewsArticle>('/news', {
    method: 'POST',
    body: form,
  });
}

export async function updateNews(
  id: number,
  data: { title: string; description: string },
  image?: File,
): Promise<NewsArticle> {
  const form = new FormData();
  form.append(
    'data',
    new Blob([JSON.stringify(data)], { type: 'application/json' }),
  );
  if (image) form.append('image', image);

  return apiFetch<NewsArticle>(`/news/${id}`, {
    method: 'PUT',
    body: form,
  });
}

export async function deleteNews(id: number): Promise<void> {
  return apiFetch<void>(`/news/${id}`, { method: 'DELETE' });
}
