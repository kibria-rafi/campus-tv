import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import DOMPurify from 'dompurify';
import {
  ArrowLeft,
  ChevronRight,
  PlayCircle,
  Link2,
  Check,
  Share2,
  Printer,
  Tag,
  User,
} from 'lucide-react';
import { FaFacebookF, FaWhatsapp } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { API_BASE } from '../config/api';
import { pickLang, stripHtml } from '../utils/lang';
import {
  CATEGORY_LABELS,
  getCategoryLabel,
  getCategoryKey,
  formatDate,
  estimateReadTime,
} from '../utils/categories';

function ArticleSkeleton() {
  return (
    <div className="max-w-7xl mx-auto animate-pulse space-y-6">
      <div className="h-4 w-48 bg-muted rounded" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-8 space-y-5">
          <div className="h-4 w-24 bg-muted rounded" />
          <div className="space-y-2.5">
            <div className="h-8 w-full bg-muted rounded" />
            <div className="h-8 w-5/6 bg-muted rounded" />
          </div>
          <div className="h-5 w-3/4 bg-muted rounded" />
          <div className="h-14 w-full bg-muted/70 rounded-lg" />
          <div className="aspect-video w-full bg-muted rounded-xl" />
          <div className="space-y-3 pt-2">
            <div className="h-4 w-full bg-muted rounded" />
            <div className="h-4 w-full bg-muted rounded" />
            <div className="h-4 w-11/12 bg-muted rounded" />
            <div className="h-4 w-4/5 bg-muted rounded" />
          </div>
        </div>
        <div className="lg:col-span-4 space-y-4">
          <div className="h-5 w-32 bg-muted rounded" />
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="flex items-start gap-3 py-3 border-b border-border"
            >
              <div className="flex-1 space-y-2">
                <div className="h-3 w-16 bg-muted rounded" />
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-2/3 bg-muted rounded" />
              </div>
              <div className="w-24 aspect-16/10 bg-muted rounded-lg shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ShareActions({
  lang,
  copied,
  onFacebook,
  onWhatsApp,
  onX,
  onCopy,
  onNativeShare,
  showPrint = false,
}) {
  const iconBtnCls =
    'h-8 w-8 inline-flex items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors';

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={onFacebook}
        className={`${iconBtnCls} hover:text-[#1877F2] hover:border-[#1877F2]/40 hover:bg-[#1877F2]/10`}
        aria-label="Share on Facebook"
        title="Facebook"
      >
        <FaFacebookF size={13} />
      </button>

      <button
        type="button"
        onClick={onWhatsApp}
        className={`${iconBtnCls} hover:text-[#25D366] hover:border-[#25D366]/40 hover:bg-[#25D366]/10`}
        aria-label="Share on WhatsApp"
        title="WhatsApp"
      >
        <FaWhatsapp size={14} />
      </button>

      <button
        type="button"
        onClick={onX}
        className={`${iconBtnCls} hover:text-foreground hover:border-foreground/30 hover:bg-muted`}
        aria-label="Share on X"
        title="X"
      >
        <FaXTwitter size={13} />
      </button>

      <button
        type="button"
        onClick={onCopy}
        className={`${iconBtnCls} ${
          copied
            ? 'text-emerald-600 dark:text-emerald-400 border-emerald-500/40 bg-emerald-500/10'
            : 'hover:text-foreground hover:border-foreground/30 hover:bg-muted'
        }`}
        aria-label={lang === 'bn' ? 'লিঙ্ক কপি করুন' : 'Copy link'}
        title={lang === 'bn' ? 'লিঙ্ক কপি করুন' : 'Copy link'}
      >
        {copied ? <Check size={14} /> : <Link2 size={14} />}
      </button>

      {typeof navigator !== 'undefined' && navigator.share && (
        <button
          type="button"
          onClick={onNativeShare}
          className={`${iconBtnCls} hover:text-brandRed hover:border-brandRed/40 hover:bg-brandRed/10`}
          aria-label={lang === 'bn' ? 'শেয়ার করুন' : 'Share'}
          title={lang === 'bn' ? 'শেয়ার করুন' : 'Share'}
        >
          <Share2 size={14} />
        </button>
      )}

      {showPrint && (
        <button
          type="button"
          onClick={() => window.print()}
          className={`${iconBtnCls} hidden sm:inline-flex hover:text-foreground hover:border-foreground/30 hover:bg-muted`}
          aria-label={lang === 'bn' ? 'প্রিন্ট করুন' : 'Print article'}
          title={lang === 'bn' ? 'প্রিন্ট করুন' : 'Print'}
        >
          <Printer size={14} />
        </button>
      )}
    </div>
  );
}

