const Loader = ({ label = 'Loading...', fullScreen = false }) => {
  return (
    <div
      className={`flex items-center justify-center ${
        fullScreen ? 'min-h-screen' : 'min-h-[200px]'
      }`}
    >
      <div className="panel-surface flex items-center gap-4 px-5 py-4">
        <div className="relative">
          <div className="h-11 w-11 rounded-full border-4 border-brand-100 border-t-brand-600 animate-spin" />
          <div className="absolute inset-2 rounded-full bg-brand-50/70" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">{label}</p>
          <p className="text-xs text-slate-500">Preparing the latest operational view.</p>
        </div>
      </div>
    </div>
  );
};

export default Loader;
