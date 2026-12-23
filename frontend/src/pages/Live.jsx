import { useState, useMemo } from 'react';
import { Share2 } from 'lucide-react';
import LivePlayer from '../components/LivePlayer';
import LiveViewerBadge from '../components/LiveViewerBadge';
import { useLiveViewers } from '../hooks/useLiveViewers';
import { usePageMeta, SITE_URL } from '../hooks/usePageMeta';

const LIVE_SHARE_URL = 'https://campustv.ac/live';

export default function Live({ lang = 'bn' }) {
  const { count, status } = useLiveViewers();
  const [shareMsg, setShareMsg] = useState('');
  const [streamMode, setStreamMode] = useState('live');

  const liveJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'BroadcastEvent',
      name: 'Campus TV Live Broadcast',
      description:
        'Watch Campus TV live — breaking campus news, university events, and official student broadcasts.',
      isLiveBroadcast: streamMode === 'live',
      url: `${SITE_URL}/live`,
      publisher: { '@id': `${SITE_URL}/#organization` },
    }),
    [streamMode]
  );

  usePageMeta({
    title: lang === 'bn' ? 'লাইভ সম্প্রচার' : 'Live Broadcast',
    description:
      lang === 'bn'
        ? 'ক্যাম্পাস টিভি সরাসরি দেখুন — ব্রেকিং নিউজ, ক্যাম্পাস আপডেট ও বিশেষ অনুষ্ঠান।'
        : 'Watch Campus TV live — breaking news, campus updates, university events, and live streams.',
    path: '/live',
    jsonLd: liveJsonLd,
  });

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Campus TV Live',
          url: LIVE_SHARE_URL,
        });
      } else {
        await navigator.clipboard.writeText(LIVE_SHARE_URL);
      }
      setShareMsg(lang === 'bn' ? 'লিংক কপি হয়েছে' : 'Link copied');
      setTimeout(() => setShareMsg(''), 2000);
    } catch {
      setShareMsg('');
    }
  };

  return (
    <section className="bg-background text-foreground flex flex-col">
      <div className="w-full max-w-6xl mx-auto px-3.5 sm:px-4 py-4 md:py-8 flex flex-col gap-4 md:gap-5 grow">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3.5 sm:gap-4">
          <div className="border-l-4 border-brandRed pl-3.5">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
              {lang === 'bn' ? 'লাইভ সম্প্রচার' : 'Live Broadcast'}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {lang === 'bn'
                ? 'ক্যাম্পাস টিভি সরাসরি দেখুন — ব্রেকিং নিউজ, ক্যাম্পাস আপডেট এবং আরও অনেক কিছু।'
                : 'Watch Campus TV live — breaking news, campus updates, and more.'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LiveViewerBadge
              count={count}
              status={status}
              streamMode={streamMode}
              lang={lang}
            />
            <div className="relative">
              <button
                type="button"
                onClick={handleShare}
                className="h-10 w-10 sm:h-9 sm:w-9 inline-flex items-center justify-center rounded-full border border-border bg-card text-foreground hover:border-brandRed hover:text-brandRed active:scale-95 transition-all shadow-xs"
                aria-label="Share live page"
                title={lang === 'bn' ? 'শেয়ার করুন' : 'Share live page'}
              >
                <Share2 size={15} />
              </button>
              {shareMsg && (
                <span className="absolute right-0 top-full mt-2 whitespace-nowrap rounded-md bg-green-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-lg z-10">
                  {shareMsg}
                </span>
              )}
            </div>
          </div>
        </div>

        <LivePlayer
          title={lang === 'bn' ? 'লাইভ স্ট্রিম' : 'Live Stream'}
          variant="full"
          onModeChange={setStreamMode}
        />

        <p className="text-center text-muted-foreground text-xs pt-1">
          {lang === 'bn'
            ? 'ক্যাম্পাস টিভি লাইভ — অফিসিয়াল সম্প্রচার'
            : 'Campus TV Live — Official Broadcast'}
        </p>
      </div>
    </section>
  );
}