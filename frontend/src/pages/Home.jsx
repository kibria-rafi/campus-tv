import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import Ticker from '../components/Ticker';
import LivePlayer from '../components/LivePlayer';
import VideoSidebar from '../components/VideoSidebar';
import { translations } from '../data';
import { API_BASE } from '../config/api';
import { pickLang } from '../utils/lang';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  getCategoryLabel,
  formatDate,
} from '../utils/categories';

function NewsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="md:col-span-2 lg:col-span-2 lg:row-span-2 min-h-[260px] md:min-h-[320px] bg-muted animate-pulse rounded-xl" />
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          className="flex flex-col bg-card border border-border rounded-xl overflow-hidden animate-pulse"
        >
          <div className="aspect-16/10 bg-muted shrink-0" />
          <div className="p-3.5 flex-1 space-y-2">
            <div className="h-3 w-1/3 bg-muted rounded" />
            <div className="h-4 w-full bg-muted rounded" />
            <div className="h-4 w-2/3 bg-muted rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Home({ lang }) {
  const [newsList, setNewsList] = useState([]);
  const [allNews, setAllNews] = useState([]); // Store all news for filtering
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(13);
  const [selectedCategory, setSelectedCategory] = useState(null); // null = all categories
  const t = translations[lang];

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    fetch(`${API_BASE}/api/news?limit=40&summary=1`, {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        // Filter out video posts (non-empty videoUrl that are not live)
        const articles = data.filter(
          (item) =>
            !item.videoUrl ||
            item.videoUrl.trim() === '' ||
            item.isLive === true
        );
        setAllNews(articles);
        setNewsList(articles);
      })
      .catch((err) => {
        if (cancelled || err.name === 'AbortError') return;
        console.error('Error fetching news:', err);
        setAllNews([]);
        setNewsList([]);
      })
      .finally(() => {
        if (cancelled) return;
        clearTimeout(timeoutId);
        setLoading(false);
      });

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const handleCategoryClick = async (category) => {
    if (selectedCategory === category) {
      // Deselect if clicking the same category
      setSelectedCategory(null);
      setNewsList(allNews);
      setVisibleCount(13);
      return;
    }

    setSelectedCategory(category);
    setVisibleCount(13);

    try {
      const res = await fetch(
        `${API_BASE}/api/news?category=${encodeURIComponent(category)}&limit=30&summary=1`
      );
      if (res.ok) {
        const data = await res.json();
        const articles = data.filter(
          (item) =>
            !item.videoUrl ||
            item.videoUrl.trim() === '' ||
            item.isLive === true
        );
        setNewsList(articles);
        return;
      }
    } catch (err) {
      console.warn('[Category] Fetch failed, falling back to local cache:', err);
    }

    // Fallback to local filter if network error
    const filtered = allNews.filter((item) =>
      (item.categories || []).includes(category)
    );
    setNewsList(filtered);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* ── Hero: Live Player + YouTube Videos ─────────────────────────── */}
      <section className="w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
          {/* LEFT – Live TV player (dominant) */}
          <div className="lg:col-span-8">
            <LivePlayer
              title={t.liveStream}
              variant="hero"
            />
          </div>

          {/* RIGHT – YouTube Video Sidebar pinned to LivePlayer height on desktop */}
          <div className="lg:col-span-4 lg:relative">
            <div className="lg:absolute lg:inset-0 flex flex-col">
              <VideoSidebar lang={lang} />
            </div>
          </div>
        </div>
      </section>

      <Ticker
        lang={lang}
        newsList={allNews}
      />

      {/* Category Filter Buttons */}
      <section>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <span className="text-sm font-bold text-muted-foreground mr-1 shrink-0">
            {t.categories}
          </span>
          <button
            onClick={() => {
              setSelectedCategory(null);
              setNewsList(allNews);
              setVisibleCount(13);
            }}
            className={`h-8 px-3.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all ${
              selectedCategory === null
                ? 'bg-brandRed text-white shadow-sm'
                : 'bg-card border border-border text-foreground hover:border-brandRed hover:text-brandRed'
            }`}
          >
            {t.all}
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

      <section>
        <h3 className="text-xl md:text-2xl font-bold border-l-4 border-brandRed pl-3 text-foreground mb-5">
          {t.latest}
        </h3>

        {loading ? (
          <NewsSkeleton />
        ) : newsList.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            {t.noNews}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to={`/news/${newsList[0]._id}`}
              className="md:col-span-2 lg:col-span-2 lg:row-span-2 group relative overflow-hidden rounded-xl shadow-sm border border-border block min-h-[260px] md:min-h-[320px]"
            >
              <img
                src={newsList[0].image}
                className="w-full h-full object-cover transition group-hover:scale-105 duration-500"
                alt={pickLang(newsList[0].title, lang)}
                onError={(e) => { e.target.src = '/logo.png'; e.target.onerror = null; }}
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/95 via-black/45 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6 text-white">
                {newsList[0].category && (
                  <span className="bg-brandRed px-2.5 py-1 text-xs font-bold mb-2.5 inline-block rounded-md">
                    {getCategoryLabel(newsList[0].category, lang)}
                  </span>
                )}
                <h2 className="text-lg md:text-2xl font-bold leading-snug text-white group-hover:text-red-200 transition-colors">
                  {pickLang(newsList[0].title, lang)}
                </h2>
                {pickLang(newsList[0].subtitle, lang) && (
                  <p className="text-sm text-gray-200/90 line-clamp-2 hidden md:block mt-2">
                    {pickLang(newsList[0].subtitle, lang)}
                  </p>
                )}
              </div>
            </Link>

            {newsList.slice(1, visibleCount).map((news) => (
              <Link
                key={news._id}
                to={`/news/${news._id}`}
                className="group flex flex-col overflow-hidden rounded-xl shadow-sm bg-card border border-border hover:border-brandRed/40 hover:shadow-md transition-all duration-200"
              >
                <div className="overflow-hidden shrink-0 aspect-16/10 bg-muted">
                  <img
                    src={news.image}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:brightness-95 group-hover:scale-105 transition duration-300"
                    alt={pickLang(news.title, lang)}
                    onError={(e) => { e.target.src = '/logo.png'; e.target.onerror = null; }}
                  />
                </div>
                <div className="p-3.5 flex flex-col flex-1">
                  {news.category && (
                    <span className="text-xs text-brandRed font-semibold mb-1">
                      {getCategoryLabel(news.category, lang)}
                    </span>
                  )}
                  <h4 className="font-bold text-sm leading-snug line-clamp-2 text-foreground group-hover:text-brandRed transition-colors duration-200">
                    {pickLang(news.title, lang)}
                  </h4>
                  {news.createdAt && (
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-auto pt-2.5">
                      <Calendar size={12} className="text-brandRed shrink-0" />
                      <span>{formatDate(news.createdAt, lang)}</span>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}

        {visibleCount < newsList.length && (
          <div className="flex justify-center mt-8">
            <button
              onClick={() => setVisibleCount((prev) => prev + 12)}
              className="px-7 py-2.5 bg-brandRed text-white font-bold rounded-lg hover:bg-red-700 transition-all duration-200 shadow-sm hover:shadow-md text-sm"
            >
              {t.seeMore}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
