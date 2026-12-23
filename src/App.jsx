import { useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { OrderProvider } from '@/context/OrderContext';
import { ADMIN_STORAGE_KEY } from '@/data/auth';
import Navbar from '@/components/layout/Navbar';
import HomePage from '@/pages/HomePage';
import OrderPage from '@/pages/OrderPage';
import AdminPage from '@/pages/AdminPage';
import DealsPage from '@/pages/DealsPage';
import GalleryPage from '@/pages/GalleryPage';
import NotFoundPage from '@/pages/NotFoundPage';
import OrderDrawer from '@/components/order/OrderDrawer';
import OrderModal from '@/components/order/OrderModal';
import LoginModal from '@/components/layout/LoginModal';

// Home sections that have their own URL, e.g. /buffet or /contact.
const HOME_SECTIONS = ['story', 'buffet', 'catering', 'locations', 'contact'];

const isHomePath = (pathname) =>
  pathname === '/' || HOME_SECTIONS.some((id) => pathname === `/${id}`);

// Resets the scroll position when a new page opens, while leaving
// Home <-> Home section navigation to the smooth scrolling in HomePage.
function ScrollToTop() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    const opensHomeSection = pathname !== '/' && isHomePath(pathname);
    const homeToHome = isHomePath(previousPath.current) && isHomePath(pathname);
    if (!opensHomeSection && !homeToHome) {
      window.scrollTo(0, 0);
    }
    previousPath.current = pathname;
  }, [pathname]);

  return null;
}

/*
  Route map
  ---------
  /                      Home
  /story                 Home -> Our Story section
  /buffet                Home -> Buffet section
  /catering              Home -> Catering section
  /locations             Home -> Locations section
  /contact               Home -> Contact Us form
  /menu                  Menu / Order -> category picker
  /categories/:slug      Menu / Order -> one category, e.g. /categories/main
  /deals                 Special Deals (by day)
  /gallery               Gallery
  /admin                 Admin -> Inbox (staff login required)
  /admin/:section        Admin -> menu | categories | buffet | deals | gallery | catering | locations | contact
  *                      404 page

  The admin area uses its own staff shell, so the public Navbar, cart
  drawer and order dialog are not rendered on /admin routes.
*/
export default function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const [cartOpen, setCartOpen] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [loginOpen, setLoginOpen] = useState(false);

  // Staff session survives a page refresh within the same browser tab.
  const [isAdmin, setIsAdmin] = useState(() => {
    try {
      return sessionStorage.getItem(ADMIN_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const openCart = () => setCartOpen(true);
  const openLogin = () => setLoginOpen(true);

  function handleLogin() {
    setIsAdmin(true);
    try {
      sessionStorage.setItem(ADMIN_STORAGE_KEY, '1');
    } catch {
      // Storage may be unavailable in private modes; the in-memory state still works.
    }
    setLoginOpen(false);
    navigate('/admin');
  }

  function handleLogout() {
    setIsAdmin(false);
    try {
      sessionStorage.removeItem(ADMIN_STORAGE_KEY);
    } catch {
      // Ignore storage errors on logout.
    }
    if (pathname.startsWith('/admin')) navigate('/');
  }

  return (
    <OrderProvider>
      <div className="min-h-screen bg-noir text-ink font-body">
        <ScrollToTop />
        {!isAdminRoute && (
          <Navbar
            openCart={openCart}
            isAdmin={isAdmin}
            onLoginClick={openLogin}
            onLogout={handleLogout}
          />
        )}

        <Routes>
          {/* Home and its section links */}
          <Route path="/" element={<HomePage openCart={openCart} />} />
          {HOME_SECTIONS.map((id) => (
            <Route
              key={id}
              path={`/${id}`}
              element={<HomePage section={id} openCart={openCart} />}
            />
          ))}

          {/* Menu: /menu picks a category, /categories/:slug shows its dishes */}
          <Route path="/menu" element={<OrderPage />} />
          <Route path="/categories" element={<Navigate to="/menu" replace />} />
          <Route path="/categories/:slug" element={<OrderPage />} />

          <Route path="/deals" element={<DealsPage openCart={openCart} />} />
          <Route path="/gallery" element={<GalleryPage />} />
          {/* Admin: one route per section, e.g. /admin/menu or /admin/contact */}
          <Route
            path="/admin"
            element={
              <AdminPage
                isAdmin={isAdmin}
                onLoginClick={openLogin}
                onLogout={handleLogout}
              />
            }
          />
          <Route
            path="/admin/:section"
            element={
              <AdminPage
                isAdmin={isAdmin}
                onLoginClick={openLogin}
                onLogout={handleLogout}
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>

        {/* Cart drawer lives here so it can open from the public routes */}
        {!isAdminRoute && (
          <>
            <OrderDrawer
              open={cartOpen}
              onClose={() => setCartOpen(false)}
              onPlaced={(order) => {
                setCartOpen(false);
                setPlacedOrder(order);
              }}
            />
            <OrderModal order={placedOrder} onClose={() => setPlacedOrder(null)} />
          </>
        )}
        <LoginModal
          open={loginOpen}
          onClose={() => setLoginOpen(false)}
          onSuccess={handleLogin}
        />
      </div>
    </OrderProvider>
  );
}
