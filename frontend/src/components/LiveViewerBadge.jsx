/**
 * LiveViewerBadge
 *
 * Props:
 *   count      {number}  – current viewer count
 *   status     {string}  – "connecting" | "connected" | "error"
 *   streamMode {string}  – "live" | "archive"
 *   lang       {string}  – "bn" | "en"
 */
export default function LiveViewerBadge({
  count,
  status,
  streamMode = 'live',
  lang = 'bn',
}) {
  if (status === 'connecting') {
    return (
      <span className="h-9 inline-flex items-center gap-2 px-3.5 rounded-full bg-muted border border-border text-muted-foreground text-xs font-medium">
        <span className="h-2 w-2 rounded-full bg-muted-foreground animate-pulse" />
        {lang === 'bn' ? 'সংযুক্ত হচ্ছে…' : 'Connecting…'}
      </span>
    );
  }

  if (status === 'error') {
    return (
      <span className="h-9 inline-flex items-center gap-2 px-3.5 rounded-full bg-muted border border-border text-muted-foreground text-xs font-medium">
        <span className="h-2 w-2 rounded-full bg-muted-foreground" />
        {lang === 'bn' ? 'অফলাইন' : 'Offline'}
      </span>
    );
  }

  const label =
    streamMode === 'archive'
      ? lang === 'bn'
        ? 'আর্কাইভ'
        : 'Archive'
      : lang === 'bn'
        ? 'লাইভ'
        : 'Live';
  const color =
    streamMode === 'archive'
      ? 'text-yellow-600 dark:text-yellow-400'
      : 'text-red-600 dark:text-red-400';
  const dotColor = streamMode === 'archive' ? 'bg-yellow-500' : 'bg-red-500';
  const formattedCount =
    lang === 'bn' ? Number(count || 0).toLocaleString('bn-BD') : count;

  return (
    <span className="h-9 inline-flex items-center gap-2 px-3.5 rounded-full bg-card border border-border text-xs font-medium shadow-xs">
      <span className={`h-2 w-2 rounded-full ${dotColor} animate-pulse shrink-0`} />
      <span className={`font-bold ${color} uppercase tracking-wide`}>
        {label}
      </span>
      <span className="text-foreground/80">
        {lang === 'bn' ? `${formattedCount} জন দেখছেন` : `${formattedCount} watching`}
      </span>
    </span>
  );
}
