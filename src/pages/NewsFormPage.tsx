import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createNews, fetchNewsById, updateNews } from '@/services/news';
import { fileUrl } from '@/services/api';

export function NewsFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!id) return;
    fetchNewsById(Number(id))
      .then((article) => {
        setTitle(article.title);
        setDescription(article.description);
        if (article.imageUrl) {
          setImagePreview(fileUrl(article.imageUrl) ?? null);
        }
      })
      .catch(() => setError('Не удалось загрузить новость'))
      .finally(() => setFetching(false));
  }, [id]);

  const handleImageChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  }, []);

  const removeImage = useCallback(() => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      setError('');
      setLoading(true);

      try {
        if (isEdit && id) {
          await updateNews(
            Number(id),
            { title, description },
            imageFile ?? undefined,
          );
        } else {
          await createNews(
            { title, description },
            imageFile ?? undefined,
          );
        }
        navigate('/news');
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Не удалось сохранить',
        );
      } finally {
        setLoading(false);
      }
    },
    [isEdit, id, title, description, imageFile, navigate],
  );

  if (fetching) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <button
        onClick={() => navigate('/news')}
        className="text-sm text-gray-500 hover:text-gray-800 flex items-center gap-1 mb-6 transition-colors"
      >
        <span className="material-symbols-outlined text-lg">arrow_back</span>
        Назад к списку
      </button>

      <h1 className="text-2xl font-bold text-gray-900 mb-8">
        {isEdit ? 'Редактировать новость' : 'Создать новость'}
      </h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-6 flex items-start gap-2">
          <span className="material-symbols-outlined text-lg mt-0.5">
            error
          </span>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Заголовок <span className="text-red-400">*</span>
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={150}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-800 focus:border-primary-800 outline-none transition-shadow"
              placeholder="Заголовок новости"
            />
            <p className="text-xs text-gray-400 mt-1">
              {title.length}/150 символов
            </p>
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Содержание <span className="text-red-400">*</span>
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={10}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-800 focus:border-primary-800 outline-none resize-y transition-shadow"
              placeholder="Текст новости..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Обложка
            </label>
            {imagePreview ? (
              <div className="relative group">
                <img
                  src={imagePreview}
                  alt="Предпросмотр"
                  className="w-full max-h-64 object-cover rounded-xl border border-gray-200"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-3 right-3 bg-white/90 hover:bg-red-50 text-red-500 p-2 rounded-xl shadow transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">
                    close
                  </span>
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center cursor-pointer hover:border-primary-800 hover:bg-primary-50/30 transition-colors"
              >
                <span className="material-symbols-outlined text-4xl text-gray-300 mb-2 block">
                  cloud_upload
                </span>
                <p className="text-sm text-gray-500">
                  Нажмите для загрузки изображения
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  JPG, PNG, WebP. Макс. 10 МБ
                </p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/news')}
            className="px-6 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-xl text-sm hover:bg-gray-50 transition-colors"
          >
            Отмена
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-primary-800 hover:bg-primary-900 text-white font-semibold rounded-xl text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Сохранение...
              </>
            ) : isEdit ? (
              'Сохранить'
            ) : (
              'Опубликовать'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
