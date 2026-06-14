import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { SIDEBAR_STORAGE_KEY } from '../constants/navigation';

const DashboardLayout = () => {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    if (typeof window === 'undefined') {
      return false;
    }

    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  });

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(isSidebarCollapsed));
  }, [isSidebarCollapsed]);

  return (
    <div className="min-h-screen bg-transparent text-slate-800">
      <div className="relative min-h-screen overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_12%,rgba(37,99,235,0.1),transparent_24%),radial-gradient(circle_at_88%_0%,rgba(249,115,22,0.1),transparent_18%),radial-gradient(circle_at_90%_80%,rgba(22,163,74,0.07),transparent_22%)]" />
        <div className="relative flex min-h-screen flex-col lg:flex-row">
          <Sidebar
            isOpen={isSidebarOpen}
            isCollapsed={isSidebarCollapsed}
            onClose={() => setIsSidebarOpen(false)}
            onToggleCollapse={() => setIsSidebarCollapsed((current) => !current)}
          />
          <div className="flex min-h-screen flex-1 flex-col">
            <Header
              isSidebarCollapsed={isSidebarCollapsed}
              onMenuToggle={() => setIsSidebarOpen((current) => !current)}
            />
            <main className="flex-1 px-4 pb-6 pt-4 md:px-6 md:pb-8 md:pt-6 xl:px-8">
              <div className="page-stage mx-auto max-w-[112rem]">
                <Outlet />
              </div>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