/** Related story horizontal item with 16:10 thumbnail */
function RelatedStoryItem({
  item,
  lang,
  getYouTubeThumbnail,
  handleImageError,
}) {
  const categoryLabel = item.category
    ? getCategoryLabel(item.category, lang)
    : item.categories?.[0]
      ? CATEGORY_LABELS[item.categories[0]]?.[lang] || item.categories[0]
      : '';

  return (
    <Link
      to={`/news/${item._id}`}
      className="group py-3.5 first:pt-1 last:pb-0 flex items-start gap-3.5"
    >
      <div className="flex-1 min-w-0 space-y-1">
        {categoryLabel && (
          <span className="text-[11px] font-bold text-brandRed block">
            {categoryLabel}
          </span>
        )}
        <h3 className="text-sm font-bold text-foreground leading-snug line-clamp-2 group-hover:text-brandRed transition-colors">
          {pickLang(item.title, lang)}
        </h3>
        {item.createdAt && (
          <time className="text-[11px] text-muted-foreground block">
            {formatDate(item.createdAt, lang)}
          </time>
        )}
      </div>

      <div className="w-24 aspect-16/10 rounded-lg overflow-hidden bg-muted border border-border/50 shrink-0">
        <img
          src={item.image || getYouTubeThumbnail(item.videoUrl)}
          alt={pickLang(item.title, lang)}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={handleImageError}
        />
      </div>
    </Link>
  );
}

/** Numbered editorial item for Latest News rail */
function RankedLatestItem({ item, index, lang }) {
  const rank =
    lang === 'bn'
      ? String(index + 1)
          .padStart(2, '0')
          .replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])
      : String(index + 1).padStart(2, '0');

  const categoryLabel = item.category
    ? getCategoryLabel(item.category, lang)
    : item.categories?.[0]
      ? CATEGORY_LABELS[item.categories[0]]?.[lang] || item.categories[0]
      : '';

  return (
    <Link
      to={`/news/${item._id}`}
      className="group py-3.5 first:pt-1 last:pb-0 flex items-start gap-3"
    >
      <span className="text-lg font-bold leading-none tabular-nums text-muted-foreground/40 group-hover:text-brandRed transition-colors pt-0.5 shrink-0 w-7">
        {rank}
      </span>
      <div className="flex-1 min-w-0 space-y-1">
        <h3 className="text-sm font-bold text-foreground leading-snug line-clamp-2 group-hover:text-brandRed transition-colors">
          {pickLang(item.title, lang)}
        </h3>
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          {categoryLabel && (
            <span className="font-semibold text-foreground/70">
              {categoryLabel}
            </span>
          )}
          {categoryLabel && item.createdAt && (
            <span className="opacity-50">·</span>
          )}
          {item.createdAt && <time>{formatDate(item.createdAt, lang)}</time>}
        </div>
      </div>
    </Link>
  );
}

