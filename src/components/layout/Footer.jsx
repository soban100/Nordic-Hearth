import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';

export default function Footer() {
  const { lang } = useOrders();
  const t = copy[lang];
  const year = new Date().getFullYear();

  // Each link points at a real URL; Home sections live at /story, /catering, ...
  const links = [
    { label: t.nav.home, to: '/' },
    { label: t.nav.story, to: '/story' },
    { label: t.nav.menu, to: '/menu' },
    { label: t.nav.catering, to: '/catering' },
    { label: t.nav.locations, to: '/locations' },
  ];

  return (
    <footer className="bg-black text-cream/75 border-t border-ink/10">
      <div className="max-w-6xl mx-auto px-6 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <p className="flex items-center gap-2 font-display text-lg font-semibold text-cream">
            <span className="w-8 h-8 rounded-full bg-terracotta text-noir flex items-center justify-center">
              <Flame size={15} />
            </span>
            Nordic Hearth
          </p>
          <p className="mt-4 text-sm leading-relaxed">{t.footer.blurb}</p>
        </div>

        {/* Quick links */}
        <div>
          <p className="font-semibold text-cream text-sm uppercase tracking-widest">
            {t.footer.quickLinks}
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {links.map((link) => (
              <li key={link.label}>
                <Link to={link.to} className="hover:text-cream transition-colors">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Hours */}
        <div>
          <p className="font-semibold text-cream text-sm uppercase tracking-widest">
            {t.footer.hours}
          </p>
          <p className="mt-4 text-sm">{t.footer.hoursValue}</p>
        </div>

        {/* Privacy note */}
        <div>
          <p className="font-semibold text-cream text-sm uppercase tracking-widest">Privacy</p>
          <p className="mt-4 text-sm leading-relaxed">{t.footer.privacy}</p>
        </div>
      </div>

      <div className="border-t border-cream/10 py-5 text-center text-xs">
        © {year} Nordic Hearth. {t.footer.rights}
      </div>
    </footer>
  );
}
