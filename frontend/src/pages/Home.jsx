import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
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
import { fetchJsonCached, getCached } from '../utils/apiCache';
import { usePageMeta } from '../hooks/usePageMeta';

const HOME_NEWS_URL = `${API_BASE}/api/news?limit=40&summary=1`;
const INITIAL_COUNT = 10; // 1 horizontal lead story + 9 uniform grid cards (3x3)
const LOAD_STEP = 9;

function NewsSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 bg-card border border-border rounded-xl overflow-hidden animate-pulse">
        <div className="lg:col-span-7 aspect-video bg-muted" />
        <div className="lg:col-span-5 p-6 flex flex-col justify-center space-y-3">
          <div className="h-4 w-24 bg-muted rounded" />
          <div className="h-6 w-full bg-muted rounded" />
          <div className="h-6 w-4/5 bg-muted rounded" />
          <div className="h-4 w-full bg-muted rounded mt-2" />
          <div className="h-4 w-2/3 bg-muted rounded" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="flex flex-col bg-card border border-border rounded-xl overflow-hidden animate-pulse"
          >
            <div className="aspect-video bg-muted shrink-0" />
            <div className="p-4 flex-1 space-y-2.5">
              <div className="h-3 w-1/4 bg-muted rounded" />
              <div className="h-4 w-full bg-muted rounded" />
              <div className="h-4 w-3/4 bg-muted rounded" />
              <div className="h-3 w-1/3 bg-muted rounded mt-3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function filterArticles(data) {
  if (!Array.isArray(data)) return [];
  return data.filter(
    (item) =>
      !item.videoUrl || item.videoUrl.trim() === '' || item.isLive === true
  );
}

