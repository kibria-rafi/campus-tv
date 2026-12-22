import { useState, useCallback, useEffect, Suspense, lazy } from 'react';
const VideoJsPlayer = lazy(() => import('./VideoJsPlayer'));
import YouTubeArchivePlayer from './YouTubeArchivePlayer';
import { useStreamSettings } from '../hooks/useStreamSettings';
import Loader from './ui/Loader';

/**
 * LivePlayer
 *
 * Orchestrates live HLS playback with automatic fallback:
 *   primary M3U8 → backup M3U8 (if provided) → YouTube archive.
 *
 * Stream URLs are loaded from the admin-controlled /api/stream-settings
 * endpoint via the shared useStreamSettings hook (cached, one fetch per page load).
 *
 * Props:
 *   title        {string}    – display title (default "Live Stream")
 *   variant      {string}    – 'compact' (homepage) | 'full' (live page)
 *   onModeChange {function}  – callback when mode changes ('live' | 'archive')
 */
export default function LivePlayer({
  title = 'Live Stream',
  variant = 'compact',
  onModeChange,
}) {
  const { settings, loading } = useStreamSettings();

  // Stream URL comes only from admin-configured backend settings.
  const effectivePrimary = (settings?.primaryM3u8 || '').trim();
  const backupSrc = settings?.backupM3u8 || null;

  // 'compact' → centred narrow card  |  'full' → centred wide card  |  'hero' → fills container (no max-w)
  const outerWidth =
    variant === 'full' ? 'max-w-6xl' : variant === 'hero' ? '' : 'max-w-3xl';
  const [mode, setMode] = useState('live');
  // 'primary' | 'backup' – which stream we are currently trying within live mode
  const [streamPhase, setStreamPhase] = useState('primary');
  // Key forces full remount of VideoJsPlayer when switching source or retrying
  const [liveKey, setLiveKey] = useState(0);
  const [fallbackReason, setFallbackReason] = useState('');

  // Skip loading the ~700KB video.js bundle entirely when no live stream URL is configured
  const hasLiveSource = Boolean(effectivePrimary || backupSrc);
  const effectiveMode = !loading && !hasLiveSource ? 'archive' : mode;

  useEffect(() => {
    if (onModeChange) {
      onModeChange(effectiveMode);
    }
  }, [effectiveMode, onModeChange]);

  const activeSrc =
    effectiveMode === 'live' && streamPhase === 'backup' && backupSrc
      ? backupSrc
      : effectivePrimary;

  const handleFallback = useCallback(
    (reason) => {
      // If we are on primary and a backup is available, try the backup first
      if (streamPhase === 'primary' && backupSrc) {
        setStreamPhase('backup');
        setLiveKey((k) => k + 1);
        setFallbackReason('');
        return;
      }
      // No backup or backup also failed → show archive
      setFallbackReason(
        streamPhase === 'backup'
          ? `primary & backup streams unavailable (${reason})`
          : reason
      );
      setMode('archive');
    },
    [streamPhase, backupSrc]
  );

  const handleTryLiveAgain = useCallback(() => {
    setFallbackReason('');
    setStreamPhase('primary');
    setLiveKey((k) => k + 1);
    setMode('live');
  }, []);

  return (
    <div
      className={`w-full ${outerWidth} mx-auto bg-card border border-border rounded-xl shadow-sm overflow-hidden`}
    >
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2 px-3.5 sm:px-4 min-h-11 py-2 bg-muted/40 border-b border-border">
        <span className="relative flex h-2 w-2 shrink-0">
          {effectiveMode === 'live' && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
          )}
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${
              effectiveMode === 'live' ? 'bg-red-600' : 'bg-amber-500'
            }`}
          />
        </span>

        <h2 className="text-foreground font-semibold text-xs sm:text-sm tracking-wide">
          {title}
        </h2>

        {effectiveMode === 'archive' && (
          <span
            className="px-2 py-0.5 rounded-md bg-muted text-muted-foreground text-[11px] font-medium border border-border"
            title={fallbackReason || undefined}
          >
            Archive
          </span>
        )}

        {effectiveMode === 'live' && streamPhase === 'backup' && (
          <span className="px-2 py-0.5 rounded-md bg-muted text-muted-foreground text-[11px] font-medium border border-border">
            Backup
          </span>
        )}

        {effectiveMode === 'archive' && hasLiveSource && (
          <button
            onClick={handleTryLiveAgain}
            className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border bg-card hover:border-brandRed hover:text-brandRed text-foreground text-[11px] sm:text-xs font-medium transition-colors shrink-0"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-3.5 h-3.5"
            >
              <path
                fillRule="evenodd"
                d="M15.312 5.293a1 1 0 0 1 0 1.414l-1.543 1.543A5 5 0 1 1 5 10a1 1 0 1 1 2 0 3 3 0 1 0 5.293-2.121L10.75 9.422a1 1 0 0 1-1.5-1.329l2.75-3.109a1 1 0 0 1 1.312-.69z"
                clipRule="evenodd"
              />
            </svg>
            Try Live Again
          </button>
        )}
      </div>

      <div className="bg-black">
        {loading ? (
          <div className="aspect-video w-full bg-muted flex items-center justify-center">
            <Loader
              size="md"
              className="text-brandRed"
            />
          </div>
        ) : effectiveMode === 'live' ? (
          <Suspense
            fallback={
              <div className="aspect-video w-full bg-muted flex items-center justify-center">
                <Loader
                  size="md"
                  className="text-brandRed"
                />
              </div>
            }
          >
            <VideoJsPlayer
              key={liveKey}
              src={activeSrc}
              title={title}
              onFallback={handleFallback}
            />
          </Suspense>
        ) : (
          <YouTubeArchivePlayer />
        )}
      </div>
    </div>
  );
}
