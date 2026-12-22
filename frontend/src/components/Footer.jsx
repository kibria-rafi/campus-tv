import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { FaYoutube, FaFacebook, FaInstagram, FaTiktok } from 'react-icons/fa';
import { translations } from '../data';

export default function Footer({ lang = 'bn' }) {
  const t = translations[lang];
  const year = new Date().getFullYear();

  const footerLinks = [
    { to: '/news', label: t.news },
    { to: '/video', label: t.video },
    { to: '/live', label: t.live },
    { to: '/campus-radio', label: 'Campus Radio' },
    { to: '/about', label: t.about },
    { to: '/contact', label: t.contact },
  ];

  return (
    <footer className="bg-neutral-950 text-neutral-400 border-t border-neutral-800 py-6 md:py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-6 border-b border-neutral-800/80">
          {/* Brand */}
          <div className="flex flex-col items-start gap-2">
            <Link
              to="/"
              className="inline-flex items-center"
            >
              <img
                src="/logo.png"
                alt="Campus TV Logo"
                className="h-9 md:h-10 w-auto object-contain"
              />
            </Link>
            <p className="text-xs text-neutral-500">
              {lang === 'bn'
                ? 'ক্যাম্পাস সংবাদ, লাইভ টিভি ও ভিডিও আর্কাইভ'
                : 'Campus news, live TV & video archive'}
            </p>
          </div>

          {/* Aligned 2-column grid on mobile, single row on desktop */}
          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-6 gap-y-2.5 text-xs sm:text-sm font-medium text-neutral-300"
          >
            {footerLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Bottom meta bar */}
        <div className="pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-neutral-500">
          <p>
            © {year} {lang === 'bn' ? 'ক্যাম্পাস টিভি' : 'Campus TV'} · All Rights Reserved
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="https://www.youtube.com/@CampusTVofficial"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="h-9 w-9 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-red-500 hover:border-neutral-700 active:scale-95 transition-all"
            >
              <FaYoutube size={15} />
            </a>
            <a
              href="https://www.facebook.com/www.campustv.ac/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="h-9 w-9 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-blue-400 hover:border-neutral-700 active:scale-95 transition-all"
            >
              <FaFacebook size={14} />
            </a>
            <a
              href="https://www.instagram.com/campustv.ac"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="h-9 w-9 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-pink-400 hover:border-neutral-700 active:scale-95 transition-all"
            >
              <FaInstagram size={14} />
            </a>
            <a
              href="https://www.tiktok.com/@campustv.ac"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              className="h-9 w-9 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 active:scale-95 transition-all"
            >
              <FaTiktok size={13} />
            </a>
            <a
              href="mailto:info@campustv.ac"
              className="h-9 sm:h-8 inline-flex items-center gap-1.5 px-3 sm:px-2.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 active:scale-95 transition-all"
            >
              <Mail size={13} />
              <span>info@campustv.ac</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
