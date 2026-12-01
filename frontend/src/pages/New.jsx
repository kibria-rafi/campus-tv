import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Newspaper } from 'lucide-react';
import { API_BASE } from '../config/api';
import { translations } from '../data';
import { pickLang } from '../utils/lang';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  getCategoryLabel,
  formatDate,
} from '../utils/categories';

function NewsCardSkeleton() {
  return (
    <div className="group flex flex-col overflow-hidden rounded-xl shadow-sm bg-card border border-border animate-pulse">
      <div className="w-full aspect-16/10 bg-muted" />
      <div className="p-4 flex flex-col gap-2">
        <div className="h-3 bg-muted rounded w-1/4" />
        <div className="h-5 bg-muted rounded w-full" />
        <div className="h-4 bg-muted rounded w-3/4" />
        <div className="h-3 bg-muted rounded w-1/3 mt-2" />
      </div>
    </div>
  );
}

function EmptyState({ lang }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
      <Newspaper
        size={80}
        className="text-muted-foreground mb-4 opacity-50"
      />
      <h2 className="text-2xl font-bold text-foreground mb-2">
        {lang === 'bn' ? 'কোনো খবর পাওয়া যায়নি' : 'No News Found'}
      </h2>
      <p className="text-muted-foreground">
        {lang === 'bn'
          ? 'এই মুহূর্তে কোনো সংবাদ উপলব্ধ নেই।'
          : 'There are no news articles available at the moment.'}
      </p>
    </div>
  );
}

export default function New({ lang }) {
  const [newsList, setNewsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null); // null = all categories
  const t = translations[lang];

  const fetchNews = async (targetPage = 1, category = null, isLoadMore = false) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    try {
      if (isLoadMore) setLoadingMore(true);
      else setLoading(true);

      let url = `${API_BASE}/api/news?limit=12&page=${targetPage}&summary=1`;
      if (category) {
        url += `&category=${encodeURIComponent(category)}`;
      }

      const res = await fetch(url, { signal: controller.signal });
      const data = await res.json();
      
      if (data.length < 12) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }

      if (isLoadMore) {
        setNewsList((prev) => [...prev, ...data]);
      } else {
        setNewsList(data);
      }
      setPage(targetPage);
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Error fetching news:', err);
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchNews(1, selectedCategory, false);
  }, [selectedCategory]);

  const handleCategoryClick = (category) => {
    if (selectedCategory === category) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(category);
    }
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      fetchNews(page + 1, selectedCategory, true);
    }
  };

  const handleImageError = (e) => {
    e.target.src = '/logo.png';
  };

  return (
    <div className="space-y-6">
      <div className="border-l-4 border-brandRed pl-3.5 py-0.5">
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">
          {t.allNews}
        </h1>
        {!loading && (
          <p className="text-sm text-muted-foreground mt-1">
            {lang === 'bn'
              ? `${newsList.length.toLocaleString('bn-BD')}টি সংবাদ প্রদর্শিত হচ্ছে`
              : `Showing ${newsList.length} news articles`}
          </p>
        )}
      </div>

      {/* Category Filter Buttons */}
      <section>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <span className="text-sm font-bold text-muted-foreground mr-1 shrink-0">
            {t.categories}
          </span>
          <button
            onClick={() => {
              setSelectedCategory(null);
            }}
            className={`h-8 px-3.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all ${
              selectedCategory === null
                ? 'bg-brandRed text-white shadow-sm'
                : 'bg-card border border-border text-foreground hover:border-brandRed hover:text-brandRed'
            }`}
          >
            {t.allNews}
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => handleCategoryClick(category)}
              className={`h-8 px-3.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all ${
                selectedCategory === category
                  ? 'bg-brandRed text-white shadow-sm'
                  : 'bg-card border border-border text-foreground hover:border-brandRed hover:text-brandRed'
              }`}
            >
              {CATEGORY_LABELS[category][lang]}
            </button>
          ))}
        </div>
      </section>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(9)].map((_, index) => (
            <NewsCardSkeleton key={index} />
          ))}
        </div>
      ) : newsList.length === 0 ? (
        <EmptyState lang={lang} />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {newsList.map((news) => (
              <Link
                key={news._id}
                to={`/news/${news._id}`}
                className="group flex flex-col overflow-hidden rounded-xl shadow-sm bg-card border border-border hover:border-brandRed/40 hover:shadow-md transition-all duration-200"
              >
                <div className="overflow-hidden shrink-0 relative aspect-16/10 bg-muted">
                  <img
                    src={news.image || '/logo.png'}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:brightness-95 group-hover:scale-105 transition duration-300"
                    alt={pickLang(news.title, lang)}
                    onError={handleImageError}
                  />
                  {news.category && (
                    <span className="absolute top-3 left-3 bg-brandRed text-white px-2.5 py-0.5 text-xs font-bold rounded-md shadow-sm">
                      {getCategoryLabel(news.category, lang)}
                    </span>
                  )}
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-bold text-base leading-snug line-clamp-2 text-foreground group-hover:text-brandRed transition-colors duration-200 mb-1.5">
                    {pickLang(news.title, lang)}
                  </h3>

                  {pickLang(news.subtitle, lang) && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {pickLang(news.subtitle, lang)}
                    </p>
                  )}

                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-auto pt-2.5 border-t border-border">
                    <Calendar
                      size={13}
                      className="text-brandRed shrink-0"
                    />
                    <span>{formatDate(news.createdAt, lang)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center mt-8">
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="px-7 py-2.5 bg-brandRed text-white font-bold rounded-lg hover:bg-red-700 transition-all duration-200 shadow-sm hover:shadow-md text-sm disabled:opacity-50"
              >
                {loadingMore
                  ? lang === 'bn'
                    ? 'লোড হচ্ছে...'
                    : 'Loading...'
                  : t.seeMore}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
