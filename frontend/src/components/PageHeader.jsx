import { useLocation } from 'react-router-dom';
import { FiArrowUpRight, FiClock } from 'react-icons/fi';
import { getPageMeta } from '../constants/navigation';

const PageHeader = ({ title, description, action, chips, stats = [], eyebrow, aside }) => {
  const location = useLocation();
  const meta = getPageMeta(location.pathname);
  const resolvedTitle = title || meta.title;
  const resolvedDescription = description || meta.description;
  const resolvedChips = chips || meta.chips || [];

  return (
    <div className="page-shell mb-6">
      <div className="absolute inset-y-0 right-0 w-2/5 bg-[radial-gradient(circle_at_top_right,_rgba(37,99,235,0.12),_transparent_55%),radial-gradient(circle_at_bottom_right,_rgba(249,115,22,0.12),_transparent_42%)]" />
      <div className="relative flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="section-kicker">{eyebrow || meta.section}</span>
            <span className="stat-pill">
              <FiClock className="text-brand-700" />
              Live workspace
            </span>
          </div>
          <h2 className="section-title mt-4">{resolvedTitle}</h2>
          <div className="mt-3 h-1.5 w-28 rounded-full bg-gradient-to-r from-brand-500 via-sky-400 to-orange-400 shadow-[0_10px_24px_-14px_rgba(37,99,235,0.45)]" />
          <p className="section-copy mt-3 max-w-3xl">{resolvedDescription}</p>
          {resolvedChips.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {resolvedChips.map((chip) => (
                <span key={chip} className="stat-pill">
                  <FiArrowUpRight className="text-brand-700" />
                  {chip}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex w-full flex-col gap-4 xl:w-auto xl:min-w-[18rem] xl:max-w-sm">
          {action ? <div className="flex justify-start xl:justify-end">{action}</div> : null}
          {aside ? aside : null}
        </div>
      </div>

      {stats.length ? (
        <div className="relative mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-[24px] border border-white/85 bg-gradient-to-br from-white/90 to-slate-50/80 px-4 py-4 shadow-soft">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-slate-500">{stat.label}</p>
              <p className="mt-3 font-display text-2xl font-extrabold tracking-tight text-slate-950">
                {stat.value}
              </p>
              <p className="mt-2 text-sm font-medium text-slate-600">{stat.description}</p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default PageHeader;
