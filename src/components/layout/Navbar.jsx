import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart,
  Menu as MenuIcon,
  X,
  LogIn,
  LogOut,
  LayoutDashboard,
} from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';

export default function Navbar({ openCart, isAdmin, onLoginClick, onLogout }) {
  const { lang, setLang, cartCount } = useOrders();
  const t = copy[lang];
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Track scroll so the glass header can gain a stronger background
  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 10);
    }
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu whenever the route changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isHome = pathname === '/';

  const navLinks = [
    { label: t.nav.home, go: goHome, active: isHome },
    {
      label: t.nav.menu,
      go: () => navigate('/menu'),
      active: pathname === '/menu' || pathname.startsWith('/categories'),
    },
    { label: t.nav.buffet, go: () => goSection('buffet'), active: pathname === '/buffet' },
    { label: t.nav.offers, go: () => navigate('/deals'), active: pathname === '/deals' },
    { label: t.nav.gallery, go: () => navigate('/gallery'), active: pathname === '/gallery' },
    { label: t.nav.catering, go: () => goSection('catering'), active: pathname === '/catering' },
    { label: t.nav.locations, go: () => goSection('locations'), active: pathname === '/locations' },
    { label: t.nav.contact, go: () => goSection('contact'), active: pathname === '/contact' },
  ];

  // Buffet, Catering, Locations and Contact Us are sections on the Home page
  // with their own URLs, e.g. /buffet or /contact.
  function goSection(id) {
    const target = `/${id}`;

    // Already on this section: glide back to it from wherever we are.
    if (pathname === target) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    // HomePage takes care of the scrolling: smooth when coming from another
    // Home section, direct when arriving from a different page.
    navigate(target);
  }

  function goHome() {
    if (isHome) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    navigate('/');
  }

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-noir/90 backdrop-blur-md border-b border-ink/10 shadow-lg shadow-black/30'
          : 'bg-noir/55 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto flex items-center justify-between gap-3 px-4 sm:px-6 h-16">
        {/* Site name */}
        <Link
          to="/"
          onClick={(event) => {
            setOpen(false);
            if (isHome) {
              event.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="font-display text-lg sm:text-xl font-semibold text-cream shrink-0 whitespace-nowrap"
        >
          Nordic Hearth
        </Link>

        {/* Desktop links */}
        <div className="hidden xl:flex items-center gap-6">
          {navLinks.map((link) => (
            <button
              key={link.label}
              onClick={link.go}
              aria-current={link.active ? 'page' : undefined}
              className={`text-sm font-medium whitespace-nowrap transition-colors ${
                link.active ? 'text-terracotta' : 'text-slate-soft hover:text-cream'
              }`}
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* Right side: language, cart, login, burger */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center rounded-full border border-ink/10 bg-white/70 text-xs font-semibold overflow-hidden">
            <button
              onClick={() => setLang('en')}
              className={`px-2.5 py-1.5 transition-colors ${lang === 'en' ? 'bg-terracotta text-noir' : 'text-slate-soft'}`}
            >
              EN
            </button>
            <button
              onClick={() => setLang('fi')}
              className={`px-2.5 py-1.5 transition-colors ${lang === 'fi' ? 'bg-terracotta text-noir' : 'text-slate-soft'}`}
            >
              FI
            </button>
          </div>

          {/* Cart button with animated count */}
          <button
            onClick={openCart}
            aria-label={t.nav.cart}
            className="relative w-10 h-10 rounded-full bg-white/80 border border-ink/10 flex items-center justify-center hover:bg-white transition-colors"
          >
            <ShoppingCart size={18} />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-terracotta text-noir text-[11px] font-bold flex items-center justify-center"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* Staff login / dashboard (desktop) */}
          {isAdmin ? (
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                onClick={() => navigate('/admin')}
                className={`flex items-center gap-1.5 text-xs font-semibold rounded-full px-4 py-2 transition-colors ${
                  pathname.startsWith('/admin')
                    ? 'bg-terracotta-dark text-noir'
                    : 'bg-terracotta hover:bg-terracotta-dark text-noir'
                }`}
              >
                <LayoutDashboard size={14} />
                {t.nav.dashboard}
              </button>
              <button
                onClick={onLogout}
                aria-label={t.nav.logout}
                title={t.nav.logout}
                className="w-9 h-9 rounded-full border border-ink/10 text-slate-soft hover:text-terracotta hover:border-terracotta/50 flex items-center justify-center transition-colors"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <button
              onClick={onLoginClick}
              className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-terracotta border border-terracotta/50 hover:bg-terracotta hover:text-noir hover:border-terracotta rounded-full px-4 py-2 transition-colors"
            >
              <LogIn size={14} />
              {t.nav.login}
            </button>
          )}

          {/* Burger (mobile) */}
          <button
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            className="xl:hidden w-10 h-10 rounded-full bg-white/80 border border-ink/10 flex items-center justify-center"
          >
            {open ? <X size={18} /> : <MenuIcon size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu popup */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm xl:hidden"
            />
            <motion.div
              key="mobile-popup"
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="fixed inset-x-4 top-20 z-50 mx-auto max-w-md rounded-3xl bg-noir border border-terracotta/40 shadow-2xl shadow-black/60 overflow-hidden xl:hidden"
            >
              <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-ink/10">
                <span className="font-display text-lg font-semibold text-cream min-w-0 truncate">
                  Nordic Hearth
                </span>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="w-9 h-9 rounded-full border border-ink/10 text-cream hover:bg-terracotta hover:text-noir hover:border-terracotta transition-colors flex items-center justify-center"
                >
                  <X size={17} />
                </button>
              </div>

              <nav className="px-4 py-4 flex flex-col max-h-[70vh] overflow-y-auto">
                {navLinks.map((link) => (
                  <button
                    key={link.label}
                    onClick={() => {
                      setOpen(false);
                      link.go();
                    }}
                    aria-current={link.active ? 'page' : undefined}
                    className={`text-left px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                      link.active
                        ? 'text-terracotta bg-terracotta/10'
                        : 'text-cream hover:bg-terracotta/10 hover:text-terracotta'
                    }`}
                  >
                    {link.label}
                  </button>
                ))}
                <div className="my-2 border-t border-ink/10" />
                {isAdmin ? (
                  <>
                    <button
                      onClick={() => {
                        setOpen(false);
                        navigate('/admin');
                      }}
                      className="text-left px-4 py-3 rounded-xl text-base font-semibold text-noir bg-terracotta hover:bg-terracotta-dark flex items-center gap-2 transition-colors"
                    >
                      <LayoutDashboard size={16} />
                      {t.nav.dashboard}
                    </button>
                    <button
                      onClick={() => {
                        setOpen(false);
                        onLogout();
                      }}
                      className="mt-2 text-left px-4 py-3 rounded-xl text-sm font-medium text-slate-soft hover:bg-terracotta/10 hover:text-terracotta flex items-center gap-2 transition-colors"
                    >
                      <LogOut size={15} />
                      {t.nav.logout}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      setOpen(false);
                      onLoginClick();
                    }}
                    className="px-4 py-3 rounded-xl text-base font-semibold text-terracotta border border-terracotta/40 hover:bg-terracotta hover:text-noir hover:border-terracotta flex items-center gap-2 transition-colors"
                  >
                    <LogIn size={16} />
                    {t.nav.login}
                  </button>
                )}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
