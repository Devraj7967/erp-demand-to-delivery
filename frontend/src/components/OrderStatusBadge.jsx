const toneMap = {
  Draft: 'border-slate-200 bg-slate-100 text-slate-700',
  Confirmed: 'border-sky-200 bg-sky-50 text-sky-700',
  'Partially Delivered': 'border-amber-200 bg-amber-50 text-amber-700',
  'Fully Delivered': 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Cancelled: 'border-rose-200 bg-rose-50 text-rose-700',
  'Partially Received': 'border-amber-200 bg-amber-50 text-amber-700',
  'Fully Received': 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Ready: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  'In Progress': 'border-blue-200 bg-blue-50 text-blue-700',
  Completed: 'border-emerald-200 bg-emerald-50 text-emerald-700'
};

const OrderStatusBadge = ({ status }) => {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
        toneMap[status] || 'border-slate-200 bg-slate-100 text-slate-700'
      }`}
    >
      {status}
    </span>
  );
};

export default OrderStatusBadge;
