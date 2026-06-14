import { FiArrowDownRight, FiArrowUpRight, FiMinus } from 'react-icons/fi';

const accentMap = {
  brand: 'from-brand-50 via-white to-brand-50/40 text-brand-700',
  orange: 'from-orange-50 via-white to-orange-50/50 text-orange-600',
  slate: 'from-slate-100 via-white to-slate-50 text-slate-700',
  success: 'from-emerald-50 via-white to-emerald-50/60 text-emerald-700',
  critical: 'from-rose-50 via-white to-rose-50/60 text-rose-700'
};

const trendMap = {
  up: {
    icon: FiArrowUpRight,
    className: 'bg-emerald-50 text-emerald-700'
  },
  down: {
    icon: FiArrowDownRight,
    className: 'bg-rose-50 text-rose-700'
  },
  neutral: {
    icon: FiMinus,
    className: 'bg-slate-100 text-slate-700'
  }
};

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'brand',
  trend,
  progress,
  footer
}) => {
  const trendConfig = trend ? trendMap[trend.direction || 'neutral'] || trendMap.neutral : null;
  const TrendIcon = trendConfig?.icon;

  return (
    <div className="panel-surface p-5">
      <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent" />
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-600">{title}</p>
          <p className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950">{value}</p>
          <p className="mt-2 text-sm font-medium leading-6 text-slate-600">{subtitle}</p>
        </div>
        <div
          className={`rounded-[24px] border border-white/80 bg-gradient-to-br p-3.5 shadow-[0_18px_34px_-26px_rgba(15,23,42,0.45)] ${
            accentMap[accent] || accentMap.brand
          }`}
        >
          <Icon className="text-xl" />
        </div>
      </div>

      {trend ? (
        <div className="relative mt-4 flex items-center justify-between gap-3">
          <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${trendConfig.className}`}>
            {TrendIcon ? <TrendIcon /> : null}
            {trend.value}
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
            {trend.label || 'vs previous period'}
          </p>
        </div>
      ) : null}

      {typeof progress === 'number' ? (
        <div className="relative mt-4">
          <div className="h-2 rounded-full bg-slate-100">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-brand-500 to-brand-600 transition-all duration-500"
              style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
            />
          </div>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
            {progress}% target coverage
          </p>
        </div>
      ) : null}

      {footer ? <div className="relative mt-4 text-sm font-medium text-slate-600">{footer}</div> : null}
    </div>
  );
};

export default StatCard;
