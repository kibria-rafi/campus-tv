import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlayCircle, X, AlertCircle, ArrowRight } from 'lucide-react';
import { API_BASE } from '../config/api';
import Loader from './ui/Loader';
import { formatDate } from '../utils/categories';
import { fetchJsonCached, getCached } from '../utils/apiCache';

const YOUTUBE_LATEST_URL = `${API_BASE}/api/youtube/latest?limit=10`;

function VideoModal({ video, onClose }) {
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

export default function VideoSidebar({ lang }) {
  const initialCached = getCached(YOUTUBE_LATEST_URL);
  const [videos, setVideos] = useState(() =>
    (initialCached?.items || []).slice(0, 7)
  );
  const [loading, setLoading] = useState(!initialCached);
  const [error, setError] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    const fetchVideos = async () => {
      try {
        if (!getCached(YOUTUBE_LATEST_URL)) setLoading(true);
        setError(null);
        const data = await fetchJsonCached(YOUTUBE_LATEST_URL, {
          ttlMs: 5 * 60_000,
          signal: controller.signal,
        });
        if (cancelled) return;
        setVideos((data.items || []).slice(0, 7));
      } catch (err) {
        if (cancelled || err.name === 'AbortError') return;
        console.error('Error fetching YouTube videos:', err);
        setError(err.message);
      } finally {
        clearTimeout(timeoutId);
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchVideos();

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const handleVideoClick = (video) => {
    setActiveVideo(video);
  };

  return (
    <>
      <div className="bg-card border border-border rounded-xl shadow-sm flex flex-col h-full overflow-hidden">
        {/* Panel header — matches LivePlayer header height */}
        <div className="flex items-center justify-between gap-2 px-3.5 sm:px-4 min-h-11 py-2 bg-muted/50 border-b border-border shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-4 h-4 text-brandRed shrink-0"
            >
              <path d="M4.5 5.25v13.5c0 1.035.84 1.875 1.875 1.875h11.25c1.035 0 1.875-.84 1.875-1.875V5.25c0-1.035-.84-1.875-1.875-1.875H6.375c-1.035 0-1.875.84-1.875 1.875zM8.25 9.75A.75.75 0 019 9h6a.75.75 0 010 1.5H9a.75.75 0 01-.75-.75zM9 12a.75.75 0 000 1.5h3a.75.75 0 000-1.5H9z" />
            </svg>
            <h2 className="font-bold uppercase text-foreground text-xs sm:text-sm tracking-wide truncate">
              {lang === 'bn' ? 'সর্বশেষ ভিডিও' : 'Latest Videos'}
            </h2>
          </div>
          <Link
            to="/video"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brandRed hover:underline shrink-0"
          >
            <span>{lang === 'bn' ? 'সবগুলো' : 'All'}</span>
            <ArrowRight size={12} />
          </Link>
        </div>

        {/* Content area */}
        {loading ? (
          <div className="flex-1 flex items-center justify-center py-8">
            <Loader
              size="md"
              className="text-brandRed"
            />
          </div>
        ) : error ? (
          <div className="flex-1 flex items-center justify-center py-8 px-4">
            <div className="text-center space-y-2">
              <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
                <AlertCircle className="w-4 h-4" />
              </div>
              <p className="text-xs text-muted-foreground">
                {lang === 'bn'
                  ? 'ভিডিও লোড করা যায়নি'
                  : 'Unable to load videos'}
              </p>
            </div>
          </div>
        ) : videos.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-8 px-4">
            <p className="text-sm text-muted-foreground text-center">
              {lang === 'bn'
                ? 'কোনো ভিডিও পাওয়া যায়নি'
                : 'No videos available'}
            </p>
          </div>
        ) : (
          <ul className="overflow-y-auto flex-1 min-h-0 max-h-80 lg:max-h-none divide-y divide-border custom-scrollbar">
            {videos.map((video) => (
              <li key={video.videoId}>
                <button
                  onClick={() => handleVideoClick(video)}
                  className="flex gap-3 p-3 hover:bg-muted/70 transition-colors duration-150 group w-full text-left"
                >
                  <div className="relative w-24 aspect-video shrink-0 rounded-lg overflow-hidden bg-muted">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:brightness-90 transition-all duration-200"
                      onError={(e) => {
                        e.currentTarget.src = `https://i.ytimg.com/vi/${video.videoId}/default.jpg`;
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors duration-200">
                      <PlayCircle className="w-6 h-6 text-white drop-shadow-lg" />
                    </div>
                  </div>

                  <div className="min-w-0 flex flex-col justify-center flex-1">
                    <h4 className="text-sm font-semibold leading-snug line-clamp-2 text-foreground group-hover:text-brandRed transition-colors duration-200">
                      {video.title}
                    </h4>
                    {video.publishedAt && (
                      <time className="text-[11px] text-muted-foreground mt-1 block">
                        {formatDate(video.publishedAt, lang)}
                      </time>
                    )}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Video Modal */}
      {activeVideo && (
        <VideoModal
          video={activeVideo}
          onClose={() => setActiveVideo(null)}
        />
      )}
    </>
  );
}
