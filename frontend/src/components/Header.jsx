import { Link, useLocation } from 'react-router-dom';
import {
  FiAlertTriangle,
  FiCalendar,
  FiChevronRight,
  FiCommand,
  FiLogOut,
  FiMenu,
  FiShield,
  FiUser
} from 'react-icons/fi';
import { ERP_ROLES, SYSTEM_ROLE_BADGE, formatRoleLabel } from '../constants/auth';
import { getBreadcrumbs, getPageMeta } from '../constants/navigation';
import { useAuth } from '../context/AuthContext';
import { useDashboard } from '../context/DashboardContext';

const Header = ({ onMenuToggle, isSidebarCollapsed }) => {
  const { user, logout } = useAuth();
  const { summary } = useDashboard();
  const location = useLocation();
  const pageMeta = getPageMeta(location.pathname);
  const breadcrumbs = getBreadcrumbs(location.pathname);
  const todayLabel = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date());

  const handleLogout = async () => {
    await logout();
  };

  const totalAlerts =
    Number(summary?.lowStockAlerts || 0) +
    Number(summary?.delayedOrders || 0) +
    Number(summary?.pendingDeliveries || 0);

  return (
    <header className="sticky top-0 z-20 border-b border-white/60 bg-white/70 backdrop-blur-2xl">
      <div className="px-4 py-4 md:px-6 xl:px-8">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <button
              type="button"
              onClick={onMenuToggle}
              className="inline-flex rounded-2xl border border-slate-200/80 bg-white/95 p-3 text-slate-600 shadow-[0_12px_30px_-24px_rgba(15,23,42,0.4)] transition hover:-translate-y-0.5 hover:text-slate-900 lg:hidden"
            >
              <FiMenu />
            </button>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
                {breadcrumbs.map((crumb, index) => (
                  <div key={`${crumb.label}-${index}`} className="flex items-center gap-2">
                    {crumb.path ? (
                      <Link to={crumb.path} className="rounded-full px-2 py-1 transition hover:bg-white/70 hover:text-slate-900">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="rounded-full px-2 py-1">{crumb.label}</span>
                    )}
                    {index < breadcrumbs.length - 1 ? <FiChevronRight className="text-slate-400" /> : null}
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-brand-100 bg-brand-50/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.28em] text-brand-700">
                  {user?.role === ERP_ROLES.SUPER_ADMIN
                    ? SYSTEM_ROLE_BADGE[ERP_ROLES.SUPER_ADMIN]
                    : SYSTEM_ROLE_BADGE.default}
                </span>
                <span className="rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs font-semibold text-slate-600">
                  {pageMeta.section}
                </span>
                {!isSidebarCollapsed ? (
                  <span className="hidden rounded-full border border-emerald-100 bg-emerald-50/80 px-3 py-1 text-xs font-semibold text-emerald-700 md:inline-flex">
                    Production Ready
                  </span>
                ) : null}
              </div>
              <div className="mt-3">
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">
                  {pageMeta.title}
                </h1>
                <p className="mt-1 max-w-3xl text-sm font-medium text-slate-600">{pageMeta.description}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 xl:justify-end">
            <div className="hidden items-center gap-3 rounded-[24px] border border-white/80 bg-white/90 px-4 py-3 shadow-soft md:flex">
              <div className="rounded-2xl bg-slate-100 p-2.5 text-slate-600">
                <FiCommand />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-slate-400">Quick Nav</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">Use sidebar search for module jump</p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-[24px] border border-white/80 bg-white/90 px-4 py-3 shadow-soft">
              <FiCalendar className="text-brand-700" />
              <span className="text-sm font-semibold text-slate-700">{todayLabel}</span>
            </div>

            <div className="flex items-center gap-3 rounded-[24px] border border-white/80 bg-white/95 px-4 py-3 shadow-soft">
              <div className="rounded-2xl bg-rose-50 p-2.5 text-rose-700">
                <FiAlertTriangle />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-slate-400">Attention</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{totalAlerts || 0} open alerts</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-[24px] border border-white/80 bg-white/95 px-4 py-3 shadow-soft">
              <div className="rounded-2xl bg-brand-50 p-2.5 text-brand-700">
                <FiShield />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
                <p className="text-xs text-slate-500">{formatRoleLabel(user?.role)}</p>
              </div>
              <div className="rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50 to-white p-3 text-brand-700 shadow-[0_18px_32px_-26px_rgba(37,99,235,0.52)]">
                <FiUser />
              </div>
            </div>

            <button type="button" onClick={handleLogout} className="btn-secondary">
              <FiLogOut />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
