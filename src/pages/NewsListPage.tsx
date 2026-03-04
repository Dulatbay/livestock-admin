import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { NewsArticle, PaginatedResponse } from '@/types/news';
import { fetchNewsList, deleteNews } from '@/services/news';
import { fileUrl } from '@/services/api';

const PAGE_SIZE = 10;

const MONTHS_RU = [
  'янв', 'фев', 'мар', 'апр', 'май', 'июн',
  'июл', 'авг', 'сен', 'окт', 'ноя', 'дек',
] as const;

function fmtDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_RU[d.getMonth()]} ${d.getFullYear()}`;
}

export function NewsListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page') ?? '0');
  const query = searchParams.get('q') ?? '';

  const [data, setData] = useState<PaginatedResponse<NewsArticle> | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [search, setSearch] = useState(query);

  const load = useCallback(() => {
    setLoading(true);
    fetchNewsList({ page, size: PAGE_SIZE, sort: 'createdAt,desc', query: query || undefined })
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, query]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = useCallback(
    async (article: NewsArticle) => {
      if (!confirm(`Удалить «${article.title}»?`)) return;
      setDeleting(article.id);
      try {
        await deleteNews(article.id);
        load();
      } catch {
        alert('Не удалось удалить новость');
      } finally {
        setDeleting(null);
      }
    },
    [load],
  );

  const goToPage = useCallback(
    (p: number) => {
      const params = new URLSearchParams(searchParams);
      params.set('page', String(p));
      setSearchParams(params);
    },
    [searchParams, setSearchParams],
  );

  const handleSearch = useCallback(() => {
    const params = new URLSearchParams();
    if (search) params.set('q', search);
    params.set('page', '0');
    setSearchParams(params);
  }, [search, setSearchParams]);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Новости</h1>
        <Link
          to="/news/create"
          className="bg-primary-800 hover:bg-primary-900 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          Создать
        </Link>
      </div>

      <div className="mb-6 flex gap-3">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Поиск по заголовку..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-800 focus:border-primary-800 outline-none"
          />
        </div>
        <button
          onClick={handleSearch}
          className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm font-medium transition-colors"
        >
          Искать
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="text-xs text-gray-500 uppercase border-b border-gray-100 bg-gray-50/50">
                    <th className="px-6 py-3 font-semibold w-12">ID</th>
                    <th className="px-6 py-3 font-semibold w-20">Фото</th>
                    <th className="px-6 py-3 font-semibold">Заголовок</th>
                    <th className="px-6 py-3 font-semibold w-32">Дата</th>
                    <th className="px-6 py-3 font-semibold w-36 text-right">
                      Действия
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data?.content.map((a) => (
                    <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-gray-400 font-mono text-xs">
                        {a.id}
                      </td>
                      <td className="px-6 py-4">
                        {a.imageUrl ? (
                          <img
                            src={fileUrl(a.imageUrl)}
                            alt=""
                            className="w-14 h-10 object-cover rounded"
                          />
                        ) : (
                          <div className="w-14 h-10 bg-gray-100 rounded flex items-center justify-center">
                            <span className="material-symbols-outlined text-gray-300 text-lg">
                              image
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-800 line-clamp-1">
                          {a.title}
                        </p>
                        <p className="text-xs text-gray-400 line-clamp-1 mt-0.5">
                          {a.description.slice(0, 80)}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-xs">
                        {fmtDate(a.createdAt)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/news/${a.id}/edit`}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Редактировать"
                          >
                            <span className="material-symbols-outlined text-lg">
                              edit
                            </span>
                          </Link>
                          <button
                            onClick={() => handleDelete(a)}
                            disabled={deleting === a.id}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30"
                            title="Удалить"
                          >
                            <span className="material-symbols-outlined text-lg">
                              delete
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {data?.empty && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-16 text-center text-gray-400"
                      >
                        <span className="material-symbols-outlined text-5xl text-gray-200 mb-2 block">
                          inbox
                        </span>
                        Нет новостей
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {data && data.totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between text-sm">
                <span className="text-gray-500">
                  Показано {data.content.length} из {data.totalElements}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => goToPage(page - 1)}
                    disabled={data.first}
                    className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg">
                      chevron_left
                    </span>
                  </button>
                  {Array.from({ length: data.totalPages }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => goToPage(i)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                        i === page
                          ? 'bg-primary-800 text-white'
                          : 'hover:bg-gray-100 text-gray-600'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => goToPage(page + 1)}
                    disabled={data.last}
                    className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg">
                      chevron_right
                    </span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
