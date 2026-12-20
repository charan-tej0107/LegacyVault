import { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { GlobalSearch } from '../components/layout/GlobalSearch';
import { Navbar } from '../components/layout/Navbar';
import { Sidebar } from '../components/layout/Sidebar';
import { PageLoader } from '../components/ui';
import { useAuth, useTheme } from '../hooks/useAuth';

export default function AppLayout() {
  const { user } = useAuth();
  const { setTheme } = useTheme();
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => setMobileNavOpen(false), [location.pathname]);

  // Apply the theme saved on the account when a user signs in.
  const savedTheme = user?.preferences?.theme;
  useEffect(() => {
    if (savedTheme) setTheme(savedTheme);
  }, [user?._id, savedTheme, setTheme]);

  // Ctrl/⌘ + K opens global search.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="min-h-screen">
      <Sidebar mobileOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
      <div className="lg:pl-64">
        <Navbar onOpenMenu={() => setMobileNavOpen(true)} onOpenSearch={() => setSearchOpen(true)} />
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
