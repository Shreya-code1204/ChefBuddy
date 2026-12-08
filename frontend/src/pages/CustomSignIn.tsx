import React, { useState, useEffect } from 'react';
import { useSignIn, useAuth } from '@clerk/react';
import { useNavigate, Link } from 'react-router-dom';
import {
  AlertCircle,
  Loader2,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Check,
  CheckCircle2,
} from 'lucide-react';
import { Input } from '../components/common/Input';
import {
  ChefHatIcon,
  StarPlannerIcon,
  CalendarIcon,
  AlertIcon,
  MailIcon,
  LockIcon,
} from '../components/icons/ChefIcons';
import { FloatingAuthIcons } from '../components/icons/FloatingAuthIcons';

type SignInMode = 'password' | 'verify-mfa' | 'verify-first-factor' | 'reset-code' | 'reset-password';

export const CustomSignIn = () => {
  const { signIn } = useSignIn();
  const { isSignedIn, isLoaded } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<SignInMode>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [code, setCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<{ type: 'error' | 'info'; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isLoaded && isSignedIn) navigate('/dashboard');
  }, [isLoaded, isSignedIn, navigate]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF8F0]">
        <Loader2 className="w-8 h-8 animate-spin text-[#F97316]" strokeWidth={1.75} />
      </div>
    );
  }

  const finalizeAndRedirect = async () => {
    if (!signIn) return;
    const { error: finalizeError } = await signIn.finalize();
    if (finalizeError) {
      setNotice({
        type: 'error',
        message: finalizeError.longMessage || finalizeError.message || 'Sign in could not be finalized.',
      });
      return;
    }
    sessionStorage.setItem('chefbuddy_auth_flow', 'login');
    navigate('/dashboard');
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signIn) return;
    setIsLoading(true);
    setNotice(null);
    try {
      const { error: signInError } = await signIn.password({
        identifier: email.trim(),
        password,
      });

      if (signInError) {
        setNotice({
          type: 'error',
          message: signInError.longMessage || signInError.message || 'Invalid email or password.',
        });
        return;
      }

      if (signIn.status === 'complete') {
        await finalizeAndRedirect();
        return;
      }

      // Returning user on a new device / expired trust requires Client Trust or 2FA verification
      if (signIn.status === 'needs_client_trust' || signIn.status === 'needs_second_factor') {
        const { error: sendError } = await signIn.mfa.sendEmailCode();
        if (sendError) {
          setNotice({
            type: 'error',
            message:
              sendError.longMessage ||
              sendError.message ||
              'Additional verification is required, but we could not send a code.',
          });
          return;
        }
        setCode('');
        setMode('verify-mfa');
        setNotice({
          type: 'info',
          message: `For your security, we sent a 6-digit verification code to ${email.trim()}.`,
        });
        return;
      }

      // Account exists without password strategy (e.g. email-code only)
      if (signIn.status === 'needs_first_factor') {
        const { error: sendError } = await signIn.emailCode.sendCode();
        if (sendError) {
          setNotice({
            type: 'error',
            message: sendError.longMessage || sendError.message || 'Verification is required to sign in.',
          });
          return;
        }
        setCode('');
        setMode('verify-first-factor');
        setNotice({
          type: 'info',
          message: `We sent a sign-in code to ${email.trim()}.`,
        });
        return;
      }

      setNotice({
        type: 'error',
        message: `Sign in requires an unsupported step (${signIn.status}). Please reset your password or contact support.`,
      });
    } catch (err: any) {
      const msg =
        err?.errors?.[0]?.longMessage ||
        err?.errors?.[0]?.message ||
        err?.message ||
        'Something went wrong.';
      setNotice({ type: 'error', message: msg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signIn) return;
    setIsLoading(true);
    setNotice(null);
    try {
      const { error: verifyError } =
        mode === 'verify-mfa'
          ? await signIn.mfa.verifyEmailCode({ code })
          : await signIn.emailCode.verifyCode({ code });

      if (verifyError) {
        setNotice({
          type: 'error',
          message: verifyError.longMessage || verifyError.message || 'Invalid verification code.',
        });
        return;
      }

      if (signIn.status === 'complete') {
        await finalizeAndRedirect();
      } else {
        setNotice({
          type: 'error',
          message: 'Verification succeeded, but sign in is not complete yet.',
        });
      }
    } catch (err: any) {
      setNotice({ type: 'error', message: err?.message || 'Verification failed.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartPasswordReset = async () => {
    if (!signIn) return;
    if (!email.trim()) {
      setNotice({ type: 'error', message: 'Enter your email address first to reset your password.' });
      return;
    }
    setIsLoading(true);
    setNotice(null);
    try {
      const { error: createError } = await signIn.create({ identifier: email.trim() });
      if (createError) {
        setNotice({
          type: 'error',
          message: createError.longMessage || createError.message || 'Could not start password reset.',
        });
        return;
      }
      const { error: sendError } = await signIn.resetPasswordEmailCode.sendCode();
      if (sendError) {
        setNotice({
          type: 'error',
          message: sendError.longMessage || sendError.message || 'Could not send reset code.',
        });
        return;
      }
      setCode('');
      setMode('reset-code');
      setNotice({
        type: 'info',
        message: `We sent a password reset code to ${email.trim()}.`,
      });
    } catch (err: any) {
      setNotice({ type: 'error', message: err?.message || 'Could not start password reset.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signIn) return;
    setIsLoading(true);
    setNotice(null);
    try {
      const { error: verifyError } = await signIn.resetPasswordEmailCode.verifyCode({ code });
      if (verifyError) {
        setNotice({
          type: 'error',
          message: verifyError.longMessage || verifyError.message || 'Invalid reset code.',
        });
        return;
      }
      setMode('reset-password');
    } catch (err: any) {
      setNotice({ type: 'error', message: err?.message || 'Code verification failed.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signIn) return;
    setIsLoading(true);
    setNotice(null);
    try {
      const { error: submitError } = await signIn.resetPasswordEmailCode.submitPassword({
        password: newPassword,
      });
      if (submitError) {
        setNotice({
          type: 'error',
          message: submitError.longMessage || submitError.message || 'Could not update password.',
        });
        return;
      }
      if (signIn.status === 'complete') {
        await finalizeAndRedirect();
      } else {
        setNotice({ type: 'error', message: 'Password updated, please sign in again.' });
        setMode('password');
      }
    } catch (err: any) {
      setNotice({ type: 'error', message: err?.message || 'Could not update password.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!signIn) return;
    setIsLoading(true);
    setNotice(null);
    try {
      const { error: sendError } =
        mode === 'verify-mfa'
          ? await signIn.mfa.sendEmailCode()
          : mode === 'verify-first-factor'
          ? await signIn.emailCode.sendCode()
          : await signIn.resetPasswordEmailCode.sendCode();

      if (sendError) {
        setNotice({ type: 'error', message: sendError.longMessage || sendError.message || 'Failed to resend code.' });
      } else {
        setNotice({ type: 'info', message: 'A new code has been sent to your email.' });
      }
    } catch (err: any) {
      setNotice({ type: 'error', message: err?.message || 'Failed to resend code.' });
    } finally {
      setIsLoading(false);
    }
  };

  const resetToPasswordMode = async () => {
    setMode('password');
    setCode('');
    setNewPassword('');
    setNotice(null);
    await signIn?.reset().catch(() => {});
  };

  return (
    <div className="min-h-screen flex font-sans">
      {/* ── LEFT PANEL ── */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden bg-gradient-to-br from-[#1a0a00] via-[#3d1800] to-[#1a0a00] flex-col justify-between p-12">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(249,115,22,0.35),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_80%,rgba(234,88,12,0.2),transparent_55%)]" />
        <FloatingAuthIcons />

        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-2.5 w-fit">
            <ChefHatIcon className="w-8 h-8" />
            <span className="font-extrabold text-xl tracking-tight text-white">ChefBuddy</span>
          </Link>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#F97316]/15 border border-[#F97316]/25 rounded-full">
            <StarPlannerIcon className="w-4 h-4" />
            <span className="text-xs font-bold text-[#F97316]">AI-Powered Cooking</span>
          </div>

          <h1 className="text-4xl xl:text-5xl font-black text-white leading-tight tracking-tight">
            Cook with
            <br />
            <span className="text-[#F97316]">Confidence.</span>
          </h1>

          <p className="text-[#c7a07a] text-base font-medium leading-relaxed max-w-sm">
            Your personal AI chef is waiting. Get step-by-step guidance, smart meal planning, and stress-free cooking every day.
          </p>

          <div className="flex flex-col gap-3 pt-2">
            {[
              { Icon: StarPlannerIcon, text: 'Real-time AI cooking guidance' },
              { Icon: CalendarIcon, text: 'Smart weekly meal planner' },
              { Icon: AlertIcon, text: 'Emergency panic mode — never burn again' },
            ].map(({ Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm font-medium text-[#e8c9a0]">
                <span className="w-8 h-8 flex items-center justify-center bg-[#FFF8F0]/10 border border-[#F97316]/20 rounded-xl shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                {text}
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-xs text-[#7d5a3a] font-medium">
            "ChefBuddy turned my kitchen disasters into dinner party wins."
          </p>
          <p className="text-xs text-[#5a3e28] mt-1">— A happy home chef</p>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="flex-1 flex flex-col justify-center bg-[#FFFDF9] px-6 py-12 sm:px-10 lg:px-16 xl:px-20">
        <div className="flex lg:hidden items-center gap-2.5 mb-10">
          <ChefHatIcon className="w-8 h-8" />
          <span className="font-extrabold text-lg text-slate-800">ChefBuddy</span>
        </div>

        <div className="w-full max-w-sm mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">
              {mode === 'password' && 'Welcome back'}
              {(mode === 'verify-mfa' || mode === 'verify-first-factor') && 'Verify your identity'}
              {mode === 'reset-code' && 'Reset password'}
              {mode === 'reset-password' && 'Choose new password'}
            </h2>
            <p className="mt-2 text-sm text-slate-500 font-medium">
              {mode === 'password' && 'Sign in to continue your culinary journey'}
              {(mode === 'verify-mfa' || mode === 'verify-first-factor') &&
                `Enter the 6-digit code sent to ${email}`}
              {mode === 'reset-code' && `Enter the reset code sent to ${email}`}
              {mode === 'reset-password' && 'Set a strong new password for your account'}
            </p>
          </div>

          {notice && (
            <div
              className={`mb-6 p-3.5 rounded-base flex items-start gap-2.5 text-sm border ${
                notice.type === 'info'
                  ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                  : 'bg-rose-50 border-rose-100 text-rose-700'
              }`}
            >
              {notice.type === 'info' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" strokeWidth={1.75} />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" strokeWidth={1.75} />
              )}
              <span className="font-medium">{notice.message}</span>
            </div>
          )}

          {mode === 'password' && (
            <form onSubmit={handlePasswordSubmit} className="space-y-5">
              <Input
                label="Email address"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                leftIcon={<MailIcon className="w-[18px] h-[18px]" />}
              />

              <div className="space-y-1.5">
                <div className="flex items-center justify-between px-1">
                  <label className="text-sm font-semibold text-slate-700 select-none">
                    Password
                  </label>
                  <button
                    type="button"
                    disabled={isLoading}
                    className="text-xs font-semibold text-[#9d4300] hover:text-[#F97316] transition cursor-pointer disabled:opacity-50"
                    onClick={handleStartPasswordReset}
                  >
                    Forgot password?
                  </button>
                </div>
                <Input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  leftIcon={<LockIcon className="w-[18px] h-[18px]" />}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="text-slate-400 hover:text-slate-600 transition cursor-pointer flex items-center"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-[18px] h-[18px]" strokeWidth={1.75} />
                      ) : (
                        <Eye className="w-[18px] h-[18px]" strokeWidth={1.75} />
                      )}
                    </button>
                  }
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-base bg-[#F97316] hover:bg-[#ea580c] active:scale-[0.98] text-white font-bold text-sm shadow-soft-md disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.75} />
                ) : (
                  <>
                    Sign In <ArrowRight className="w-4 h-4" strokeWidth={2} />
                  </>
                )}
              </button>
            </form>
          )}

          {(mode === 'verify-mfa' || mode === 'verify-first-factor' || mode === 'reset-code') && (
            <form
              onSubmit={mode === 'reset-code' ? handleResetCodeSubmit : handleVerifyCodeSubmit}
              className="space-y-5"
            >
              <div className="space-y-1.5">
                <label htmlFor="signin-otp" className="block text-sm font-semibold text-slate-700 text-center">
                  6-digit verification code
                </label>
                <input
                  id="signin-otp"
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="w-full text-center tracking-[0.6em] font-extrabold text-2xl py-4 rounded-base border border-[#E5DDD0] bg-[#FFFDF9] text-slate-800 placeholder-slate-300 shadow-soft-sm focus:outline-none focus:ring-2 focus:ring-[#F97316]/15 focus:border-[#9d4300] transition-all duration-200"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || code.length < 6}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-base bg-[#F97316] hover:bg-[#ea580c] active:scale-[0.98] text-white font-bold text-sm shadow-soft-md disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.75} />
                ) : (
                  <>
                    Verify & Continue <Check className="w-4 h-4" strokeWidth={2} />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={resetToPasswordMode}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-600 transition flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} /> Back to sign in
                </button>
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={isLoading}
                  className="text-xs font-semibold text-[#9d4300] hover:text-[#F97316] transition disabled:opacity-50 cursor-pointer"
                >
                  Resend code
                </button>
              </div>
            </form>
          )}

          {mode === 'reset-password' && (
            <form onSubmit={handleResetPasswordSubmit} className="space-y-5">
              <Input
                label="New password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter a strong new password"
                leftIcon={<LockIcon className="w-[18px] h-[18px]" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="text-slate-400 hover:text-slate-600 transition cursor-pointer flex items-center"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-[18px] h-[18px]" strokeWidth={1.75} />
                    ) : (
                      <Eye className="w-[18px] h-[18px]" strokeWidth={1.75} />
                    )}
                  </button>
                }
              />

              <button
                type="submit"
                disabled={isLoading || newPassword.length < 8}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-base bg-[#F97316] hover:bg-[#ea580c] active:scale-[0.98] text-white font-bold text-sm shadow-soft-md disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.75} />
                ) : (
                  <>
                    Update Password <Check className="w-4 h-4" strokeWidth={2} />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={resetToPasswordMode}
                className="w-full text-center text-xs font-semibold text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                Cancel
              </button>
            </form>
          )}

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E5E7EB]" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[#FFFDF9] px-3 text-xs text-slate-400 font-medium">or</span>
            </div>
          </div>

          <p className="text-center text-sm text-slate-500 font-medium">
            Don't have an account?{' '}
            <Link
              to="/sign-up"
              className="inline-flex items-center gap-1 font-bold text-[#9d4300] hover:text-[#F97316] transition"
            >
              Create one free
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
