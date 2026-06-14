import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiArrowRight,
  FiBriefcase,
  FiCheckCircle,
  FiLock,
  FiMail,
  FiPhone,
  FiShield,
  FiUser
} from 'react-icons/fi';
import { AUTH_HIGHLIGHTS, AUTH_SYSTEM_PILL } from '../constants/auth';
import AuthInputField from '../components/AuthInputField';
import { useAuth } from '../context/AuthContext';

const initialState = {
  companyName: '',
  companyEmail: '',
  companyPhone: '',
  adminName: '',
  adminEmail: '',
  password: '',
  confirmPassword: ''
};

const CompanyRegistrationPage = () => {
  const navigate = useNavigate();
  const { registerCompany } = useAuth();
  const [formState, setFormState] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (formState.password !== formState.confirmPassword) {
      setError('Password and confirm password must match.');
      return;
    }

    setLoading(true);

    try {
      const response = await registerCompany(formState);
      navigate('/login', {
        replace: true,
        state: {
          registeredEmail: formState.adminEmail,
          successMessage:
            response.message || 'Company registered successfully. Please sign in to continue.'
        }
      });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to register company.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(15,118,110,0.12),_transparent_26%),radial-gradient(circle_at_top_right,_rgba(249,115,22,0.12),_transparent_24%),linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_100%)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl overflow-hidden rounded-[36px] border border-white/70 bg-white/80 shadow-[0_30px_80px_rgba(15,23,42,0.12)] backdrop-blur xl:grid-cols-[1.05fr_0.95fr]">
        <section className="relative overflow-hidden bg-slate-950 p-8 text-white sm:p-10 lg:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(20,184,166,0.24),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(249,115,22,0.18),_transparent_26%)]" />
          <div className="relative">
            <div className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white/80">
              <FiBriefcase />
              {AUTH_SYSTEM_PILL.title}
            </div>
            <h1 className="mt-8 max-w-xl text-4xl font-black leading-tight sm:text-5xl">
              Launch a company workspace built for real ERP operations.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-slate-300">
              {AUTH_SYSTEM_PILL.subtitle}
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

            <div className="mt-12 rounded-[28px] border border-white/10 bg-white/10 p-6 backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-teal-200/80">
                Provisioning Flow
              </p>
              <div className="mt-4 space-y-3 text-sm text-slate-200">
                <p>1. Create company record.</p>
                <p>2. Create first `COMPANY_ADMIN`.</p>
                <p>3. Start with a company-isolated ERP workspace.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="p-6 sm:p-10 lg:p-12">
          <div className="mx-auto max-w-2xl">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-600">
                Company Registration
              </p>
              <h2 className="mt-3 text-3xl font-black text-slate-900">Create your ERP tenant</h2>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                Public registration is only available for companies. Employee accounts are created
                later by your company administrator.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="auth-panel p-5 sm:p-6">
                <div className="mb-6 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      <FiBriefcase className="text-sm text-brand-600" />
                      Workspace
                    </div>
                    <p className="mt-2 text-sm font-semibold text-slate-700">Create one isolated ERP tenant</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      <FiShield className="text-sm text-brand-600" />
                      Access
                    </div>
                    <p className="mt-2 text-sm font-semibold text-slate-700">Bootstrap your first admin securely</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      <FiCheckCircle className="text-sm text-brand-600" />
                      Launch
                    </div>
                    <p className="mt-2 text-sm font-semibold text-slate-700">Invite employees after setup</p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">
                      Company Information
                    </p>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <AuthInputField
                      label="Company Name"
                      name="companyName"
                      icon={FiBriefcase}
                      value={formState.companyName}
                      onChange={handleChange}
                      placeholder="Northwind Manufacturing"
                      autoComplete="organization"
                      required
                      hint="This becomes the name of your ERP workspace."
                      className="sm:col-span-2"
                    />
                    <AuthInputField
                      label="Company Email"
                      name="companyEmail"
                      type="email"
                      icon={FiMail}
                      value={formState.companyEmail}
                      onChange={handleChange}
                      placeholder="ops@northwind.com"
                      autoComplete="email"
                      required
                    />
                    <AuthInputField
                      label="Company Phone"
                      name="companyPhone"
                      icon={FiPhone}
                      value={formState.companyPhone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      autoComplete="tel"
                      inputMode="tel"
                    />
                  </div>
                </div>
              </div>

              <div className="auth-panel p-5 sm:p-6">
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">
                      Admin Information
                    </p>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <AuthInputField
                      label="Full Name"
                      name="adminName"
                      icon={FiUser}
                      value={formState.adminName}
                      onChange={handleChange}
                      placeholder="Aarav Sharma"
                      autoComplete="name"
                      required
                      className="sm:col-span-2"
                    />
                    <AuthInputField
                      label="Admin Email"
                      name="adminEmail"
                      type="email"
                      icon={FiMail}
                      value={formState.adminEmail}
                      onChange={handleChange}
                      placeholder="admin@northwind.com"
                      autoComplete="email"
                      required
                      hint="We will create the first company administrator with this email."
                      className="sm:col-span-2"
                    />
                    <AuthInputField
                      label="Password"
                      name="password"
                      type="password"
                      icon={FiLock}
                      value={formState.password}
                      onChange={handleChange}
                      placeholder="Create a strong password"
                      autoComplete="new-password"
                      required
                      hint="Use at least 8 characters with a mix of letters, numbers, and symbols."
                    />
                    <AuthInputField
                      label="Confirm Password"
                      name="confirmPassword"
                      type="password"
                      icon={FiLock}
                      value={formState.confirmPassword}
                      onChange={handleChange}
                      placeholder="Repeat the password"
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </div>
              </div>

              {error ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                  {error}
                </div>
              ) : null}

              <button type="submit" className="btn-primary w-full gap-2 py-3" disabled={loading}>
                <span>{loading ? 'Creating workspace...' : 'Create Company Workspace'}</span>
                <FiArrowRight />
              </button>
            </form>

            <p className="mt-6 text-sm text-slate-500">
              Already have a company account?{' '}
              <Link to="/login" className="font-semibold text-brand-700">
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CompanyRegistrationPage;
