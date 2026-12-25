import { FormEvent, useState } from 'react';
import { AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { BrandLogo } from './Sidebar';
import { formatAuthError, useAuth } from '../contexts/AuthContext';

type AuthMode = 'login' | 'register' | 'forgot';

export function AuthScreen() {
  const { signInWithGoogle, signInWithEmail, registerWithEmail, resetPassword } =
    useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setInfo(null);
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }

    if (mode === 'forgot') {
      setSubmitting(true);
      try {
        await resetPassword(trimmedEmail);
        setInfo(
          'Password reset link sent. Please check your inbox and spam folder.'
        );
      } catch (err) {
        setError(formatAuthError(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        await registerWithEmail(fullName.trim(), trimmedEmail, password);
        setInfo(
          'Account created! Please verify your email address using the link we sent you.'
        );
      } catch (err) {
        setError(formatAuthError(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmail(trimmedEmail, password);
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-pure-white">
      {/* Left Deep-Navy Brand Panel (matches StratIQ sidebar) */}
      <div className="lg:w-[440px] xl:w-[480px] shrink-0 bg-deep-navy text-pure-white p-8 lg:p-12 flex flex-col justify-between gap-10 border-b lg:border-b-0 lg:border-r border-neutral-20">
        <div className="flex items-center gap-2.5">
          <BrandLogo size={36} />
          <div className="flex flex-col">
            <span className="text-[16px] font-semibold text-pure-white leading-tight">
              StratIQ
            </span>
            <span className="text-[12px] font-medium text-neutral-70 leading-tight">
              Market Research
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-4 max-w-sm">
          <h1 className="text-[28px] lg:text-[32px] font-bold tracking-[-0.5px] leading-tight text-pure-white">
            Discover opportunities. Make smarter business decisions.
          </h1>
          <p className="text-[14px] leading-relaxed text-neutral-70">
            Track competitors, benchmark pricing and features, uncover gaps, and
            export investor-ready PDF &amp; CSV reports from one private workspace.
          </p>
        </div>

        <div className="hidden lg:flex flex-col gap-2.5 text-[13px] text-neutral-70 border-t border-neutral-20 pt-6">
          <div className="flex items-center justify-between">
            <span>Workspace Storage</span>
            <span className="text-pure-white font-medium">Private per account</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Report Export</span>
            <span className="text-pure-white font-medium">PDF &amp; CSV snapshots</span>
          </div>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-pure-white">
        <div className="w-full max-w-md flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="inline-flex items-center gap-1 text-[13px] font-medium text-light-on-surface-variant hover:text-deep-navy self-start mb-2"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to sign in</span>
              </button>
            )}
            <h2 className="text-[24px] font-semibold tracking-[-0.4px] text-deep-navy">
              {mode === 'login' && 'Sign in to StratIQ'}
              {mode === 'register' && 'Create your account'}
              {mode === 'forgot' && 'Reset your password'}
            </h2>
            <p className="text-[14px] text-light-on-surface-variant">
              {mode === 'login' &&
                'Enter your credentials or continue with Google to access your market workspace.'}
              {mode === 'register' &&
                'Set up a private workspace to save competitors, comparisons, and reports.'}
              {mode === 'forgot' &&
                'Enter your account email and we will send you a password reset link.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="bg-error-95 border border-light-error/20 text-light-error rounded-lg px-4 py-3 flex items-start gap-2.5 text-[13px]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div
              role="status"
              className="bg-primary-95 border border-primary-90 text-deep-navy rounded-lg px-4 py-3 flex items-start gap-2.5 text-[13px]"
            >
              <CheckCircle2
                className="w-4 h-4 text-electric-blue shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{info}</span>
            </div>
          )}

          {mode !== 'forgot' && (
            <>
              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleSignIn}
                className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg bg-pure-white border border-neutral-90 text-[14px] font-medium text-deep-navy hover:bg-light-surface-container-low transition-colors disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="flex items-center gap-3 text-[12px] text-neutral-50">
                <div className="flex-1 h-px bg-neutral-90" />
                <span>or with email</span>
                <div className="flex-1 h-px bg-neutral-90" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === 'register' && (
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-deep-navy">
                  Full Name
                </span>
                <input
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Avishi Kapoor"
                  className="px-3.5 py-2.5 rounded-lg border border-neutral-90 text-[14px] text-deep-navy focus:border-electric-blue focus:ring-2 focus:ring-primary-90 outline-none"
                />
              </label>
            )}

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-deep-navy">
                Email Address
              </span>
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="px-3.5 py-2.5 rounded-lg border border-neutral-90 text-[14px] text-deep-navy focus:border-electric-blue focus:ring-2 focus:ring-primary-90 outline-none"
              />
            </label>

            {mode !== 'forgot' && (
              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium text-deep-navy">
                    Password
                  </span>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-[12px] font-medium text-light-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="px-3.5 py-2.5 rounded-lg border border-neutral-90 text-[14px] text-deep-navy focus:border-electric-blue focus:ring-2 focus:ring-primary-90 outline-none"
                />
              </label>
            )}

            {mode === 'register' && (
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-deep-navy">
                  Confirm Password
                </span>
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="px-3.5 py-2.5 rounded-lg border border-neutral-90 text-[14px] text-deep-navy focus:border-electric-blue focus:ring-2 focus:ring-primary-90 outline-none"
                />
              </label>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full px-4 py-2.5 rounded-lg bg-light-primary-container text-light-on-primary-container text-[14px] font-medium hover:bg-light-primary transition-colors disabled:opacity-60 mt-1"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                ? 'Create Account'
                : 'Send Reset Link'}
            </button>
          </form>

          {mode !== 'forgot' && (
            <p className="text-[13px] text-light-on-surface-variant text-center">
              {mode === 'login' ? (
                <>
                  Don&apos;t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="font-medium text-light-primary hover:underline"
                  >
                    Create one
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-medium text-light-primary hover:underline"
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