export default function Home({ lang }) {
  const initialArticles = filterArticles(getCached(HOME_NEWS_URL));
  const [newsList, setNewsList] = useState(initialArticles);
  const [allNews, setAllNews] = useState(initialArticles); // Store all news for filtering
  const [loading, setLoading] = useState(initialArticles.length === 0);
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const [selectedCategory, setSelectedCategory] = useState(null); // null = all categories
  const t = translations[lang];

  usePageMeta({
    title:
      lang === 'bn'
        ? 'ক্যাম্পাস টিভি — লাইভ টিভি ও ক্যাম্পাস সংবাদ'
        : 'Campus TV — University Broadcasting Platform & Campus News',
    description:
      lang === 'bn'
        ? 'ক্যাম্পাস টিভি সরাসরি দেখুন — সর্বশেষ ক্যাম্পাস সংবাদ, শিক্ষামূলক তথ্য, ইভেন্ট ও ভিডিও আর্কাইভ।'
        : 'Watch Campus TV live — breaking campus news, student stories, university updates, and video archives.',
    path: '/',
  });

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    fetchJsonCached(HOME_NEWS_URL, {
      ttlMs: 60_000,
      signal: controller.signal,
    })
      .then((data) => {
        if (cancelled) return;
        const articles = filterArticles(data);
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
      setVisibleCount(INITIAL_COUNT);
      return;
    }

    setSelectedCategory(category);
    setVisibleCount(INITIAL_COUNT);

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
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <span className="text-xs sm:text-sm font-bold text-muted-foreground mr-0.5 shrink-0">
            {t.categories}
          </span>
          <button
            onClick={() => {
              setSelectedCategory(null);
              setNewsList(allNews);
              setVisibleCount(INITIAL_COUNT);
            }}
            className={`h-9 sm:h-8 px-3.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 active:scale-95 transition-all ${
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
              className={`h-9 sm:h-8 px-3.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 active:scale-95 transition-all ${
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
        <div className="flex items-center justify-between gap-4 mb-5">
          <h3 className="text-xl md:text-2xl font-bold border-l-4 border-brandRed pl-3 text-foreground">
            {t.latest}
          </h3>
          <Link
            to="/news"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-brandRed hover:underline shrink-0"
          >
            <span>{lang === 'bn' ? 'সব সংবাদ' : 'View all'}</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <NewsSkeleton />
        ) : newsList.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            {t.noNews}
          </div>
        ) : (
          <div className="space-y-5">
            {/* Lead Story — clean 16:9 horizontal split card */}
            <Link
              to={`/news/${newsList[0]._id}`}
              className="group grid grid-cols-1 lg:grid-cols-12 bg-card border border-border rounded-xl overflow-hidden shadow-xs hover:border-brandRed/40 hover:shadow-md active:scale-[0.995] transition-all duration-200"
            >
              <div className="lg:col-span-7 aspect-video overflow-hidden bg-muted">
                <img
                  src={newsList[0].image}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  alt={pickLang(newsList[0].title, lang)}
                  onError={(e) => {
                    e.target.src = '/logo.png';
                    e.target.onerror = null;
                  }}
                />
              </div>

              <div className="lg:col-span-5 p-5 sm:p-6 md:p-7 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {newsList[0].category && (
                      <span className="font-bold text-brandRed">
                        {getCategoryLabel(newsList[0].category, lang)}
                      </span>
                    )}
                    {newsList[0].category && newsList[0].createdAt && (
                      <span className="text-muted-foreground/50">·</span>
                    )}
                    {newsList[0].createdAt && (
                      <time dateTime={newsList[0].createdAt} className="text-muted-foreground">
                        {formatDate(newsList[0].createdAt, lang, 'long')}
                      </time>
                    )}
                  </div>

                  <h2 className="text-xl sm:text-2xl font-bold leading-snug text-foreground group-hover:text-brandRed transition-colors">
                    {pickLang(newsList[0].title, lang)}
                  </h2>

                  {pickLang(newsList[0].subtitle, lang) && (
                    <p className="text-sm md:text-base text-muted-foreground leading-relaxed line-clamp-3">
                      {pickLang(newsList[0].subtitle, lang)}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-border/70 flex items-center justify-between text-xs sm:text-sm font-semibold text-brandRed">
                  <span>{lang === 'bn' ? 'বিস্তারিত পড়ুন' : 'Read full story'}</span>
                  <ArrowRight
                    size={15}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </div>
              </div>
            </Link>

            {/* Uniform 3-Column News Grid */}
            {newsList.length > 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {newsList.slice(1, visibleCount).map((news) => (
                  <Link
                    key={news._id}
                    to={`/news/${news._id}`}
                    className="group flex flex-col overflow-hidden rounded-xl shadow-xs bg-card border border-border hover:border-brandRed/40 hover:shadow-md active:scale-[0.99] transition-all duration-200"
                  >
                    <div className="overflow-hidden shrink-0 aspect-video bg-muted">
                      <img
                        src={news.image}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:brightness-95 group-hover:scale-105 transition duration-300"
                        alt={pickLang(news.title, lang)}
                        onError={(e) => {
                          e.target.src = '/logo.png';
                          e.target.onerror = null;
                        }}
                      />
                    </div>
                    <div className="p-4 flex flex-col flex-1 gap-2">
                      <div className="flex items-center gap-1.5 text-xs">
                        {news.category && (
                          <span className="text-brandRed font-bold">
                            {getCategoryLabel(news.category, lang)}
                          </span>
                        )}
                        {news.category && news.createdAt && (
                          <span className="text-muted-foreground/50">·</span>
                        )}
                        {news.createdAt && (
                          <time dateTime={news.createdAt} className="text-muted-foreground">
                            {formatDate(news.createdAt, lang)}
                          </time>
                        )}
                      </div>
                      <h4 className="font-bold text-base leading-snug line-clamp-3 text-foreground group-hover:text-brandRed transition-colors duration-200">
                        {pickLang(news.title, lang)}
                      </h4>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {visibleCount < newsList.length && (
          <div className="flex justify-center mt-8">
            <button
              onClick={() => setVisibleCount((prev) => prev + LOAD_STEP)}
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
