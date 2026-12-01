import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import DOMPurify from 'dompurify';
import {
  Calendar,
  Tag,
  ArrowLeft,
  Clock,
  PlayCircle,
  Plus,
  Minus,
  Facebook,
  Share2,
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { API_BASE } from '../config/api';
import Loader from '../components/ui/Loader';
import { pickLang, stripHtml } from '../utils/lang';
import { CATEGORY_LABELS, getCategoryLabel } from '../utils/categories';

/** Reusable card used in both Related and Latest sidebar sections. */
function SidebarNewsCard({
  item,
  lang,
  getYouTubeThumbnail,
  handleImageError,
}) {
  const chips = [...new Set(item.categories || [])];
  return (
    <Link
      to={`/news/${item._id}`}
      className="flex gap-3 p-4 hover:bg-muted transition-colors duration-200 group"
    >
      <div className="shrink-0">
        <img
          src={item.image || getYouTubeThumbnail(item.videoUrl)}
          alt={pickLang(item.title, lang)}
          loading="lazy"
          className="w-20 h-20 object-cover rounded-lg group-hover:brightness-90 transition"
          onError={handleImageError}
        />
      </div>
      <div className="flex-1 min-w-0">
        {chips.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-1">
            {chips.slice(0, 3).map((c) => (
              <span
                key={c}
                className="text-[9px] bg-brandRed/10 text-brandRed border border-brandRed/30 px-1.5 py-0.5 rounded-full font-bold uppercase"
              >
                {CATEGORY_LABELS[c]?.[lang] || c}
              </span>
            ))}
          </div>
        )}
        <h3 className="text-sm font-bold text-foreground leading-snug line-clamp-3 group-hover:text-brandRed transition-colors">
          {pickLang(item.title, lang)}
        </h3>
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

  useEffect(() => {
    const fetchSingleNews = async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);
      try {
        const res = await fetch(`${API_BASE}/api/news/${id}`, {
          signal: controller.signal,
        });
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
          if (sidebarRes.ok) {
            const sidebarJson = await sidebarRes.json();
            setSidebarData({
              related: sidebarJson.related || [],
              latest: sidebarJson.latest || [],
            });
          } else {
            // Fallback: just load latest
            const latestRes = await fetch(
              `${API_BASE}/api/news?limit=6&summary=1`,
              { signal: controller.signal }
            );
            const latestData = await latestRes.json();
            setSidebarData({
              related: [],
              latest: latestData.filter((item) => item._id !== id).slice(0, 6),
            });
          }
        } catch {
          // Fallback if sidebar endpoint not yet deployed
          const latestRes = await fetch(
            `${API_BASE}/api/news?limit=7&summary=1`,
            { signal: controller.signal }
          );
          const latestData = await latestRes.json();
          setSidebarData({
            related: [],
            latest: latestData.filter((item) => item._id !== id).slice(0, 6),
          });
        }
      } catch (err) {
        console.error('Error fetching details:', err);
      } finally {
        clearTimeout(timeoutId);
        setLoading(false);
      }
    };

    fetchSingleNews();
  }, [id]);

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader
          size="lg"
          className="text-brandRed"
        />
      </div>
    );

  if (!news) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-muted-foreground mb-4">
          {lang === 'bn'
            ? 'দুঃখিত, খবরটি পাওয়া যায়নি!'
            : 'Sorry, news not found!'}
        </h2>
        <button
          onClick={() => navigate('/')}
          className="bg-brandRed text-white px-6 py-2.5 rounded-lg font-bold shadow-sm hover:bg-red-700 transition-colors"
        >
          {lang === 'bn' ? 'হোমপেজে ফিরে যান' : 'Back to Home'}
        </button>
      </div>
    );
  }

  const formattedDate = new Date(news.createdAt).toLocaleDateString(
    lang === 'bn' ? 'bn-BD' : 'en-US',
    {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }
  );

  const formattedTime = new Date(news.createdAt).toLocaleTimeString(
    lang === 'bn' ? 'bn-BD' : 'en-US',
    {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }
  );

  const handleImageError = (e) => {
    e.target.src = '/logo.png';
  };

  const getYouTubeThumbnail = (videoUrl) => {
    if (videoUrl && videoUrl.trim()) {
      return `https://i.ytimg.com/vi/${videoUrl}/hqdefault.jpg`;
    }
    return '/logo.png';
  };

  const increaseFontSize = () => {
    setFontSize((prev) => Math.min(prev + 2, 32));
  };

  const decreaseFontSize = () => {
    setFontSize((prev) => Math.max(prev - 2, 12));
  };

  const shareOnFacebook = () => {
    const url = window.location.href;
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      '_blank'
    );
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const shareOnWhatsApp = () => {
    const url = window.location.href;
    const titleText = pickLang(news.title, lang) || '';
    const encodedTitle = encodeURIComponent(titleText);
    const encodedUrl = encodeURIComponent(url);
    window.open(`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`, '_blank');
  };

  const handleShare = async () => {
    const titleText = pickLang(news.title, lang);
    const subtitleText = pickLang(news.subtitle, lang);
    const descText = stripHtml(pickLang(news.description, lang));
    if (navigator.share) {
      try {
        await navigator.share({
          title: titleText,
          text: subtitleText || descText.substring(0, 100),
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share cancelled or failed:', err);
      }
    } else {
      copyLink();
    }
  };

  return (
    <div className="max-w-7xl mx-auto mt-2 mb-10">
      <div className="mb-4">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-brandRed font-semibold transition-colors px-3 py-1.5 rounded-lg border border-border bg-card shadow-xs"
        >
          <ArrowLeft size={16} /> {lang === 'bn' ? 'ফিরে যান' : 'Back'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-card text-card-foreground shadow-sm rounded-xl overflow-hidden border border-border">
            <div className="p-5 md:p-8">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-5 text-xs sm:text-sm text-muted-foreground font-medium border-b border-border pb-4">
                <div className="flex items-center gap-1.5">
                  <Calendar
                    size={15}
                    className="text-brandRed"
                  />
                  <span>{formattedDate}</span>
                </div>
                <div className="flex items-center gap-1.5 sm:border-l sm:pl-5 border-border">
                  <Clock
                    size={15}
                    className="text-brandRed"
                  />
                  <span>{formattedTime}</span>
                </div>
                {news.videoUrl && (
                  <div className="flex items-center gap-1.5 sm:border-l sm:pl-5 border-border text-primary">
                    <PlayCircle size={15} />
                    <span className="uppercase text-[11px] font-bold tracking-wider">
                      {news.isLive ? 'Live Stream' : 'Video Content'}
                    </span>
                  </div>
                )}
              </div>

              {news.category && (
                <span className="inline-block bg-brandRed/10 text-brandRed border border-brandRed/25 px-2.5 py-0.5 rounded-md text-xs font-bold mb-3">
                  {getCategoryLabel(news.category, lang)}
                </span>
              )}

              <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-4 leading-snug">
                {pickLang(news.title, lang)}
              </h1>

              {pickLang(news.subtitle, lang) && (
                <h2 className="text-base md:text-lg font-medium text-muted-foreground mb-6 leading-relaxed">
                  {pickLang(news.subtitle, lang)}
                </h2>
              )}

              <div className="flex flex-wrap items-center gap-2.5 mb-6 pb-5 border-b border-border">
                <span className="text-xs sm:text-sm font-semibold text-muted-foreground mr-1">
                  {lang === 'bn' ? 'শেয়ার করুন:' : 'Share:'}
                </span>
                <button
                  onClick={shareOnFacebook}
                  className="h-9 inline-flex items-center gap-2 bg-[#1877F2] text-white px-3.5 rounded-lg hover:opacity-90 transition font-semibold text-xs sm:text-sm"
                  aria-label="Share on Facebook"
                >
                  <Facebook size={15} />
                  <span className="hidden sm:inline">Facebook</span>
                </button>
                <button
                  onClick={shareOnWhatsApp}
                  className="h-9 inline-flex items-center gap-2 bg-[#25D366] text-white px-3.5 rounded-lg hover:opacity-90 transition font-semibold text-xs sm:text-sm"
                  aria-label="Share on WhatsApp"
                >
                  <FaWhatsapp size={15} />
                  <span className="hidden sm:inline">WhatsApp</span>
                </button>
                <button
                  onClick={handleShare}
                  className="h-9 inline-flex items-center gap-2 bg-muted text-foreground border border-border hover:border-brandRed hover:text-brandRed px-3.5 rounded-lg transition font-semibold text-xs sm:text-sm"
                  aria-label="Share"
                >
                  <Share2 size={15} />
                  <span className="hidden sm:inline">
                    {lang === 'bn' ? 'শেয়ার' : 'Share'}
                  </span>
                </button>
                {copied && (
                  <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                    {lang === 'bn' ? 'লিঙ্ক কপি হয়েছে!' : 'Link copied!'}
                  </span>
                )}
              </div>

              <div className="mb-8">
                {news.videoUrl ? (
                  <div className="aspect-video w-full bg-black rounded-lg overflow-hidden">
                    <iframe
                      className="w-full h-full"
                      src={`https://www.youtube.com/embed/${news.videoUrl}?autoplay=0`}
                      title="YouTube video player"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                ) : (
                  <>
                    <img
                      src={news.image}
                      alt={pickLang(news.title, lang)}
                      className="w-full h-auto object-cover rounded-lg"
                      onError={handleImageError}
                    />
                    {news.imageCaption && (
                      <p className="text-sm text-muted-foreground italic mt-2 text-center">
                        {news.imageCaption}
                      </p>
                    )}
                  </>
                )}
              </div>

              <div className="flex items-center justify-between mb-8 pb-4 border-b border-border">
                <div>
                  {news.reporterName && (
                    <p className="text-sm font-bold text-foreground">
                      <span className="text-muted-foreground">
                        {lang === 'bn' ? 'প্রতিবেদক:' : 'Reporter:'}
                      </span>{' '}
                      {news.reporterName}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-muted-foreground">
                    {lang === 'bn' ? 'ফন্ট সাইজ:' : 'Font Size:'}
                  </span>
                  <button
                    onClick={decreaseFontSize}
                    className="p-2 bg-muted hover:bg-muted-foreground/20 rounded-full transition"
                    aria-label="Decrease font size"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="text-sm font-bold w-8 text-center">
                    {fontSize}
                  </span>
                  <button
                    onClick={increaseFontSize}
                    className="p-2 bg-muted hover:bg-muted-foreground/20 rounded-full transition"
                    aria-label="Increase font size"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <div className="text-foreground leading-relaxed">
                <div
                  className="article-body"
                  style={{ fontSize: `${fontSize}px` }}
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(pickLang(news.description, lang) || ''),
                  }}
                />
                {news.secondaryImage && (
                  <div className="my-6">
                    <img
                      src={news.secondaryImage}
                      alt="Secondary illustration"
                      loading="lazy"
                      className="w-full h-auto object-cover rounded-lg shadow-lg border border-border"
                      onError={handleImageError}
                    />
                  </div>
                )}
              </div>

              {/* Category tags at bottom of article */}
              {(news.categories || []).length > 0 && (
                <div className="mt-8 pt-6 border-t border-border flex flex-wrap items-center gap-2">
                  <Tag
                    size={14}
                    className="text-muted-foreground shrink-0"
                  />
                  {news.categories.map((cat) => (
                    <span
                      key={cat}
                      className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-muted text-muted-foreground border border-border hover:border-brandRed hover:text-brandRed transition-colors"
                    >
                      {CATEGORY_LABELS[cat]?.[lang] || cat}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-20">
            <div className="bg-card text-card-foreground shadow-sm rounded-xl overflow-hidden border border-border">
              {/* Related News section */}
              {sidebarData.related.length > 0 && (
                <div>
                  <div className="bg-muted border-b border-border px-4 py-3 flex items-center gap-2">
                    <span className="h-4 w-1 bg-brandRed rounded-full shrink-0" />
                    <h2 className="text-sm font-bold uppercase tracking-wide text-foreground">
                      {lang === 'bn' ? 'সম্পর্কিত সংবাদ' : 'Related News'}
                    </h2>
                  </div>
                  <div className="divide-y divide-border max-h-[60vh] overflow-y-auto custom-scrollbar">
                    {sidebarData.related.map((item) => (
                      <SidebarNewsCard
                        key={item._id}
                        item={item}
                        lang={lang}
                        getYouTubeThumbnail={getYouTubeThumbnail}
                        handleImageError={handleImageError}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Latest News section */}
              <div>
                <div className="bg-muted border-y border-border first:border-t-0 px-4 py-3 flex items-center gap-2">
                  <span className="h-4 w-1 bg-brandRed rounded-full shrink-0" />
                  <h2 className="text-sm font-bold uppercase tracking-wide text-foreground">
                    {lang === 'bn' ? 'সর্বশেষ সংবাদ' : 'Latest News'}
                  </h2>
                </div>
                <div className="divide-y divide-border max-h-[60vh] overflow-y-auto custom-scrollbar">
                  {sidebarData.latest.length > 0 ? (
                    sidebarData.latest.map((item) => (
                      <SidebarNewsCard
                        key={item._id}
                        item={item}
                        lang={lang}
                        getYouTubeThumbnail={getYouTubeThumbnail}
                        handleImageError={handleImageError}
                      />
                    ))
                  ) : (
                    <div className="p-4 text-center text-muted-foreground">
                      {lang === 'bn' ? 'কোনো খবর নেই' : 'No news available'}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
