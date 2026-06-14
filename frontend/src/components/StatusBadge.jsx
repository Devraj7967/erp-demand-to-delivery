const StatusBadge = ({ active, label }) => {
  const classes = active
    ? 'border-emerald-200/80 bg-emerald-50 text-emerald-700'
    : 'border-rose-200/80 bg-rose-50 text-rose-700';

  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${classes}`}>
      {label || (active ? 'Active' : 'Inactive')}
    </span>
  );
};

export default StatusBadge;
