import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, NavLink, useLocation, useParams } from 'react-router-dom';
import {
  Inbox,
  UtensilsCrossed,
  LayoutGrid,
  Soup,
  Tag,
  Images,
  Users,
  MapPin,
  MessageSquare,
  LogIn,
  LogOut,
  ShieldCheck,
  ExternalLink,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import InboxSection from '@/components/admin/InboxSection';
import MenuSection from '@/components/admin/MenuSection';
import CategoriesSection from '@/components/admin/CategoriesSection';
import BuffetSection from '@/components/admin/BuffetSection';
import DealsSection from '@/components/admin/DealsSection';
import GallerySection from '@/components/admin/GallerySection';
import CateringSection from '@/components/admin/CateringSection';
import LocationsSection from '@/components/admin/LocationsSection';
import ContactSection from '@/components/admin/ContactSection';
import NotificationBell from '@/components/admin/NotificationBell';
import OrderAlerts from '@/components/admin/OrderAlerts';

// Admin area: a standalone staff shell (no public navbar or footer) with
// one section per part of the site.
//
//   /admin              Inbox (orders + feedback / service / help messages)
//   /admin/menu         Menu dishes: add, edit, delete, sold-out toggle
//   /admin/categories   Menu categories: add, rename, reorder, delete
//   /admin/buffet       Buffet section copy and image
//   /admin/deals        Special Deals heading + weekly deals
//   /admin/gallery      Gallery heading + photos
//   /admin/catering     Catering heading + options
//   /admin/locations    Locations heading + restaurant cards
//   /admin/contact      Contact form copy + message topics
//
// Layout: on desktop the sections live in a full-height sidebar on the left.
// On mobile and tablet they move into a slide-in drawer opened from the
// hamburger button in the top bar.

const SECTIONS = [
  { key: 'inbox', path: '/admin', end: true, icon: Inbox },
  { key: 'menu', path: '/admin/menu', icon: UtensilsCrossed },
  { key: 'categories', path: '/admin/categories', icon: LayoutGrid },
  { key: 'buffet', path: '/admin/buffet', icon: Soup },
  { key: 'deals', path: '/admin/deals', icon: Tag },
  { key: 'gallery', path: '/admin/gallery', icon: Images },
  { key: 'catering', path: '/admin/catering', icon: Users },
  { key: 'locations', path: '/admin/locations', icon: MapPin },
  { key: 'contact', path: '/admin/contact', icon: MessageSquare },
];

const VIEWS = {
  inbox: InboxSection,
  menu: MenuSection,
  categories: CategoriesSection,
  buffet: BuffetSection,
  deals: DealsSection,
  gallery: GallerySection,
  catering: CateringSection,
  locations: LocationsSection,
  contact: ContactSection,
};

// Slim dark scrollbar for the sidebar / drawer navigation on short screens.
const NAV_SCROLL =
  'min-h-0 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#3a3733_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-ink/15';

export default function AdminPage({ isAdmin, onLoginClick, onLogout }) {
  const { lang, setLang, orders, messages } = useOrders();
  const t = copy[lang];
  const { section: sectionParam } = useParams();
  const location = useLocation();
  const section = sectionParam || 'inbox';

  // Mobile / tablet navigation drawer (desktop uses the sticky sidebar).
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);

  // Close the drawer on any page change or when the visitor signs out.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.key, isAdmin]);

  // While the drawer is open: lock page scrolling, close on Escape, and move
  // focus to its close button. It only exists below lg, so close it if the
  // window is widened to desktop while it is open.
  useEffect(() => {
    if (!menuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    function onKeyDown(event) {
      if (event.key === 'Escape') setMenuOpen(false);
    }
    const desktop = window.matchMedia('(min-width: 1024px)');
    function onBreakpoint(event) {
      if (event.matches) setMenuOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', onBreakpoint);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', onBreakpoint);
    };
  }, [menuOpen]);

  function closeMenu(returnFocus = false) {
    setMenuOpen(false);
    if (returnFocus) menuButtonRef.current?.focus();
  }

  // Signed-out visitors see a lock screen (the public navbar is not shown here).
  if (!isAdmin) {
    return (
      <div className="relative min-h-screen flex flex-col items-center justify-center px-4 py-12 overflow-hidden">
        <div
          className="pointer-events-none absolute -top-48 left-1/2 -translate-x-1/2 w-[640px] h-[640px] rounded-full bg-terracotta/10 blur-3xl"
          aria-hidden="true"
        />
        <Link
          to="/"
          className="relative flex items-center gap-2 font-display text-xl font-semibold mb-6"
        >
          Nordic Hearth
        </Link>
        <div className="gold-frame-static relative w-full max-w-md bg-white rounded-3xl border border-ink/5 p-8 sm:p-10 text-center shadow-2xl shadow-black/50">
          <span className="w-14 h-14 mx-auto rounded-full bg-terracotta-pale text-terracotta flex items-center justify-center">
            <ShieldCheck size={24} />
          </span>
          <p className="mt-5 text-terracotta font-semibold text-xs uppercase tracking-[0.25em]">
            {t.admin.panel}
          </p>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold">
            {t.login.lockedTitle}
          </h1>
          <p className="mt-3 text-sm text-slate-soft leading-relaxed">{t.login.lockedBody}</p>
          <button
            type="button"
            onClick={onLoginClick}
            className="mt-7 w-full inline-flex items-center justify-center gap-2 bg-terracotta hover:bg-terracotta-dark text-noir font-semibold py-3 rounded-full transition-colors"
          >
            <LogIn size={16} />
            {t.login.submit}
          </button>
          <Link
            to="/"
            className="mt-3 block w-full border border-ink/15 text-slate-soft font-semibold py-3 rounded-full hover:bg-ink/5 hover:text-cream transition-colors"
          >
            {t.login.backHome}
          </Link>
        </div>
      </div>
    );
  }

  // Unknown admin URL: fall back to the inbox.
  if (!VIEWS[section]) {
    return <Navigate to="/admin" replace />;
  }

  const View = VIEWS[section];

  // Number of items that still need attention (new orders + new messages).
  const attentionCount =
    orders.filter((o) => o.status === 'new').length +
    messages.filter((m) => m.status === 'new').length;

  // The desktop sidebar and the mobile drawer share the same links.
  const navLinks = (onNavigate) =>
    SECTIONS.map((item) => {
      const Icon = item.icon;
      return (
        <NavLink
          key={item.key}
          to={item.path}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
              isActive
                ? 'bg-terracotta text-noir shadow-lg shadow-terracotta/15'
                : 'text-slate-soft hover:text-cream hover:bg-white'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon size={17} className={isActive ? 'text-noir' : 'text-terracotta'} />
              <span>{t.admin.sections[item.key]}</span>
              {item.key === 'inbox' && attentionCount > 0 && (
                <span
                  className={`ml-auto min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                    isActive ? 'bg-noir text-terracotta-light' : 'bg-terracotta text-noir'
                  }`}
                >
                  {attentionCount}
                </span>
              )}
            </>
          )}
        </NavLink>
      );
    });

  const viewSiteLink = (onClick) => (
    <Link
      to="/"
      onClick={onClick}
      className="flex items-center justify-center gap-2 w-full border border-ink/15 text-slate-soft hover:text-cream hover:border-terracotta/50 text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
    >
      <ExternalLink size={14} />
      {t.admin.viewSite}
    </Link>
  );

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop sidebar: full-height sticky column on the left from lg up */}
      <aside className="hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:self-start lg:h-screen lg:w-64 xl:w-72 lg:shrink-0 bg-black bg-gradient-to-b from-terracotta/[0.07] via-transparent to-transparent border-r border-ink/10">
        <div className="flex items-center h-16 px-5 border-b border-ink/10 shrink-0">
          <Link to="/admin" className="flex items-center gap-2.5 font-display text-lg font-semibold">
            <span className="leading-tight">
              Nordic Hearth
              <span className="block font-body text-[10px] font-semibold uppercase tracking-[0.2em] text-terracotta mt-0.5">
                {t.admin.panel}
              </span>
            </span>
          </Link>
        </div>

        <nav
          aria-label={t.admin.menuLabel}
          className={`flex-1 ${NAV_SCROLL} flex flex-col gap-1 px-3 py-4`}
        >
          {navLinks()}
        </nav>

        <div className="shrink-0 p-4 border-t border-ink/10">{viewSiteLink()}</div>
      </aside>

      {/* Main column */}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 bg-noir/90 backdrop-blur-md border-b border-ink/10">
          <div className="h-16 px-2 sm:px-6 lg:px-8 flex items-center justify-between gap-1 sm:gap-3">
            <div className="min-w-0 flex items-center gap-1 sm:gap-2">
              {/* Hamburger: opens the navigation drawer on mobile / tablet */}
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label={t.admin.openMenu}
                aria-haspopup="dialog"
                aria-expanded={menuOpen}
                aria-controls="admin-mobile-nav"
                className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-ink/15 text-slate-soft hover:text-cream hover:border-terracotta/50 flex items-center justify-center shrink-0 transition-colors"
              >
                <Menu size={18} />
              </button>

              {/* Site name on mobile / tablet (desktop shows the sidebar) */}
              <Link
                to="/admin"
                className="lg:hidden flex items-center font-display text-[13px] sm:text-base font-semibold min-w-0"
              >
                <span className="truncate">Nordic Hearth</span>
              </Link>

              {/* Breadcrumb on desktop */}
              <div className="hidden lg:flex items-center gap-1.5 text-sm text-slate-soft min-w-0">
                <span>{t.admin.panel}</span>
                <ChevronRight size={14} className="shrink-0" />
                <span className="font-display text-lg font-semibold text-cream truncate">
                  {t.admin.sections[section]}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              {/* New orders + messages, each with its own ringtone */}
              <NotificationBell />

              {/* Content language of the public site */}
              <div className="flex items-center rounded-full border border-ink/10 bg-white/70 text-xs font-semibold overflow-hidden">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  aria-pressed={lang === 'en'}
                  className={`px-2 sm:px-2.5 py-1.5 transition-colors ${
                    lang === 'en' ? 'bg-terracotta text-noir' : 'text-slate-soft hover:text-cream'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('fi')}
                  aria-pressed={lang === 'fi'}
                  className={`px-2 sm:px-2.5 py-1.5 transition-colors ${
                    lang === 'fi' ? 'bg-terracotta text-noir' : 'text-slate-soft hover:text-cream'
                  }`}
                >
                  FI
                </button>
              </div>

              <button
                type="button"
                onClick={onLogout}
                title={t.nav.logout}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-noir bg-terracotta hover:bg-terracotta-dark px-3 sm:px-4 py-2.5 rounded-full transition-colors"
              >
                <LogOut size={14} />
                <span className="hidden md:inline">{t.nav.logout}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Centered content column shared by every admin section */}
        <main className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full max-w-6xl mx-auto">
          <View />
        </main>
      </div>

      {/* Mobile / tablet navigation drawer */}
      {menuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-[90]"
          role="dialog"
          aria-modal="true"
          aria-label={t.admin.menuLabel}
        >
          <div
            className="admin-fade-in absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => closeMenu(true)}
            aria-hidden="true"
          />
          <div
            id="admin-mobile-nav"
            className="admin-drawer-in relative h-full w-72 max-w-[85vw] bg-black bg-gradient-to-b from-terracotta/[0.07] via-transparent to-transparent border-r border-ink/10 shadow-2xl shadow-black/80 flex flex-col"
          >
            <div className="flex items-center justify-between gap-2 h-16 px-4 border-b border-ink/10 shrink-0">
              <Link
                to="/admin"
                onClick={() => closeMenu()}
                className="flex items-center gap-2.5 font-display text-lg font-semibold min-w-0"
              >
                <span className="leading-tight">
                  Nordic Hearth
                  <span className="block font-body text-[10px] font-semibold uppercase tracking-[0.2em] text-terracotta mt-0.5">
                    {t.admin.panel}
                  </span>
                </span>
              </Link>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => closeMenu(true)}
                aria-label={t.admin.closeMenu}
                className="w-10 h-10 rounded-full border border-ink/15 text-slate-soft hover:text-cream hover:border-terracotta/50 flex items-center justify-center shrink-0 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <nav
              aria-label={t.admin.menuLabel}
              className={`flex-1 ${NAV_SCROLL} flex flex-col gap-1 px-3 py-4`}
            >
              {navLinks(() => closeMenu())}
            </nav>

            <div className="shrink-0 p-4 border-t border-ink/10">
              {viewSiteLink(() => closeMenu())}
            </div>
          </div>
        </div>
      )}

      {/* Popups for orders whose hidden timer ran out, shown on every admin page */}
      <OrderAlerts />
    </div>
  );
}
