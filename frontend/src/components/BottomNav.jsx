import { Link, useLocation } from 'react-router-dom';
import { Home, Newspaper, Play, Info } from 'lucide-react';

export default function BottomNav({ lang }) {
  const location = useLocation();

  const navItems = [
    {
      path: '/',
      icon: Home,
      label: { bn: 'হোম', en: 'Home' },
    },
    {
      path: '/news',
      icon: Newspaper,
      label: { bn: 'সংবাদ', en: 'News' },
    },
    {
      path: '/video',
      icon: Play,
      label: { bn: 'ভিডিও', en: 'Video' },
    },
    {
      path: '/about',
      icon: Info,
      label: { bn: 'আমাদের সম্পর্কে', en: 'About Us' },
    },
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 block md:hidden bg-card/95 backdrop-blur-md border-t border-border shadow-[0_-4px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.4)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-15 px-1.5 py-1 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`
                flex flex-col items-center justify-center gap-0.5 rounded-xl
                transition-colors duration-150
                ${
                  active
                    ? 'text-brandRed bg-brandRed/10 font-bold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60 font-medium'
                }
              `}
            >
              <Icon
                size={20}
                strokeWidth={active ? 2.4 : 1.9}
              />
              <span className="text-[11px] leading-tight tracking-tight truncate max-w-full px-1">
                {item.label[lang]}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
