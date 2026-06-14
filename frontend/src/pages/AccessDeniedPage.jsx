import { Link } from 'react-router-dom';

const AccessDeniedPage = () => {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="card-surface max-w-xl p-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-rose-500">Access Denied</p>
        <h1 className="mt-4 text-3xl font-bold text-slate-900">
          Your role does not have permission to open this page.
        </h1>
        <p className="mt-3 text-sm text-slate-500">
          Role based access is active. Use the sidebar options that match your account.
        </p>
        <Link to="/" className="btn-primary mt-6">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default AccessDeniedPage;

