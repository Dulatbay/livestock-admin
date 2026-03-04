import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { NewsArticle, PaginatedResponse } from '@/types/news';
import { fetchNewsList } from '@/services/news';
import { fileUrl } from '@/services/api';

const MONTHS_RU = [
  'янв', 'фев', 'мар', 'апр', 'май', 'июн',
  'июл', 'авг', 'сен', 'окт', 'ноя', 'дек',
] as const;

function fmtDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_RU[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function DashboardPage() {
  const [data, setData] = useState<PaginatedResponse<NewsArticle> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNewsList({ size: 5, sort: 'createdAt,desc' })
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Дашборд</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <StatCard
          icon="newspaper"
          label="Всего новостей"
          value={data?.totalElements ?? '—'}
          color="bg-primary-800"
        />
        <StatCard
          icon="today"
          label="Последняя публикация"
          value={
            data?.content[0]
              ? fmtDate(data.content[0].createdAt)
              : '—'
          }
          color="bg-blue-600"
        />
        <StatCard
          icon="trending_up"
          label="Страниц"
          value={data?.totalPages ?? '—'}
          color="bg-amber-500"
        />
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">Последние новости</h2>
          <Link
            to="/news"
            className="text-sm font-medium text-primary-800 hover:underline"
          >
            Все новости &rarr;
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-xs text-gray-500 uppercase border-b border-gray-100">
                <th className="px-6 py-3 font-semibold">Изображение</th>
                <th className="px-6 py-3 font-semibold">Заголовок</th>
                <th className="px-6 py-3 font-semibold">Дата</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data?.content.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3">
                    {a.imageUrl ? (
                      <img
                        src={fileUrl(a.imageUrl)}
                        alt=""
                        className="w-14 h-10 object-cover rounded"
                      />
                    ) : (
                      <div className="w-14 h-10 bg-gray-100 rounded flex items-center justify-center">
                        <span className="material-symbols-outlined text-gray-300">
                          image
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-3 font-medium text-gray-800 max-w-xs truncate">
                    {a.title}
                  </td>
                  <td className="px-6 py-3 text-gray-500">
                    {fmtDate(a.createdAt)}
                  </td>
                </tr>
              ))}
              {data?.empty && (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-gray-400">
                    Нет новостей
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 flex items-center gap-4">
      <div
        className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}
      >
        <span className="material-symbols-outlined text-white text-2xl">
          {icon}
        </span>
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
}
