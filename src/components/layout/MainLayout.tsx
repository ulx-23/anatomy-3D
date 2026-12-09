import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, search]);
  return null;
}

interface MainLayoutProps {
  children: ReactNode;
  hideFooter?: boolean;
  fullViewport?: boolean;
}

export function MainLayout({ children, hideFooter = false, fullViewport = false }: MainLayoutProps) {
  return (
    <div
      className={`flex flex-col bg-[#F4F7FA] text-[#253448] ${
        fullViewport ? 'h-dvh overflow-hidden' : 'min-h-screen'
      }`}
    >
      <Navbar />
      <main className={fullViewport ? 'flex-1 min-h-0 overflow-hidden' : 'flex-1'}>{children}</main>
      {!hideFooter && !fullViewport && <Footer />}
    </div>
  );
}
