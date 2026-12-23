import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';

// Shown for any URL that does not match a route in App.jsx.
export default function NotFoundPage() {
  const { lang } = useOrders();
  const t = copy[lang].notFound;

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 min-h-screen flex items-center justify-center">
      <div className="gold-frame-static w-full max-w-lg bg-white rounded-3xl border border-ink/5 p-8 sm:p-12 text-center shadow-sm">
        <p className="font-display text-6xl font-semibold text-terracotta">404</p>
        <h1 className="mt-4 font-display text-2xl sm:text-3xl font-semibold">{t.title}</h1>
        <p className="mt-3 text-slate-soft leading-relaxed">{t.body}</p>
        <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 bg-terracotta hover:bg-terracotta-dark text-noir font-semibold px-7 py-3 rounded-full transition-colors"
          >
            <Home size={16} />
            {t.home}
          </Link>
          <Link
            to="/menu"
            className="inline-flex items-center justify-center gap-2 border border-ink/15 text-cream hover:border-terracotta/60 hover:text-terracotta font-semibold px-7 py-3 rounded-full transition-colors"
          >
            {t.menu}
          </Link>
        </div>
      </div>
    </div>
  );
}
