import { useState, useEffect } from 'react';
import { Tv, RefreshCw } from 'lucide-react';
import { apiPath } from '../config/api';
import Loader from './ui/Loader';

/**
 * YouTubeArchivePlayer
 *
 * Fetches the latest video IDs from the backend and embeds them as an
 * autoplay YouTube playlist.
 */
export default function YouTubeArchivePlayer() {
  const [videoIds, setVideoIds] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'error' | 'ready'
  const [errorMsg, setErrorMsg] = useState('');

  // Only updates state asynchronously (inside .then / .catch) so it is
  // safe to call from both useEffect on mount and from the Retry button.
  const fetchVideos = async () => {
    try {
      setErrorMsg('');

      const url = apiPath('/api/youtube/latest?limit=10');
      console.log('[YouTubeArchivePlayer] Fetching:', url);
      const res = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        mode: 'cors',
      });

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(
          `Request failed (${res.status}). ${text ? `Response: ${text.slice(0, 200)}` : ''}`.trim()
        );
      }

      const data = await res.json();
      console.log('[YouTubeArchivePlayer] Response:', res.status, data);

      // Extract video IDs from the new API shape: { items: [{ videoId, ... }] }
      // Also tolerates legacy shapes for backward compatibility.
      let ids;
      if (
        Array.isArray(data?.items) &&
        data.items.length > 0 &&
        data.items[0]?.videoId !== undefined
      ) {
        ids = data.items.map((item) => item.videoId);
      } else if (Array.isArray(data)) {
        ids = data;
      } else {
        ids =
          data?.videoIds || data?.ids || data?.videos || data?.data?.videoIds;
      }

      if (!Array.isArray(ids) || ids.length === 0) {
        throw new Error('Empty playlist (no video IDs returned).');
      }

      const normalized = ids.map(String).filter(Boolean);
      if (normalized.length === 0) {
        throw new Error('Playlist contained invalid video IDs.');
      }

      setVideoIds(normalized);
      setStatus('ready');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch.';
      console.error('YouTubeArchivePlayer fetch error:', err);
      setErrorMsg(msg);
      setStatus('error');
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const handleRetry = () => {
    setStatus('loading');
    fetchVideos();
  };

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center aspect-video bg-neutral-950 p-4">
        <Loader
          size="md"
          className="text-brandRed"
        />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div
        className="flex flex-col items-center justify-center gap-2.5 aspect-video bg-neutral-950 text-neutral-300 p-5 text-center"
        title={errorMsg || undefined}
      >
        <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-neutral-400">
          <Tv size={18} />
        </div>
        <div className="space-y-0.5">
          <p className="text-xs sm:text-sm font-medium text-neutral-200">
            Broadcast archive unavailable
          </p>
          <p className="text-[11px] text-neutral-500">
            Unable to reach stream server right now
          </p>
        </div>
        <button
          onClick={handleRetry}
          className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/15 border border-white/10 text-neutral-200 rounded-md text-xs font-medium transition-colors"
        >
          <RefreshCw size={12} />
          Retry
        </button>
      </div>
    );
  }

  const firstId = videoIds[0];
  const playlistParam = videoIds.slice(1).join(',');
  const embedUrl =
    `https://www.youtube.com/embed/${firstId}` +
    `?autoplay=1&mute=1&playsinline=1&rel=0` +
    (playlistParam ? `&playlist=${playlistParam}` : '');

  return (
    <div className="aspect-video w-full overflow-hidden">
      <iframe
        src={embedUrl}
        title="Campus TV Archive"
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        className="w-full h-full border-0"
      />
    </div>
  );
}