export default function NewsDetails({ lang }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [news, setNews] = useState(null);
  const [sidebarData, setSidebarData] = useState({
    related: [],
    latest: [],
  });
  const [loading, setLoading] = useState(true);
  const [fontSize, setFontSize] = useState(18);
  const [copied, setCopied] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  // Subtle reading progress indicator
  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      setReadProgress(pct);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    const fetchSingleNews = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/news/${id}`, {
          signal: controller.signal,
        });
        if (cancelled) return;

        if (res.ok) {
          const selectedNews = await res.json();
          setNews(selectedNews);
        } else {
          setNews(null);
        }

        // Fetch sidebar data from dedicated endpoint
        try {
          const sidebarRes = await fetch(
            `${API_BASE}/api/news/sidebar/${id}?related=5&latest=6`,
            { signal: controller.signal }
          );
          if (cancelled) return;

          if (sidebarRes.ok) {
            const sidebarJson = await sidebarRes.json();
            setSidebarData({
              related: sidebarJson.related || [],
              latest: sidebarJson.latest || [],
            });
          } else {
            const latestRes = await fetch(
              `${API_BASE}/api/news?limit=7&summary=1`,
              { signal: controller.signal }
            );
            const latestData = await latestRes.json();
            if (!cancelled) {
              setSidebarData({
                related: [],
                latest: (Array.isArray(latestData) ? latestData : [])
                  .filter((item) => item._id !== id)
                  .slice(0, 6),
              });
            }
          }
        } catch {
          if (cancelled) return;
          try {
            const latestRes = await fetch(
              `${API_BASE}/api/news?limit=7&summary=1`,
              { signal: controller.signal }
            );
            const latestData = await latestRes.json();
            if (!cancelled) {
              setSidebarData({
                related: [],
                latest: (Array.isArray(latestData) ? latestData : [])
                  .filter((item) => item._id !== id)
                  .slice(0, 6),
              });
            }
          } catch {
            // Ignore secondary fallback error
          }
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error fetching details:', err);
        }
      } finally {
        clearTimeout(timeoutId);
        if (!cancelled) setLoading(false);
      }
    };

    fetchSingleNews();

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [id]);

  const descriptionHtml = useMemo(
    () => (news ? pickLang(news.description, lang) || '' : ''),
    [news, lang]
  );

  const sanitizedDescription = useMemo(
    () => DOMPurify.sanitize(descriptionHtml),
    [descriptionHtml]
  );

  const readTimeLabel = useMemo(
    () => estimateReadTime(descriptionHtml, lang),
    [descriptionHtml, lang]
  );

  if (loading) {
    return <ArticleSkeleton />;
  }

  if (!news) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 px-4">
        <h2 className="text-2xl font-bold text-foreground mb-2">
          {lang === 'bn'
            ? 'দুঃখিত, সংবাদটি পাওয়া যায়নি'
            : 'Story Not Found'}
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          {lang === 'bn'
            ? 'সংবাদটি সরিয়ে ফেলা হয়েছে অথবা লিঙ্কটি সঠিক নয়।'
            : 'This article may have been removed or the link is incorrect.'}
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/news')}
            className="bg-brandRed text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-red-700 transition-colors"
          >
            {lang === 'bn' ? 'সকল সংবাদে যান' : 'Browse All News'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="border border-border bg-card text-foreground px-5 py-2.5 rounded-lg font-semibold text-sm hover:border-brandRed hover:text-brandRed transition-colors"
          >
            {lang === 'bn' ? 'হোমপেজ' : 'Home'}
          </button>
        </div>
      </div>
    );
  }

  const formattedDate = formatDate(news.createdAt, lang, 'long');
  const formattedTime = news.createdAt
    ? new Date(news.createdAt).toLocaleTimeString(
        lang === 'bn' ? 'bn-BD' : 'en-US',
        {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }
      )
    : '';

  const primaryCategoryLabel = news.category
    ? getCategoryLabel(news.category, lang)
    : news.categories?.[0]
      ? CATEGORY_LABELS[news.categories[0]]?.[lang] || news.categories[0]
      : '';
  const primaryCategoryKey =
    getCategoryKey(news.category) || news.categories?.[0] || null;

  const reporterDisplay =
    (news.reporterName || '').trim() ||
    (lang === 'bn' ? 'ক্যাম্পাস টিভি ডেস্ক' : 'Campus TV Desk');

  const handleImageError = (e) => {
    e.target.src = '/logo.png';
    e.target.onerror = null;
  };

  const getYouTubeThumbnail = (videoUrl) => {
    if (videoUrl && videoUrl.trim()) {
      return `https://i.ytimg.com/vi/${videoUrl}/hqdefault.jpg`;
    }
    return '/logo.png';
  };

  const increaseFontSize = () => setFontSize((prev) => Math.min(prev + 2, 26));
  const decreaseFontSize = () => setFontSize((prev) => Math.max(prev - 2, 14));

  const shareOnFacebook = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const shareOnWhatsApp = () => {
    const titleText = pickLang(news.title, lang) || '';
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${titleText} ${window.location.href}`)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const shareOnX = () => {
    const titleText = pickLang(news.title, lang) || '';
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(titleText)}&url=${encodeURIComponent(window.location.href)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleNativeShare = async () => {
    const titleText = pickLang(news.title, lang);
    const subtitleText = pickLang(news.subtitle, lang);
    const descText = stripHtml(descriptionHtml);
    if (navigator.share) {
      try {
        await navigator.share({
          title: titleText,
          text: subtitleText || descText.substring(0, 120),
          url: window.location.href,
        });
      } catch {
        // User cancelled native share
      }
    } else {
      copyLink();
    }
  };

  const uniqueCategories = [...new Set(news.categories || [])];

  return (
    <>
      {/* Subtle scroll reading progress bar */}
      <div
        aria-hidden="true"
        className="no-print fixed top-14 md:top-16 left-0 right-0 h-[2.5px] z-40 bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-brandRed transition-[width] duration-75 ease-out"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <div className="max-w-7xl mx-auto pb-8">
        {/* Editorial Breadcrumb + Back */}
        <div className="no-print flex items-center justify-between gap-4 mb-6 pb-3 border-b border-border text-xs sm:text-sm">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-muted-foreground min-w-0"
          >
            <Link
              to="/"
              className="hover:text-foreground transition-colors shrink-0"
            >
              {lang === 'bn' ? 'হোম' : 'Home'}
            </Link>
            <ChevronRight size={13} className="shrink-0 opacity-60" />
            <Link
              to="/news"
              className="hover:text-foreground transition-colors shrink-0"
            >
              {lang === 'bn' ? 'সংবাদ' : 'News'}
            </Link>
            {primaryCategoryLabel && (
              <>
                <ChevronRight size={13} className="shrink-0 opacity-60" />
                {primaryCategoryKey ? (
                  <Link
                    to={`/news?category=${encodeURIComponent(primaryCategoryKey)}`}
                    className="text-brandRed font-semibold hover:underline truncate"
                  >
                    {primaryCategoryLabel}
                  </Link>
                ) : (
                  <span className="text-brandRed font-semibold truncate">
                    {primaryCategoryLabel}
                  </span>
                )}
              </>
            )}
          </nav>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors shrink-0"
          >
            <ArrowLeft size={14} />
            <span>{lang === 'bn' ? 'ফিরে যান' : 'Back'}</span>
          </button>
        </div>

        {/* 12-Column Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Main Article Column */}
          <article className="lg:col-span-8 min-w-0">
            {/* Editorial Kicker */}
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              {primaryCategoryLabel &&
                (primaryCategoryKey ? (
                  <Link
                    to={`/news?category=${encodeURIComponent(primaryCategoryKey)}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brandRed hover:underline"
                  >
                    <span className="h-2 w-2 rounded-full bg-brandRed" />
                    <span>{primaryCategoryLabel}</span>
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brandRed">
                    <span className="h-2 w-2 rounded-full bg-brandRed" />
                    <span>{primaryCategoryLabel}</span>
                  </span>
                ))}

              {news.videoUrl && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted border border-border text-[11px] font-semibold text-foreground">
                  <PlayCircle size={12} className="text-brandRed" />
                  <span>{news.isLive ? 'Live' : 'Video'}</span>
                </span>
              )}
            </div>

            {/* Authoritative Headline */}
            <h1 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold text-foreground leading-[1.28] tracking-tight">
              {pickLang(news.title, lang)}
            </h1>

            {/* Standfirst / Deck */}
            {pickLang(news.subtitle, lang) && (
              <p className="mt-3.5 text-base sm:text-lg text-muted-foreground leading-relaxed">
                {pickLang(news.subtitle, lang)}
              </p>
            )}

            {/* Unified Byline + Typography & Share Bar */}
            <div className="my-6 py-3.5 border-y border-border flex flex-wrap items-center justify-between gap-4">
              {/* Byline */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-9 w-9 rounded-full bg-muted border border-border flex items-center justify-center text-muted-foreground shrink-0">
                  <User size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground leading-tight truncate">
                    {reporterDisplay}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted-foreground mt-0.5">
                    {formattedDate && <time>{formattedDate}</time>}
                    {formattedTime && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{formattedTime}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{readTimeLabel}</span>
                  </div>
                </div>
              </div>

              {/* Font size + Share controls */}
              <div className="no-print flex flex-wrap items-center gap-2.5">
                <div
                  className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-0.5"
                  role="group"
                  aria-label={lang === 'bn' ? 'ফন্ট সাইজ' : 'Text size'}
                >
                  <button
                    type="button"
                    onClick={decreaseFontSize}
                    disabled={fontSize <= 14}
                    aria-label="Decrease font size"
                    title={lang === 'bn' ? 'ফন্ট ছোট করুন' : 'Smaller text'}
                    className="h-7 px-2 rounded-md text-xs font-bold text-foreground hover:bg-card disabled:opacity-35 transition-colors"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    onClick={increaseFontSize}
                    disabled={fontSize >= 26}
                    aria-label="Increase font size"
                    title={lang === 'bn' ? 'ফন্ট বড় করুন' : 'Larger text'}
                    className="h-7 px-2 rounded-md text-xs font-bold text-foreground hover:bg-card disabled:opacity-35 transition-colors"
                  >
                    A+
                  </button>
                </div>

                <ShareActions
                  lang={lang}
                  copied={copied}
                  onFacebook={shareOnFacebook}
                  onWhatsApp={shareOnWhatsApp}
                  onX={shareOnX}
                  onCopy={copyLink}
                  onNativeShare={handleNativeShare}
                  showPrint
                />

                {copied && (
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {lang === 'bn' ? 'কপি হয়েছে' : 'Copied'}
                  </span>
                )}
              </div>
            </div>

            {/* Hero Media */}
            <figure className="mb-8">
              {news.videoUrl ? (
                <div className="aspect-video w-full bg-black rounded-xl overflow-hidden border border-border/60">
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${news.videoUrl}?autoplay=0`}
                    title={pickLang(news.title, lang) || 'Video'}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="overflow-hidden rounded-xl bg-muted border border-border/60">
                  <img
                    src={news.image || '/logo.png'}
                    alt={pickLang(news.title, lang)}
                    className="w-full h-auto max-h-[540px] object-cover"
                    onError={handleImageError}
                  />
                </div>
              )}

              {news.imageCaption && !news.videoUrl && (
                <figcaption className="mt-2.5 pl-3 border-l-2 border-border text-xs sm:text-sm text-muted-foreground">
                  {news.imageCaption}
                </figcaption>
              )}
            </figure>

            {/* Editorial Prose Body */}
            <div className="max-w-[72ch]">
              <div
                className="article-body"
                style={{ fontSize: `${fontSize}px` }}
                dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
              />

              {news.secondaryImage && (
                <figure className="my-8">
                  <div className="overflow-hidden rounded-xl bg-muted border border-border/60">
                    <img
                      src={news.secondaryImage}
                      alt={pickLang(news.title, lang)}
                      loading="lazy"
                      className="w-full h-auto object-cover"
                      onError={handleImageError}
                    />
                  </div>
                </figure>
              )}
            </div>

            {/* Article Footer: Topics & Bottom Share */}
            <footer className="mt-10 pt-6 border-t border-border space-y-5">
              {uniqueCategories.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground mr-1">
                    <Tag size={13} />
                    <span>{lang === 'bn' ? 'ট্যাগ:' : 'Topics:'}</span>
                  </span>
                  {uniqueCategories.map((cat) => (
                    <Link
                      key={cat}
                      to={`/news?category=${encodeURIComponent(cat)}`}
                      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-muted/60 text-foreground border border-border hover:border-brandRed hover:text-brandRed transition-colors"
                    >
                      {CATEGORY_LABELS[cat]?.[lang] || cat}
                    </Link>
                  ))}
                </div>
              )}

              <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/40 border border-border px-4 py-3">
                <span className="text-xs sm:text-sm font-semibold text-foreground">
                  {lang === 'bn'
                    ? 'সংবাদটি শেয়ার করুন'
                    : 'Share this story'}
                </span>
                <div className="flex items-center gap-2">
                  {copied && (
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {lang === 'bn' ? 'কপি হয়েছে' : 'Copied'}
                    </span>
                  )}
                  <ShareActions
                    lang={lang}
                    copied={copied}
                    onFacebook={shareOnFacebook}
                    onWhatsApp={shareOnWhatsApp}
                    onX={shareOnX}
                    onCopy={copyLink}
                    onNativeShare={handleNativeShare}
                  />
                </div>
              </div>
            </footer>
          </article>

          {/* Editorial Sidebar */}
          <aside className="no-print lg:col-span-4 lg:border-l lg:border-border lg:pl-8">
            <div className="lg:sticky lg:top-20 space-y-8">
              {/* Related Stories */}
              {sidebarData.related.length > 0 && (
                <section>
                  <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-border">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-foreground border-l-3 border-brandRed pl-2.5">
                      {lang === 'bn' ? 'সম্পর্কিত সংবাদ' : 'Related Stories'}
                    </h2>
                  </div>
                  <div className="divide-y divide-border">
                    {sidebarData.related.map((item) => (
                      <RelatedStoryItem
                        key={item._id}
                        item={item}
                        lang={lang}
                        getYouTubeThumbnail={getYouTubeThumbnail}
                        handleImageError={handleImageError}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Ranked Latest News */}
              <section>
                <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-border">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-foreground border-l-3 border-brandRed pl-2.5">
                    {lang === 'bn' ? 'সর্বশেষ সংবাদ' : 'Latest News'}
                  </h2>
                  <Link
                    to="/news"
                    className="text-xs font-semibold text-brandRed hover:underline"
                  >
                    {lang === 'bn' ? 'সবগুলো' : 'All'}
                  </Link>
                </div>

                {sidebarData.latest.length > 0 ? (
                  <div className="divide-y divide-border">
                    {sidebarData.latest.map((item, idx) => (
                      <RankedLatestItem
                        key={item._id}
                        item={item}
                        index={idx}
                        lang={lang}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="py-4 text-sm text-muted-foreground">
                    {lang === 'bn' ? 'কোনো সংবাদ নেই' : 'No news available'}
                  </p>
                )}
              </section>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
