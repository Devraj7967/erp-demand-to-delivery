import { useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  FiChevronDown,
  FiChevronLeft,
  FiChevronsLeft,
  FiChevronsRight,
  FiGrid,
  FiSearch
} from 'react-icons/fi';
import { ERP_ROLES, formatRoleLabel } from '../constants/auth';
import {
  buildNavigationSearchString,
  getBadgeValueForItem,
  getNavigationSections
} from '../constants/navigation';
import { useAuth } from '../context/AuthContext';
import { useDashboard } from '../context/DashboardContext';

const sectionTheme = {
  dashboard: {
    tint: 'from-sky-500/18 via-blue-500/10 to-transparent',
    header: 'text-sky-200',
    chip: 'bg-sky-400/[0.16] text-sky-50 border-sky-300/[0.24]',
    icon: 'from-sky-400/[0.26] to-blue-500/[0.26]',
    active: 'from-sky-500 via-blue-600 to-indigo-600',
    hoverClass: 'hover:from-sky-500/20 hover:via-blue-500/12 hover:to-indigo-500/8',
    edge: 'from-sky-300 via-blue-400 to-indigo-400',
    glow: 'shadow-[0_22px_44px_-22px_rgba(37,99,235,0.82)]'
  },
  operations: {
    tint: 'from-violet-500/18 via-indigo-500/10 to-transparent',
    header: 'text-violet-200',
    chip: 'bg-violet-400/[0.16] text-violet-50 border-violet-300/[0.24]',
    icon: 'from-violet-400/[0.26] to-indigo-500/[0.26]',
    active: 'from-violet-500 via-indigo-600 to-fuchsia-600',
    hoverClass: 'hover:from-violet-500/20 hover:via-indigo-500/12 hover:to-fuchsia-500/8',
    edge: 'from-violet-300 via-indigo-400 to-fuchsia-400',
    glow: 'shadow-[0_22px_44px_-22px_rgba(99,102,241,0.78)]'
  },
  finance: {
    tint: 'from-amber-500/18 via-orange-500/10 to-transparent',
    header: 'text-amber-200',
    chip: 'bg-amber-400/[0.16] text-amber-50 border-amber-300/[0.24]',
    icon: 'from-amber-400/[0.26] to-orange-500/[0.26]',
    active: 'from-amber-500 via-orange-500 to-rose-500',
    hoverClass: 'hover:from-amber-500/20 hover:via-orange-500/12 hover:to-rose-500/8',
    edge: 'from-amber-300 via-orange-400 to-rose-400',
    glow: 'shadow-[0_22px_44px_-22px_rgba(249,115,22,0.72)]'
  },
  crm: {
    tint: 'from-emerald-500/18 via-teal-500/10 to-transparent',
    header: 'text-emerald-200',
    chip: 'bg-emerald-400/[0.16] text-emerald-50 border-emerald-300/[0.24]',
    icon: 'from-emerald-400/[0.26] to-teal-500/[0.26]',
    active: 'from-emerald-500 via-teal-600 to-cyan-600',
    hoverClass: 'hover:from-emerald-500/20 hover:via-teal-500/12 hover:to-cyan-500/8',
    edge: 'from-emerald-300 via-teal-400 to-cyan-400',
    glow: 'shadow-[0_22px_44px_-22px_rgba(16,185,129,0.72)]'
  },
  reports: {
    tint: 'from-fuchsia-500/18 via-pink-500/10 to-transparent',
    header: 'text-fuchsia-200',
    chip: 'bg-fuchsia-400/[0.16] text-fuchsia-50 border-fuchsia-300/[0.24]',
    icon: 'from-fuchsia-400/[0.26] to-pink-500/[0.26]',
    active: 'from-fuchsia-500 via-pink-600 to-rose-600',
    hoverClass: 'hover:from-fuchsia-500/20 hover:via-pink-500/12 hover:to-rose-500/8',
    edge: 'from-fuchsia-300 via-pink-400 to-rose-400',
    glow: 'shadow-[0_22px_44px_-22px_rgba(217,70,239,0.72)]'
  },
  settings: {
    tint: 'from-cyan-500/18 via-slate-500/10 to-transparent',
    header: 'text-cyan-200',
    chip: 'bg-cyan-400/[0.16] text-cyan-50 border-cyan-300/[0.24]',
    icon: 'from-cyan-400/[0.26] to-slate-400/[0.26]',
    active: 'from-cyan-500 via-sky-600 to-blue-700',
    hoverClass: 'hover:from-cyan-500/20 hover:via-sky-500/12 hover:to-blue-500/8',
    edge: 'from-cyan-300 via-sky-400 to-blue-400',
    glow: 'shadow-[0_22px_44px_-22px_rgba(14,165,233,0.72)]'
  }
};

