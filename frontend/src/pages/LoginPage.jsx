import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiArrowRight, FiBriefcase, FiCheckCircle, FiClock, FiLock, FiMail, FiShield } from 'react-icons/fi';
import { AUTH_HIGHLIGHTS, AUTH_SYSTEM_PILL, getDefaultRouteForUser } from '../constants/auth';
import AuthInputField from '../components/AuthInputField';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const location = useLocation();
  const [formState, setFormState] = useState({
    email: location.state?.registeredEmail || '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const successMessage = location.state?.successMessage || '';

  useEffect(() => {
    if (location.state?.registeredEmail) {
      setFormState((current) => ({
        ...current,
        email: current.email || location.state.registeredEmail
      }));
    }
  }, [location.state]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const authenticatedUser = await login(formState);
      navigate(location.state?.from?.pathname || getDefaultRouteForUser(authenticatedUser), {
        replace: true
      });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(15,118,110,0.12),_transparent_26%),radial-gradient(circle_at_top_right,_rgba(249,115,22,0.12),_transparent_24%),linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_100%)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl overflow-hidden rounded-[36px] border border-white/70 bg-white/80 shadow-[0_30px_80px_rgba(15,23,42,0.12)] backdrop-blur xl:grid-cols-[1.05fr_0.95fr]">
        <div className="relative overflow-hidden bg-slate-950 p-8 text-white sm:p-10 lg:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(20,184,166,0.24),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(249,115,22,0.18),_transparent_26%)]" />
          <div className="relative">
            <div className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white/80">
              <FiBriefcase />
              {AUTH_SYSTEM_PILL.title}
            </div>
            <h1 className="mt-8 max-w-xl text-4xl font-black leading-tight sm:text-5xl">
              Sign in to the ERP workspace your company controls.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-slate-300">
              Multi-tenant access, governed employee roles, and company-isolated operational data
              from login to delivery.
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {AUTH_HIGHLIGHTS.map((highlight) => (
                <div
                  key={highlight}
                  className="rounded-3xl border border-white/10 bg-white/10 px-5 py-5 text-sm font-medium text-slate-100 backdrop-blur"
                >
                  {highlight}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-10 lg:p-12">
          <div className="mx-auto max-w-lg">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-600">
                Welcome Back
              </p>
              <h2 className="mt-3 text-3xl font-black text-slate-900">Sign in to your ERP</h2>
              <p className="mt-2 text-sm leading-7 text-slate-500">
                Use your company email and password. Employee accounts are managed by your company
                administrator.
              </p>
            </div>

            <div className="auth-panel p-5 sm:p-6">
              <div className="mb-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    <FiShield className="text-sm text-brand-600" />
                    Secure
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-700">Company-isolated access</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    <FiClock className="text-sm text-brand-600" />
                    Session
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-700">7-day restore support</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    <FiCheckCircle className="text-sm text-brand-600" />
                    Ready
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-700">Admin-managed employee roles</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {successMessage ? (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                    {successMessage}
                  </div>
                ) : null}

                <AuthInputField
                  label="Email"
                  name="email"
                  type="email"
                  icon={FiMail}
                  value={formState.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                  autoComplete="email"
                  required
                  hint="Use the work email connected to your ERP tenant."
                />

                <AuthInputField
                  label="Password"
                  name="password"
                  type="password"
                  icon={FiLock}
                  value={formState.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />

                {error ? (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                    {error}
                  </div>
                ) : null}

                <button type="submit" className="btn-primary w-full gap-2 py-3.5 text-base" disabled={loading}>
                  <span>{loading ? 'Signing in...' : 'Sign In'}</span>
                  <FiArrowRight />
                </button>
              </form>
            </div>

            <p className="mt-6 text-sm text-slate-500">
              Need a new company workspace?{' '}
              <Link to="/register-company" className="font-semibold text-brand-700">
                Register your company
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
