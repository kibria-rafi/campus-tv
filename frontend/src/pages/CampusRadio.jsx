import { Link } from 'react-router-dom';
import { Radio, Tv, ArrowRight } from 'lucide-react';
import fmIcon from '../assets/fm.png';
import { usePageMeta } from '../hooks/usePageMeta';

export default function CampusRadio({ lang }) {
  const isBn = lang === 'bn';

  usePageMeta({
    title: 'Campus Radio',
    description: isBn
      ? 'ক্যাম্পাস রেডিও — শিক্ষার্থীদের সরাসরি অডিও স্ট্রিমিং ও বিশেষ অনুষ্ঠানমালা শীঘ্রই আসছে।'
      : 'Campus Radio — live student audio streaming and campus shows launching soon on Campus TV.',
    path: '/campus-radio',
  });

  return (
    <div className="flex items-center justify-center min-h-[65vh] px-4 py-8">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-neutral-950 text-white border border-neutral-800 p-8 sm:p-10 text-center shadow-lg">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-56 h-56 bg-brandRed/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-5">
            <img
              src={fmIcon}
              alt="Campus Radio"
              className="w-10 h-10 object-contain"
            />
          </div>

          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brandRed/15 border border-brandRed/30 text-brandRed text-xs font-bold uppercase tracking-wider mb-4">
            <Radio size={12} className="animate-pulse" />
            <span>{isBn ? 'শীঘ্রই আসছে' : 'Coming Soon'}</span>
          </span>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2.5">
            Campus Radio
          </h1>

          <p className="text-sm sm:text-base text-neutral-400 leading-relaxed max-w-sm mb-7">
            {isBn
              ? 'ক্যাম্পাস রেডিওর সরাসরি অডিও স্ট্রিমিং ও বিশেষ অনুষ্ঠানমালা শীঘ্রই চালু হচ্ছে। আমাদের সাথে থাকুন।'
              : 'Live student radio, campus shows, and audio broadcasts are launching soon. Stay tuned for updates.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Link
              to="/live"
              className="inline-flex items-center gap-2 bg-brandRed hover:bg-red-700 text-white px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors"
            >
              <Tv size={15} />
              <span>{isBn ? 'লাইভ টিভি দেখুন' : 'Watch Live TV'}</span>
            </Link>
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-200 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>{isBn ? 'সকল সংবাদ' : 'Browse News'}</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
