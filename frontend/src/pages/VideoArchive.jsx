import { useState, useEffect, useCallback, useMemo } from 'react';
import { PlayCircle, X, AlertCircle, RefreshCw, Film } from 'lucide-react';
import { API_BASE } from '../config/api';
import { formatDate } from '../utils/categories';
import { fetchJsonCached, getCached } from '../utils/apiCache';
import { usePageMeta, SITE_URL } from '../hooks/usePageMeta';

const STEP = 12;
const MAX = 50;

function SkeletonCard() {
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden animate-pulse">
      <div className="aspect-video bg-muted" />
      <div className="p-3 space-y-2">
        <div className="h-3 bg-muted rounded w-full" />
        <div className="h-3 bg-muted rounded w-3/4" />
        <div className="h-2 bg-muted rounded w-1/3 mt-1" />
      </div>
    </div>
  );
}

function VideoModal({ video, onClose }) {
  // Close on backdrop click or Escape key, and lock background scroll
  useEffect(() => {
    const handler = (e) => e.key === 'Escape' && onClose();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handler);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handler);
    };
  }, [onClose]);

  if (!video) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-background rounded-2xl overflow-hidden shadow-2xl border border-border"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-muted/50 border-b border-border">
          <p className="text-xs sm:text-sm font-bold text-foreground truncate">
            {video.title}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close player"
            className="h-9 w-9 inline-flex items-center justify-center bg-card hover:bg-muted text-foreground rounded-lg border border-border active:scale-95 transition shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        <div className="aspect-video w-full bg-black">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.videoId}?autoplay=1&rel=0`}
            title={video.title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        {video.publishedAt && (
          <div className="px-4 py-2.5 border-t border-border">
            <p className="text-xs text-muted-foreground">
              {formatDate(video.publishedAt, 'en', 'long')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function VideoCard({ video, lang, onClick }) {
  return (
    <button
      onClick={() => onClick(video)}
      className="group text-left bg-card border border-border rounded-xl overflow-hidden hover:border-brandRed/40 hover:shadow-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brandRed"
    >
      <div className="relative aspect-video overflow-hidden bg-muted">
        <img
          src={video.thumbnail}
          alt={video.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.currentTarget.src = `https://i.ytimg.com/vi/${video.videoId}/mqdefault.jpg`;
          }}
        />
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <PlayCircle
            size={44}
            className="text-white drop-shadow-lg"
          />
        </div>
      </div>
      <div className="p-3.5">
        <p className="text-sm font-semibold text-foreground leading-snug line-clamp-2 group-hover:text-brandRed transition-colors">
          {video.title}
        </p>
        {video.publishedAt && (
          <p className="text-xs text-muted-foreground mt-1.5">
            {formatDate(video.publishedAt, lang)}
          </p>
        )}
      </div>
    </button>
  );
}

function FeaturedCard({ video, lang, onClick }) {
  return (
    <button
      onClick={() => onClick(video)}
      className="group w-full text-left bg-card border border-border rounded-xl overflow-hidden hover:border-brandRed/40 hover:shadow-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brandRed"
    >
      <div className="md:flex">
        <div className="relative md:w-3/5 aspect-video overflow-hidden bg-muted">
          <img
            src={video.thumbnail}
            alt={video.title}
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.currentTarget.src = `https://i.ytimg.com/vi/${video.videoId}/mqdefault.jpg`;
            }}
          />
          <div className="absolute inset-0 bg-black/25 flex items-center justify-center opacity-85 group-hover:opacity-100 transition-opacity duration-200">
            <PlayCircle
              size={60}
              className="text-white drop-shadow-xl"
            />
          </div>
        </div>

        <div className="md:w-2/5 p-5 sm:p-6 flex flex-col justify-center gap-3">
          <p className="text-xs font-bold text-brandRed uppercase tracking-wider">
            {lang === 'bn' ? 'সর্বশেষ আপলোড' : 'Latest Upload'}
          </p>
          <h3 className="text-lg md:text-xl font-bold text-foreground leading-snug group-hover:text-brandRed transition-colors line-clamp-3">
            {video.title}
          </h3>
          {video.publishedAt && (
            <p className="text-xs sm:text-sm text-muted-foreground">
              {formatDate(video.publishedAt, lang, 'long')}
            </p>
          )}
          <span className="inline-flex items-center gap-2 mt-1 bg-brandRed group-hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold text-sm w-max shadow-xs transition-colors">
            <PlayCircle size={15} />
            {lang === 'bn' ? 'এখনই দেখুন' : 'Watch Now'}
          </span>
        </div>
      </div>
    </button>
  );
}

export default function VideoArchive({ lang }) {
  const initialUrl = `${API_BASE}/api/youtube/latest?limit=${STEP}`;
  const cachedInitial = getCached(initialUrl);
  const [items, setItems] = useState(() => cachedInitial?.items || []);
  const [limit, setLimit] = useState(STEP);
  const [loading, setLoading] = useState(!cachedInitial);
  const [error, setError] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);

  const videoArchiveJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Video Archive — Campus TV',
      url: `${SITE_URL}/video`,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: items.slice(0, 12).map((v, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'VideoObject',
            name: v.title,
            description: v.description || v.title,
            thumbnailUrl: v.thumbnail,
            uploadDate: v.publishedAt,
            embedUrl: `https://www.youtube-nocookie.com/embed/${v.videoId}`,
            contentUrl: `https://www.youtube.com/watch?v=${v.videoId}`,
          },
        })),
      },
    }),
    [items]
  );

  usePageMeta({
    title: lang === 'bn' ? 'ভিডিও আর্কাইভ' : 'Video Archive',
    description:
      lang === 'bn'
        ? 'Campus TV Official-এর সর্বশেষ ভিডিওসমূহ, ক্যাম্পাস প্রতিবেদন ও বিশেষ অনুষ্ঠান।'
        : 'Watch the latest videos, campus reports, and exclusive programs from Campus TV Official.',
    path: '/video',
    jsonLd: videoArchiveJsonLd,
  });

  const fetchVideos = useCallback(async (currentLimit, force = false) => {
    const url = `${API_BASE}/api/youtube/latest?limit=${currentLimit}`;
    if (force || !getCached(url)) {
      setLoading(true);
    }
    setError(null);
    try {
      const data = await fetchJsonCached(url, { ttlMs: 5 * 60_000, force });
      setItems(data.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load videos. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVideos(limit);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLoadMore = () => {
    const next = Math.min(limit + STEP, MAX);
    setLimit(next);
    fetchVideos(next);
  };

  const featured = items[0] ?? null;
  const rest = items.slice(1);
  const canLoadMore = items.length === limit && limit < MAX;

  if (loading && items.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-8 bg-muted rounded w-52 animate-pulse" />
          <div className="h-4 bg-muted rounded w-72 mt-2 animate-pulse" />
        </div>
        {/* Featured skeleton */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden animate-pulse">
          <div className="aspect-video md:aspect-16/6 bg-muted" />
        </div>
        {/* Grid skeleton */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-10 flex flex-col items-center justify-center min-h-100 gap-5">
        <AlertCircle
          size={56}
          className="text-brandRed"
        />
        <h2 className="text-xl font-bold text-foreground">
          {lang === 'bn' ? 'ভিডিও লোড করতে ব্যর্থ' : 'Failed to load videos'}
        </h2>
        <p className="text-sm text-muted-foreground text-center max-w-sm">
          {error}
        </p>
        <button
          onClick={() => fetchVideos(limit, true)}
          className="flex items-center gap-2 bg-brandRed text-white px-5 py-2 rounded-lg font-bold text-sm hover:opacity-90 transition"
        >
          <RefreshCw size={15} />
          {lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Retry'}
        </button>
      </div>
    );
  }

  if (!loading && items.length === 0) {
    return (
      <div className="py-10 flex flex-col items-center justify-center min-h-100 gap-4">
        <Film
          size={56}
          className="text-muted-foreground"
        />
        <p className="text-lg font-bold text-muted-foreground">
          {lang === 'bn' ? 'কোনো ভিডিও পাওয়া যায়নি' : 'No videos found'}
        </p>
      </div>
    );
  }

  return (
    <>
      {activeVideo && (
        <VideoModal
          video={activeVideo}
          onClose={() => setActiveVideo(null)}
        />
      )}

      <div className="space-y-6">
        <div className="border-l-4 border-brandRed pl-3.5 py-0.5">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            {lang === 'bn' ? 'ভিডিও আর্কাইভ' : 'Video Archive'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {lang === 'bn'
              ? 'Campus TV Official-এর সর্বশেষ ভিডিওসমূহ'
              : 'Latest uploads from Campus TV Official'}
          </p>
        </div>

        {featured && (
          <div className="mb-8">
            <FeaturedCard
              video={featured}
              lang={lang}
              onClick={setActiveVideo}
            />
          </div>
        )}

        {rest.length > 0 && (
          <>
            <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">
              {lang === 'bn' ? 'আরও ভিডিও' : 'More Videos'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
              {rest.map((video) => (
                <VideoCard
                  key={video.videoId}
                  video={video}
                  lang={lang}
                  onClick={setActiveVideo}
                />
              ))}
              {/* Show skeletons while loading more */}
              {loading &&
                Array.from({ length: STEP }).map((_, i) => (
                  <SkeletonCard key={`sk-${i}`} />
                ))}
            </div>
          </>
        )}

        {canLoadMore && !loading && (
          <div className="flex justify-center mt-10">
            <button
              onClick={handleLoadMore}
              className="bg-card border border-border text-foreground hover:border-brandRed hover:text-brandRed px-8 py-3 rounded-xl font-bold text-sm transition"
            >
              {lang === 'bn' ? 'আরও লোড করুন' : 'Load More'}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