const Sidebar = ({ isOpen, isCollapsed, onClose, onToggleCollapse }) => {
  const { user } = useAuth();
  const { summary } = useDashboard();
  const [query, setQuery] = useState('');
  const [expandedSections, setExpandedSections] = useState({});

  const sections = useMemo(() => {
    const searchValue = query.trim().toLowerCase();

    return getNavigationSections(user?.role)
      .map((section) => ({
        ...section,
        items: section.items.filter((item) =>
          searchValue ? buildNavigationSearchString(item).includes(searchValue) : true
        )
      }))
      .filter((section) => section.items.length > 0);
  }, [query, user?.role]);

  return (
    <>
      <button
        type="button"
        aria-label="Close navigation"
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-sm transition duration-300 lg:hidden ${
          isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex ${isCollapsed ? 'lg:w-24' : 'lg:w-[19rem]'} w-[86vw] max-w-[19rem] -translate-x-full flex-col border-r border-white/10 bg-slate-950/96 text-white shadow-float transition duration-300 lg:sticky lg:top-0 lg:z-10 lg:h-screen lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : ''
        }`}
      >
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.32),rgba(2,6,23,0.08)),radial-gradient(circle_at_top_left,rgba(59,130,246,0.24),transparent_24%),radial-gradient(circle_at_80%_10%,rgba(168,85,247,0.16),transparent_20%),radial-gradient(circle_at_bottom_left,rgba(34,197,94,0.08),transparent_30%)]" />
        <div className="pointer-events-none absolute inset-x-3 top-3 h-32 rounded-[28px] bg-gradient-to-br from-white/[0.08] via-white/[0.03] to-transparent blur-2xl" />
        <div className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-white/16 to-transparent" />

        <div className="relative flex h-full flex-col">
          <div className={`border-b border-white/10 px-4 py-4 ${isCollapsed ? 'lg:px-3' : ''}`}>
            <div className="flex items-start justify-between gap-3">
              <div className={`min-w-0 ${isCollapsed ? 'mx-auto text-center' : ''}`}>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/12 bg-gradient-to-br from-blue-500/30 via-indigo-500/18 to-cyan-400/22 text-white shadow-[0_18px_34px_-18px_rgba(37,99,235,0.65)]">
                  <FiGrid className="text-lg" />
                </div>

                {!isCollapsed ? (
                  <>
                    <h2 className="mt-3 font-display text-lg font-bold tracking-tight text-white drop-shadow-[0_1px_12px_rgba(255,255,255,0.12)]">
                      {user?.role === ERP_ROLES.SUPER_ADMIN ? 'ERP Control' : 'Demand to Delivery'}
                    </h2>
                    <p className="mt-1 truncate text-sm font-medium text-slate-200/90">
                      {user?.company?.name || 'Enterprise Workspace'}
                    </p>
                    <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.08] px-3 py-1.5">
                      <span className="status-dot bg-sky-300 shadow-[0_0_0_4px_rgba(125,211,252,0.12)]" />
                      <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-slate-100/90">
                        {formatRoleLabel(user?.role)}
                      </p>
                    </div>
                  </>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  className="hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.12] to-white/[0.05] p-2.5 text-white/80 transition hover:border-white/20 hover:from-blue-500/20 hover:to-indigo-500/16 hover:text-white lg:inline-flex"
                  aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                  {isCollapsed ? <FiChevronsRight /> : <FiChevronsLeft />}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.12] to-white/[0.05] p-2.5 text-white/80 transition hover:border-white/20 hover:from-blue-500/20 hover:to-indigo-500/16 hover:text-white lg:hidden"
                >
                  <FiChevronLeft />
                </button>
              </div>
            </div>

            {!isCollapsed ? (
              <div className="mt-4">
                <div className="relative">
                  <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                  <input
                    className="w-full rounded-2xl border border-white/12 bg-[linear-gradient(135deg,rgba(15,23,42,0.64),rgba(30,41,59,0.32))] py-3 pl-10 pr-4 text-sm font-medium text-white outline-none transition placeholder:text-white/55 focus:border-sky-300/35 focus:bg-[linear-gradient(135deg,rgba(30,41,59,0.74),rgba(37,99,235,0.22))] focus:shadow-[0_0_0_4px_rgba(59,130,246,0.14)]"
                    placeholder="Search modules"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </div>
              </div>
            ) : null}
          </div>

          <nav className={`flex-1 overflow-y-auto px-3 py-4 ${isCollapsed ? 'lg:px-2' : ''}`}>
            <div className="space-y-4">
              {sections.map((section) => {
                const isExpanded = expandedSections[section.id] ?? true;
                const theme = sectionTheme[section.id] || sectionTheme.dashboard;

                return (
                  <div
                    key={section.id}
                    className="rounded-[24px] border border-white/8 bg-[linear-gradient(135deg,rgba(15,23,42,0.42),rgba(15,23,42,0.18))] p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                  >
                    {!isCollapsed ? (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSections((current) => ({
                            ...current,
                            [section.id]: !isExpanded
                          }))
                        }
                        className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition hover:bg-white/[0.04]"
                      >
                        <span className={`inline-flex h-2.5 w-2.5 rounded-full bg-gradient-to-br ${theme.edge}`} />
                        <span className={`min-w-0 flex-1 text-[11px] font-bold uppercase tracking-[0.28em] ${theme.header}`}>
                          {section.label}
                        </span>
                        <FiChevronDown
                          className={`text-slate-300/80 transition ${isExpanded ? 'rotate-0' : '-rotate-90'}`}
                        />
                      </button>
                    ) : (
                      <div className={`px-1 py-2 text-center text-[10px] font-bold uppercase tracking-[0.24em] ${theme.header}`}>
                        {section.label.slice(0, 2)}
                      </div>
                    )}

                    {isExpanded || isCollapsed ? (
                      <div className="mt-1 space-y-1">
                        {section.items.map((item) => {
                          const Icon = item.icon;
                          const badgeValue = getBadgeValueForItem(item, summary);

                          return (
                            <NavLink
                              key={item.path}
                              to={item.path}
                              end={item.path === '/'}
                              onClick={onClose}
                              title={item.label}
                              className={({ isActive }) =>
                                `group relative flex items-center gap-3 overflow-hidden rounded-2xl border px-3 py-3 text-sm font-semibold transition duration-200 ${
                                  isCollapsed ? 'justify-center px-2' : ''
                                } ${
                                  isActive
                                    ? `border-white/12 bg-gradient-to-r ${theme.active} text-white ${theme.glow}`
                                    : `border-transparent bg-gradient-to-r text-white/90 hover:border-white/10 ${theme.hoverClass} hover:text-white hover:shadow-[0_18px_34px_-24px_rgba(15,23,42,0.45)]`
                                }`
                              }
                            >
                              {({ isActive }) => (
                                <>
                                  <span
                                    className={`pointer-events-none absolute inset-y-1 left-0 w-1 rounded-r-full bg-gradient-to-b ${theme.edge} transition duration-200 ${
                                      isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-80'
                                    }`}
                                  />
                                  <span
                                    className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${
                                      isActive ? theme.tint : 'from-transparent via-transparent to-transparent'
                                    } opacity-70`}
                                  />
                                  <span
                                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                                      isCollapsed
                                        ? `bg-gradient-to-br ${theme.icon} shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]`
                                        : `bg-gradient-to-br ${theme.icon} transition group-hover:scale-105 group-hover:shadow-[0_12px_24px_-18px_rgba(255,255,255,0.3)]`
                                    } ${isActive ? 'shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_12px_24px_-16px_rgba(255,255,255,0.18)]' : ''}`}
                                  >
                                    <Icon className="text-lg" />
                                  </span>

                                  {!isCollapsed ? (
                                    <>
                                      <span className={`min-w-0 flex-1 truncate font-semibold tracking-[-0.01em] ${isActive ? 'text-white drop-shadow-[0_1px_8px_rgba(255,255,255,0.18)]' : ''}`}>
                                        {item.label}
                                      </span>
                                      {badgeValue ? (
                                        <span className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${theme.chip}`}>
                                          {badgeValue}
                                        </span>
                                      ) : null}
                                    </>
                                  ) : badgeValue ? (
                                    <span className="absolute right-1 top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
                                      {badgeValue}
                                    </span>
                                  ) : null}
                                </>
                              )}
                            </NavLink>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </nav>

        </div>
      </aside>
    </>
  );
};

export default Sidebar;
