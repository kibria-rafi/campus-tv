import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { translations } from '../data';
import {
  Menu,
  X,
  Search,
  Globe,
  Radio,
  Sun,
  Moon,
  ChevronDown,
  Check,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import CommandSearchModal from './CommandSearchModal';

import fmIcon from '../assets/fm.png';

const LANGUAGES = [
  { code: 'bn', native: 'বাংলা', sub: 'Bengali' },
  { code: 'en', native: 'English', sub: 'EN' },
];

export default function Navbar({ lang, setLang }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const langMenuRef = useRef(null);
  const t = translations[lang];
  const { theme, toggleTheme } = useTheme();

  // Global Cmd+K / Ctrl+K shortcut for Command Search + Escape/outside click for Language menu
  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsLangOpen(false);
        setIsCommandOpen((prev) => !prev);
        return;
      }
      if (event.key === 'Escape') {
        setIsLangOpen(false);
        setIsOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (
        isLangOpen &&
        langMenuRef.current &&
        !langMenuRef.current.contains(event.target)
      ) {
        setIsLangOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isLangOpen]);

  // Lock background scroll while mobile/tablet drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const toggleMobileMenu = () => {
    setIsOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setIsOpen(false);
  };

  const navLinks = [
    { to: '/', label: t.home, end: true },
    { to: '/news', label: t.news },
    { to: '/video', label: t.video },
    { to: '/about', label: t.about },
  ];

  return (
    <>
      <nav className="bg-card/95 backdrop-blur-md border-b border-border sticky top-0 z-50 shadow-xs">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-14 md:h-16">
          <Link
            to="/"
            className="flex items-center shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brandRed rounded-sm"
          >
            <img
              src="/logo.png"
              alt="Campus TV Logo"
              className="h-8 md:h-10 w-auto object-contain"
            />
          </Link>

          <div className="hidden lg:flex items-center space-x-7 text-foreground text-[15px] font-semibold">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative py-1 rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brandRed transition-colors ${
                    isActive
                      ? 'text-brandRed after:content-[""] after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-0.5 after:bg-brandRed after:rounded-full'
                      : 'text-foreground/85 hover:text-brandRed'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2.5">
            {/* Command-K Search Trigger */}
            <button
              type="button"
              onClick={() => setIsCommandOpen(true)}
              aria-label={t.search}
              className="h-9 inline-flex items-center gap-2 px-2.5 xl:px-3 rounded-lg border border-border bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              <Search size={15} />
              <span className="hidden xl:inline text-xs font-medium">
                {t.searchPlaceholder}
              </span>
              <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold bg-card border border-border rounded text-muted-foreground">
                ⌘K
              </kbd>
            </button>

            {/* Custom Language Dropdown */}
            <div
              ref={langMenuRef}
              className="relative"
            >
              <button
                type="button"
                onClick={() => setIsLangOpen((prev) => !prev)}
                aria-expanded={isLangOpen}
                aria-haspopup="listbox"
                aria-label="Select language"
                className="h-9 inline-flex items-center gap-1.5 px-2.5 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs sm:text-sm font-semibold transition-colors"
              >
                <Globe
                  size={15}
                  className="text-muted-foreground shrink-0"
                />
                <span>{lang === 'bn' ? 'বাংলা' : 'EN'}</span>
                <ChevronDown
                  size={14}
                  className={`text-muted-foreground transition-transform duration-150 ${
                    isLangOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isLangOpen && (
                <div
                  role="listbox"
                  aria-label="Language options"
                  className="absolute right-0 top-full mt-2 w-44 rounded-xl border border-border bg-popover text-popover-foreground p-1.5 shadow-xl z-50"
                >
                  {LANGUAGES.map((item) => {
                    const active = lang === item.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          setLang(item.code);
                          setIsLangOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs sm:text-sm transition-colors ${
                          active
                            ? 'bg-brandRed/10 text-brandRed font-semibold'
                            : 'text-foreground hover:bg-muted'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span>{item.native}</span>
                          <span className="text-[11px] text-muted-foreground font-normal">
                            {item.sub}
                          </span>
                        </div>
                        {active && (
                          <Check
                            size={14}
                            className="text-brandRed shrink-0"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-border bg-card text-foreground hover:bg-muted transition"
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <Link
              to="/campus-radio"
              aria-label="Campus Radio"
              className="h-9 inline-flex items-center gap-2 bg-primary text-primary-foreground px-3.5 rounded-lg font-semibold hover:opacity-90 transition shadow-sm"
            >
              <img
                src={fmIcon}
                alt="Campus Radio"
                className="w-4 h-4 object-contain"
              />
              <span className="text-xs md:text-sm whitespace-nowrap">
                Campus Radio
              </span>
            </Link>

            <Link
              to="/live"
              className="h-9 inline-flex items-center gap-2 bg-brandRed hover:bg-red-700 text-white px-4 rounded-lg font-bold shadow-sm text-xs md:text-sm uppercase tracking-wide transition-colors whitespace-nowrap"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
              </span>
              {t.live}
            </Link>

            {/* Tablet menu toggle (768px–1023px where desktop nav links are hidden) */}
            <button
              type="button"
              className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:bg-muted transition"
              onClick={toggleMobileMenu}
              aria-label="Toggle menu"
              aria-expanded={isOpen}
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <div className="flex md:hidden items-center gap-1">
            <Link
              to="/live"
              className="inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-full text-xs font-bold uppercase tracking-wide bg-brandRed hover:bg-red-700 active:scale-95 text-white shadow-xs whitespace-nowrap transition-all"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
              </span>
              <span className="leading-none">{t.live}</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                closeMobileMenu();
                setIsCommandOpen(true);
              }}
              aria-label={t.search}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-foreground/80 hover:text-foreground hover:bg-muted active:scale-95 transition"
            >
              <Search size={18} />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-foreground/80 hover:text-foreground hover:bg-muted active:scale-95 transition"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-foreground/80 hover:text-foreground hover:bg-muted active:scale-95 transition"
              onClick={toggleMobileMenu}
              aria-label="Toggle menu"
              aria-expanded={isOpen}
            >
              {isOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 top-14 md:top-16 z-40 bg-black/45 backdrop-blur-xs"
            onClick={closeMobileMenu}
            aria-hidden="true"
          />
          <div className="lg:hidden fixed left-0 right-0 top-14 md:top-16 z-50 max-h-[calc(100dvh-3.5rem)] md:max-h-[calc(100dvh-4rem)] overflow-y-auto bg-popover text-popover-foreground border-b border-border pb-6 shadow-2xl">
            <div className="flex flex-col mt-1 px-4 text-foreground">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    `min-h-12 flex items-center border-b border-border text-base font-semibold active:bg-muted/60 transition-colors ${
                      isActive
                        ? 'text-brandRed'
                        : 'text-foreground hover:text-brandRed'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <button
                type="button"
                onClick={() => {
                  closeMobileMenu();
                  setIsCommandOpen(true);
                }}
                aria-label={t.search}
                className="min-h-12 flex items-center justify-between border-b border-border hover:text-brandRed text-base font-semibold text-left active:bg-muted/60"
              >
                <span className="flex items-center gap-2.5">
                  <Search size={17} />
                  <span>{t.search}</span>
                </span>
                <span className="text-xs text-muted-foreground font-normal">
                  {t.searchPlaceholder}
                </span>
              </button>

              <div className="min-h-12 flex items-center justify-between w-full py-2 border-b border-border">
                <div className="flex items-center gap-2.5 text-base font-semibold">
                  <Globe
                    size={16}
                    className="text-muted-foreground"
                  />
                  <span>{lang === 'bn' ? 'ভাষা' : 'Language'}</span>
                </div>
                <div className="inline-flex items-center rounded-lg border border-border bg-muted p-0.5">
                  {LANGUAGES.map((item) => {
                    const active = lang === item.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => {
                          setLang(item.code);
                          closeMobileMenu();
                        }}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-card text-brandRed shadow-xs'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {item.code === 'bn' ? 'বাংলা' : 'EN'}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-5 px-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Link
                to="/campus-radio"
                onClick={closeMobileMenu}
                aria-label="Campus Radio"
                className="min-h-11 flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-xl w-full font-semibold active:scale-[0.98] transition-transform"
              >
                <img
                  src={fmIcon}
                  alt="Campus Radio"
                  className="w-[18px] h-[18px] object-contain"
                />
                <span className="text-sm">Campus Radio</span>
              </Link>

              <Link
                to="/live"
                onClick={closeMobileMenu}
                className="min-h-11 flex items-center justify-center gap-2 bg-brandRed hover:bg-red-700 text-white rounded-xl w-full font-bold uppercase tracking-wide active:scale-[0.98] transition-all"
              >
                <Radio size={18} />
                {t.live}
              </Link>
            </div>
          </div>
        </>
      )}
    </nav>
    <CommandSearchModal
      isOpen={isCommandOpen}
      onClose={() => setIsCommandOpen(false)}
      lang={lang}
    />
  </>
  );
}
