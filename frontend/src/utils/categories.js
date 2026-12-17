import { pickLang } from './lang';

export const CATEGORIES = [
  'Features',
  'Culture',
  'Education',
  'Amar Campus',
  'Opinion',
  'Campus',
  'Admission',
  'Career',
  'Event',
];

export const CATEGORY_LABELS = {
  Features: { bn: 'ফিচার', en: 'Features' },
  Culture: { bn: 'সংস্কৃতি', en: 'Culture' },
  Education: { bn: 'শিক্ষা', en: 'Education' },
  'Amar Campus': { bn: 'আমার ক্যাম্পাস', en: 'Amar Campus' },
  Opinion: { bn: 'অপিনিয়ন', en: 'Opinion' },
  Campus: { bn: 'ক্যাম্পাস', en: 'Campus' },
  Admission: { bn: 'ভর্তি', en: 'Admission' },
  Career: { bn: 'ক্যারিয়ার', en: 'Career' },
  Event: { bn: 'ইভেন্ট', en: 'Event' },
  // Common editorial / wire categories normalized for consistent script display
  Desh: { bn: 'দেশ', en: 'National' },
  National: { bn: 'জাতীয়', en: 'National' },
  Bangladesh: { bn: 'বাংলাদেশ', en: 'Bangladesh' },
  International: { bn: 'আন্তর্জাতিক', en: 'International' },
  World: { bn: 'বিশ্ব', en: 'World' },
  Politics: { bn: 'রাজনীতি', en: 'Politics' },
  Sports: { bn: 'খেলা', en: 'Sports' },
  Tech: { bn: 'প্রযুক্তি', en: 'Tech' },
  Technology: { bn: 'প্রযুক্তি', en: 'Technology' },
  Entertainment: { bn: 'বিনোদন', en: 'Entertainment' },
};

const NORMALIZED_LOOKUP = Object.entries(CATEGORY_LABELS).reduce(
  (acc, [key, value]) => {
    acc[key.toLowerCase()] = value;
    return acc;
  },
  {}
);

/**
 * Resolve a category string or bilingual { bn, en } object to a clean display label.
 * Normalizes unlocalized uppercase tags (e.g. "DESH") into the active language.
 */
export function getCategoryLabel(category, lang = 'bn') {
  if (!category) return '';

  if (typeof category === 'string') {
    const mapped = NORMALIZED_LOOKUP[category.trim().toLowerCase()];
    return mapped ? mapped[lang] || mapped.en : category.trim();
  }

  const preferred = lang === 'bn' ? category.bn : category.en;
  if (preferred && typeof preferred === 'string' && preferred.trim()) {
    const mapped = NORMALIZED_LOOKUP[preferred.trim().toLowerCase()];
    return mapped ? mapped[lang] || preferred.trim() : preferred.trim();
  }

  const fallback = pickLang(category, lang);
  if (!fallback) return '';
  const mappedFallback = NORMALIZED_LOOKUP[fallback.trim().toLowerCase()];
  return mappedFallback ? mappedFallback[lang] || fallback.trim() : fallback.trim();
}

/**
 * Resolve a category object or string back to a canonical key in CATEGORIES
 * so links can filter /news?category=<key> cleanly.
 */
export function getCategoryKey(category) {
  if (!category) return null;
  const candidates =
    typeof category === 'string'
      ? [category]
      : [category.en, category.bn].filter(Boolean);

  for (const raw of candidates) {
    const normalized = raw.trim().toLowerCase();
    for (const key of CATEGORIES) {
      const label = CATEGORY_LABELS[key];
      if (
        key.toLowerCase() === normalized ||
        label?.en?.toLowerCase() === normalized ||
        label?.bn?.toLowerCase() === normalized
      ) {
        return key;
      }
    }
  }
  return null;
}

/**
 * Format an ISO date string consistently for cards and detail views.
 */
export function formatDate(dateString, lang = 'bn', monthStyle = 'short') {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
    day: 'numeric',
    month: monthStyle,
    year: 'numeric',
  });
}

/**
 * Estimate reading time from HTML or plain text (~200 words/min).
 */
export function estimateReadTime(htmlOrText, lang = 'bn') {
  if (!htmlOrText || typeof htmlOrText !== 'string') {
    return lang === 'bn' ? '১ মিনিট পড়া' : '1 min read';
  }
  const plain = htmlOrText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = plain ? plain.split(' ').length : 0;
  const mins = Math.max(1, Math.round(words / 200));
  if (lang === 'bn') {
    return `${mins.toLocaleString('bn-BD')} মিনিট পড়া`;
  }
  return `${mins} min read`;
}
