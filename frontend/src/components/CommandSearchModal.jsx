import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  ArrowRight,
  Newspaper,
  Radio,
  Tv,
  Film,
  Info,
  Home,
  Tag,
  CornerDownLeft,
} from 'lucide-react';
import { API_BASE } from '../config/api';
import { CATEGORIES, CATEGORY_LABELS } from '../utils/categories';

export default function CommandSearchModal({ isOpen, onClose, lang }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const quickLinks = useMemo(
    () => [
      {
        id: 'home',
        to: '/',
        label: lang === 'bn' ? 'হোমপেজ' : 'Home',
        icon: Home,
      },
      {
        id: 'news',
        to: '/news',
        label: lang === 'bn' ? 'সকল সংবাদ' : 'All News',
        icon: Newspaper,
      },
      {
        id: 'live',
        to: '/live',
        label: lang === 'bn' ? 'লাইভ সম্প্রচার' : 'Live Broadcast',
        icon: Tv,
      },
      {
        id: 'video',
        to: '/video',
        label: lang === 'bn' ? 'ভিডিও আর্কাইভ' : 'Video Archive',
        icon: Film,
      },
      {
        id: 'radio',
        to: '/campus-radio',
        label: 'Campus Radio',
        icon: Radio,
      },
      {
        id: 'about',
        to: '/about',
        label: lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About Us',
        icon: Info,
      },
    ],
    [lang]
  );

  // Focus input, reset query, and lock background scroll when opened
  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setResults([]);
    setActiveIndex(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Debounced live article suggestions while typing
  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setSearching(true);
        const res = await fetch(
          `${API_BASE}/api/news/search?q=${encodeURIComponent(trimmed)}&limit=5`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setResults(data.results || []);
        } else {
          setResults([]);
        }
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen]);

  const trimmedQuery = query.trim();

  // Flatten selectable items for keyboard navigation
  const selectableItems = useMemo(() => {
    if (trimmedQuery) {
      const items = [
        {
          key: 'search-all',
          action: () =>
            navigate(`/search?q=${encodeURIComponent(trimmedQuery)}`),
        },
        ...results.map((item) => ({
          key: `article-${item.id}`,
          action: () => navigate(`/news/${item.id}`),
        })),
      ];
      return items;
    }

    return quickLinks.map((link) => ({
      key: `nav-${link.id}`,
      action: () => navigate(link.to),
    }));
  }, [trimmedQuery, results, quickLinks, navigate]);

  useEffect(() => {
    setActiveIndex(0);
  }, [trimmedQuery, results.length]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (selectableItems.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % selectableItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(
          (prev) => (prev - 1 + selectableItems.length) % selectableItems.length
        );
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const target = selectableItems[activeIndex] || selectableItems[0];
        if (target) {
          target.action();
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectableItems, activeIndex, onClose]);

  if (!isOpen) return null;

  const goTo = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 backdrop-blur-xs px-2.5 sm:px-4 pt-3 sm:pt-[12vh]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'bn' ? 'অনুসন্ধান' : 'Command Search'}
    >
      <div
        className="w-full max-w-xl bg-popover text-popover-foreground border border-border rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Search Input */}
        <div className="flex items-center gap-2.5 px-3.5 sm:px-4 py-3 border-b border-border">
          <Search
            size={18}
            className="text-muted-foreground shrink-0"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'bn'
                ? 'সংবাদ খুঁজুন বা পেজে যান...'
                : 'Search news or jump to a page...'
            }
            aria-label={lang === 'bn' ? 'সংবাদ খুঁজুন' : 'Search news'}
            className="flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <X size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="sm:hidden h-8 w-8 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <X size={17} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground bg-muted border border-border rounded"
          >
            ESC
          </button>
        </div>

        {/* Palette Body */}
        <div className="max-h-[70dvh] sm:max-h-[60vh] overflow-y-auto p-2 custom-scrollbar">
          {trimmedQuery ? (
            <div className="space-y-1">
              <button
                type="button"
                onMouseEnter={() => setActiveIndex(0)}
                onClick={() =>
                  goTo(`/search?q=${encodeURIComponent(trimmedQuery)}`)
                }
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-colors ${
                  activeIndex === 0
                    ? 'bg-brandRed/10 text-brandRed font-semibold'
                    : 'text-foreground hover:bg-muted/70'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Search size={15} className="shrink-0" />
                  <span className="truncate">
                    {lang === 'bn'
                      ? `"${trimmedQuery}" অনুসন্ধান করুন`
                      : `Search all news for "${trimmedQuery}"`}
                  </span>
                </span>
                <CornerDownLeft size={14} className="shrink-0 opacity-70" />
              </button>

              {searching && (
                <p className="px-3 py-2 text-xs text-muted-foreground">
                  {lang === 'bn' ? 'খোঁজা হচ্ছে...' : 'Searching...'}
                </p>
              )}

              {results.length > 0 && (
                <div className="pt-1">
                  <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {lang === 'bn' ? 'সংবাদ ফলাফল' : 'Matching News'}
                  </p>
                  {results.map((item, idx) => {
                    const itemIndex = idx + 1;
                    const title =
                      item.title?.[lang] ||
                      item.title?.en ||
                      item.title?.bn ||
                      '';
                    return (
                      <button
                        key={String(item.id)}
                        type="button"
                        onMouseEnter={() => setActiveIndex(itemIndex)}
                        onClick={() => goTo(`/news/${item.id}`)}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-colors ${
                          activeIndex === itemIndex
                            ? 'bg-muted text-brandRed font-semibold'
                            : 'text-foreground hover:bg-muted/70'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Newspaper
                            size={15}
                            className="text-muted-foreground shrink-0"
                          />
                          <span className="truncate">{title}</span>
                        </span>
                        <ArrowRight
                          size={14}
                          className="text-muted-foreground shrink-0"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {lang === 'bn' ? 'দ্রুত নেভিগেশন' : 'Quick Navigation'}
                </p>
                <div className="space-y-0.5">
                  {quickLinks.map((link, idx) => {
                    const Icon = link.icon;
                    const isActive = activeIndex === idx;
                    return (
                      <button
                        key={link.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => goTo(link.to)}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left text-sm transition-colors ${
                          isActive
                            ? 'bg-muted text-brandRed font-semibold'
                            : 'text-foreground hover:bg-muted/70'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon
                            size={15}
                            className={
                              isActive
                                ? 'text-brandRed'
                                : 'text-muted-foreground'
                            }
                          />
                          <span>{link.label}</span>
                        </span>
                        <ArrowRight
                          size={13}
                          className="text-muted-foreground opacity-60"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-border pt-2 px-3 pb-1">
                <p className="py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Tag size={11} />
                  <span>{lang === 'bn' ? 'বিভাগসমূহ' : 'Topics'}</span>
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {CATEGORIES.slice(0, 6).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() =>
                        goTo(`/news?category=${encodeURIComponent(cat)}`)
                      }
                      className="px-2.5 py-1 rounded-full text-xs font-medium bg-muted hover:bg-brandRed hover:text-white text-foreground transition-colors"
                    >
                      {CATEGORY_LABELS[cat][lang]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="hidden sm:flex items-center justify-between px-4 py-2 bg-muted/40 border-t border-border text-[11px] text-muted-foreground">
          <div className="flex items-center gap-3">
            <span>↑↓ {lang === 'bn' ? 'নেভিগেট' : 'Navigate'}</span>
            <span>↵ {lang === 'bn' ? 'নির্বাচন' : 'Select'}</span>
          </div>
          <span>ESC {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}</span>
        </div>
      </div>
    </div>
  );
}
