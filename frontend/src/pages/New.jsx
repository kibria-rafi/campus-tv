import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Newspaper, ArrowRight, Loader2 } from 'lucide-react';
import { API_BASE } from '../config/api';
import { translations } from '../data';
import { pickLang } from '../utils/lang';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  getCategoryLabel,
  formatDate,
} from '../utils/categories';
import { fetchJsonCached, getCached } from '../utils/apiCache';
import { usePageMeta, SITE_URL } from '../hooks/usePageMeta';

const PAGE_SIZE = 13; // 1 lead + 3 top stories + 9 grid cards (3x3)

function NewsroomSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Top editorial tier skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 pb-8 border-b border-border">
        <div className="lg:col-span-7 xl:col-span-8 space-y-3.5">
          <div className="aspect-video w-full bg-muted rounded-xl" />
          <div className="h-3.5 w-36 bg-muted rounded" />
          <div className="h-7 w-full bg-muted rounded" />
          <div className="h-7 w-4/5 bg-muted rounded" />
          <div className="h-4 w-full bg-muted rounded" />
        </div>
        <div className="lg:col-span-5 xl:col-span-4 divide-y divide-border">
          {[...Array(3)].map((_, idx) => (
            <div
              key={idx}
              className="py-4 first:pt-0 flex items-start gap-3.5"
            >
              <div className="flex-1 space-y-2">
                <div className="h-3 w-20 bg-muted rounded" />
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-3/4 bg-muted rounded" />
                <div className="h-3 w-24 bg-muted rounded" />
              </div>
              <div className="w-24 sm:w-28 aspect-16/10 bg-muted rounded-lg shrink-0" />
            </div>
          ))}
        </div>
      </div>

      {/* Grid skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, index) => (
          <div
            key={index}
            className="flex flex-col space-y-3"
          >
            <div className="w-full aspect-video bg-muted rounded-xl" />
            <div className="h-3 w-28 bg-muted rounded" />
            <div className="h-5 w-full bg-muted rounded" />
            <div className="h-4 w-3/4 bg-muted rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState({ lang, selectedCategory, onReset }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center border border-border rounded-2xl bg-card/50">
      <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4 text-muted-foreground">
        <Newspaper size={26} />
      </div>
      <h2 className="text-xl font-bold text-foreground mb-1.5">
        {lang === 'bn' ? 'কোনো সংবাদ পাওয়া যায়নি' : 'No Stories Found'}
      </h2>
      <p className="text-sm text-muted-foreground max-w-md">
        {lang === 'bn'
          ? 'এই বিভাগে এই মুহূর্তে কোনো সংবাদ প্রকাশিত হয়নি।'
          : 'There are no published stories in this section at the moment.'}
      </p>
      {selectedCategory && (
        <button
          type="button"
          onClick={onReset}
          className="mt-5 px-4 py-2 rounded-lg border border-border bg-card hover:border-brandRed hover:text-brandRed text-xs sm:text-sm font-semibold transition-colors"
        >
          {lang === 'bn' ? 'সব সংবাদ দেখুন' : 'View all news'}
        </button>
      )}
    </div>
  );
}

export default function New({ lang }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category');
  const validInitialCategory =
    initialCategory && CATEGORIES.includes(initialCategory)
      ? initialCategory
      : null;

  const [newsList, setNewsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(validInitialCategory);
  const t = translations[lang];

  // Keep state synced when navigating via ?category=... links
  useEffect(() => {
    const paramCat = searchParams.get('category');
    const resolved =
      paramCat && CATEGORIES.includes(paramCat) ? paramCat : null;
    setSelectedCategory(resolved);
  }, [searchParams]);

  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, [lang]);

  const fetchNews = async (
    targetPage = 1,
    category = null,
    isLoadMore = false
  ) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    try {
      let url = `${API_BASE}/api/news?limit=${PAGE_SIZE}&page=${targetPage}&summary=1`;
      if (category) {
        url += `&category=${encodeURIComponent(category)}`;
      }

      if (isLoadMore) {
        setLoadingMore(true);
      } else if (!getCached(url)) {
        setLoading(true);
      }

      const data = await fetchJsonCached(url, {
        ttlMs: 60_000,
        signal: controller.signal,
      });
      const items = Array.isArray(data) ? data : [];

      setHasMore(items.length >= PAGE_SIZE);

      if (isLoadMore) {
        setNewsList((prev) => [...prev, ...items]);
      } else {
        setNewsList(items);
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

  const selectCategory = (category) => {
    const next = selectedCategory === category ? null : category;
    setSelectedCategory(next);
    if (next) {
      setSearchParams({ category: next });
    } else {
      setSearchParams({});
    }
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      fetchNews(page + 1, selectedCategory, true);
    }
  };

  const handleImageError = (e) => {
    e.target.src = '/logo.png';
    e.target.onerror = null;
  };

  const activeHeading = selectedCategory
    ? CATEGORY_LABELS[selectedCategory]?.[lang] || selectedCategory
    : t.allNews;

  const newsroomJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${activeHeading} — Campus TV`,
      url: selectedCategory
        ? `${SITE_URL}/news?category=${encodeURIComponent(selectedCategory)}`
        : `${SITE_URL}/news`,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'News', item: `${SITE_URL}/news` },
          ...(selectedCategory
            ? [
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: activeHeading,
                  item: `${SITE_URL}/news?category=${encodeURIComponent(selectedCategory)}`,
                },
              ]
            : []),
        ],
      },
    }),
    [activeHeading, selectedCategory]
  );

  usePageMeta({
    title: activeHeading,
    description:
      lang === 'bn'
        ? `ক্যাম্পাস টিভির ${activeHeading} — সর্বশেষ ক্যাম্পাস সংবাদ, প্রতিবেদন এবং আপডেট।`
        : `Read the latest ${activeHeading} from Campus TV — verified campus reporting, student stories, and university updates.`,
    path: selectedCategory
      ? `/news?category=${encodeURIComponent(selectedCategory)}`
      : '/news',
    jsonLd: newsroomJsonLd,
  });

  const leadStory = newsList[0] || null;
  const topStories = newsList.length >= 2 ? newsList.slice(1, 4) : [];
  const gridStories = newsList.length > 4 ? newsList.slice(4) : [];

  return (
    <div className="space-y-6">
      {/* Editorial Newsroom Header */}
      <header className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 pb-4 border-b border-border">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brandRed mb-1">
              {lang === 'bn' ? 'ক্যাম্পাস টিভি নিউজরুম' : 'Campus TV Newsroom'}
            </p>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground tracking-tight">
              {activeHeading}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-muted-foreground">
            <span>{todayFormatted}</span>
            {!loading && newsList.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-foreground/80">
                  {lang === 'bn'
                    ? `${newsList.length.toLocaleString('bn-BD')}টি সংবাদ`
                    : `${newsList.length} stories`}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Editorial Section Tabs */}
        <nav
          aria-label={lang === 'bn' ? 'সংবাদ বিভাগ' : 'News sections'}
          className="flex items-center gap-1 overflow-x-auto no-scrollbar scroll-smooth border-b border-border -mb-px"
        >
          <button
            type="button"
            onClick={() => selectCategory(null)}
            className={`min-h-10 px-3.5 py-2.5 text-xs sm:text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors ${
              selectedCategory === null
                ? 'border-brandRed text-brandRed font-bold'
                : 'border-transparent text-muted-foreground hover:text-foreground font-medium'
            }`}
          >
            {t.allNews}
          </button>
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => selectCategory(category)}
                className={`min-h-10 px-3.5 py-2.5 text-xs sm:text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  active
                    ? 'border-brandRed text-brandRed font-bold'
                    : 'border-transparent text-muted-foreground hover:text-foreground font-medium'
                }`}
              >
                {CATEGORY_LABELS[category][lang]}
              </button>
            );
          })}
        </nav>
      </header>

      {loading ? (
        <NewsroomSkeleton />
      ) : newsList.length === 0 ? (
        <EmptyState
          lang={lang}
          selectedCategory={selectedCategory}
          onReset={() => selectCategory(null)}
        />
      ) : (
        <div className="space-y-8">
          {/* Top Editorial Tier: Lead Feature + Top Stories Rail */}
          {leadStory && (
            <section
              className={`grid grid-cols-1 ${
                topStories.length > 0 ? 'lg:grid-cols-12' : ''
              } gap-6 lg:gap-8 pb-8 border-b border-border`}
            >
              {/* Primary Lead Story */}
              <Link
                to={`/news/${leadStory._id}`}
                className={`group block ${
                  topStories.length > 0
                    ? 'lg:col-span-7 xl:col-span-8'
                    : 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-center'
                }`}
              >
                <div
                  className={`overflow-hidden rounded-xl bg-muted border border-border/60 aspect-video ${
                    topStories.length === 0 ? 'lg:col-span-7' : 'mb-4'
                  }`}
                >
                  <img
                    src={leadStory.image || '/logo.png'}
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    alt={pickLang(leadStory.title, lang)}
                    onError={handleImageError}
                  />
                </div>

                <div
                  className={`space-y-2.5 ${
                    topStories.length === 0 ? 'lg:col-span-5' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {leadStory.category && (
                      <span className="font-bold text-brandRed">
                        {getCategoryLabel(leadStory.category, lang)}
                      </span>
                    )}
                    {leadStory.category && leadStory.createdAt && (
                      <span className="text-muted-foreground/50">·</span>
                    )}
                    {leadStory.createdAt && (
                      <time dateTime={leadStory.createdAt} className="text-muted-foreground">
                        {formatDate(leadStory.createdAt, lang, 'long')}
                      </time>
                    )}
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold text-foreground leading-[1.28] tracking-tight group-hover:text-brandRed transition-colors">
                    {pickLang(leadStory.title, lang)}
                  </h2>

                  {pickLang(leadStory.subtitle, lang) && (
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed line-clamp-3">
                      {pickLang(leadStory.subtitle, lang)}
                    </p>
                  )}

                  <span className="inline-flex items-center gap-1.5 pt-1 text-xs sm:text-sm font-semibold text-brandRed">
                    <span>
                      {lang === 'bn' ? 'বিস্তারিত পড়ুন' : 'Read full story'}
                    </span>
                    <ArrowRight
                      size={14}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </Link>

              {/* Secondary Top Stories Column */}
              {topStories.length > 0 && (
                <div className="lg:col-span-5 xl:col-span-4 lg:border-l lg:border-border lg:pl-7 flex flex-col">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 pb-2 border-b border-border">
                    {lang === 'bn' ? 'শীর্ষ সংবাদ' : 'Top Stories'}
                  </h3>

                  <div className="divide-y divide-border flex-1 flex flex-col justify-between">
                    {topStories.map((story) => (
                      <Link
                        key={story._id}
                        to={`/news/${story._id}`}
                        className="group py-4 first:pt-1 last:pb-0 flex items-start gap-3.5"
                      >
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-[11px]">
                            {story.category && (
                              <span className="font-bold text-brandRed">
                                {getCategoryLabel(story.category, lang)}
                              </span>
                            )}
                            {story.category && story.createdAt && (
                              <span className="text-muted-foreground/50">·</span>
                            )}
                            {story.createdAt && (
                              <time dateTime={story.createdAt} className="text-muted-foreground">
                                {formatDate(story.createdAt, lang)}
                              </time>
                            )}
                          </div>

                          <h4 className="font-bold text-sm sm:text-[15px] leading-snug text-foreground line-clamp-2 group-hover:text-brandRed transition-colors">
                            {pickLang(story.title, lang)}
                          </h4>

                          {pickLang(story.subtitle, lang) && (
                            <p className="text-xs text-muted-foreground line-clamp-2 hidden sm:block">
                              {pickLang(story.subtitle, lang)}
                            </p>
                          )}
                        </div>

                        <div className="w-24 sm:w-28 aspect-16/10 rounded-lg overflow-hidden bg-muted border border-border/50 shrink-0">
                          <img
                            src={story.image || '/logo.png'}
                            loading="lazy"
                            decoding="async"
                            alt={pickLang(story.title, lang)}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={handleImageError}
                          />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* More Stories Editorial Grid */}
          {gridStories.length > 0 && (
            <section className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-bold border-l-4 border-brandRed pl-3 text-foreground">
                  {lang === 'bn' ? 'আরও সংবাদ' : 'More Stories'}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {gridStories.map((news) => (
                  <Link
                    key={news._id}
                    to={`/news/${news._id}`}
                    className="group flex flex-col overflow-hidden rounded-xl bg-card border border-border hover:border-brandRed/40 hover:shadow-md active:scale-[0.99] transition-all duration-200"
                  >
                    <div className="overflow-hidden shrink-0 aspect-video bg-muted">
                      <img
                        src={news.image || '/logo.png'}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        alt={pickLang(news.title, lang)}
                        onError={handleImageError}
                      />
                    </div>

                    <div className="p-4 flex flex-col flex-1 gap-2">
                      <div className="flex items-center gap-1.5 text-xs">
                        {news.category && (
                          <span className="font-bold text-brandRed">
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

                      <h3 className="font-bold text-base leading-snug line-clamp-2 text-foreground group-hover:text-brandRed transition-colors">
                        {pickLang(news.title, lang)}
                      </h3>

                      {pickLang(news.subtitle, lang) && (
                        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mt-auto pt-1">
                          {pickLang(news.subtitle, lang)}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-card border border-border hover:border-brandRed hover:text-brandRed text-foreground font-semibold rounded-lg transition-colors shadow-xs text-sm disabled:opacity-50"
              >
                {loadingMore && (
                  <Loader2
                    size={15}
                    className="animate-spin text-brandRed"
                  />
                )}
                <span>
                  {loadingMore
                    ? lang === 'bn'
                      ? 'লোড হচ্ছে...'
                      : 'Loading...'
                    : t.seeMore}
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
