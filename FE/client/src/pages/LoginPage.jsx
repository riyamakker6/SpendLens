import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, LogIn } from 'lucide-react';
import { BrandLogo } from '../assets/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, enterDemoMode } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email: email.trim().toLowerCase(), password });
      showToast('Welcome back to SpendLens!');
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.status === 401
          ? 'Invalid email or password. Please check your credentials.'
          : err.message || 'Unable to log in. Make sure the backend server is running.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = () => {
    enterDemoMode();
    showToast('Quick Demo enabled — sample financial data loaded.');
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-surface-bg flex flex-col justify-center px-4 py-12 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-sky-400/10 blur-3xl" />

      <div className="mx-auto w-full max-w-md space-y-6 relative z-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>

        <div className="sl-card p-7 sm:p-9 shadow-float">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <h1 className="mt-5 text-center text-2xl font-extrabold text-ink">Welcome back</h1>
          <p className="mt-1.5 text-center text-sm text-ink-muted">
            Sign in to access your MongoDB-synced financial suite
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-2" htmlFor="loginEmail">
                Email Address
              </label>
              <input
                id="loginEmail"
                type="email"
                required
                autoComplete="username"
                className="sl-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-2" htmlFor="loginPassword">
                Password
              </label>
              <input
                id="loginPassword"
                type="password"
                required
                autoComplete="current-password"
                className="sl-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="sl-btn-primary w-full py-3"
            >
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-line" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">OR</span>
            <div className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={handleDemo}
            className="sl-btn-secondary w-full py-2.5"
          >
            <Sparkles className="h-4 w-4 text-brand-600" />
            Quick Demo Sign In
          </button>

          <p className="mt-6 text-center text-xs text-ink-muted">
            Don&apos;t have an account?{' '}
            <Link to="/signup" className="font-bold text-brand-600 hover:underline">
              Sign up free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
