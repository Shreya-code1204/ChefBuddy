import React, { useState, useEffect } from 'react';
import { useSignUp, useClerk, useAuth } from '@clerk/react';
import { useNavigate, Link } from 'react-router-dom';
import {
  AlertCircle,
  Loader2,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  Check,
} from 'lucide-react';
import { Input } from '../components/common/Input';
import {
  ChefHatIcon,
  StarPlannerIcon,
  CalendarIcon,
  BookIcon,
  ShieldIcon,
  MailIcon,
  LockIcon,
  UserIcon,
} from '../components/icons/ChefIcons';
import { FloatingAuthIcons } from '../components/icons/FloatingAuthIcons';

const STEPS = [
  { label: 'Account', desc: 'Your credentials' },
  { label: 'Verify', desc: 'Check your email' },
  { label: 'Profile', desc: 'Choose username' },
];

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: 'At least 8 characters', pass: password.length >= 8 },
    { label: 'Contains a number', pass: /\d/.test(password) },
    { label: 'Contains a letter', pass: /[a-zA-Z]/.test(password) },
  ];
  const score = checks.filter((c) => c.pass).length;
  const colors = ['bg-red-400', 'bg-amber-400', 'bg-emerald-500'];

  if (!password) return null;

  return (
    <div className="mt-2 space-y-2 px-1">
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
              i < score ? colors[score - 1] : 'bg-slate-100'
            }`}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {checks.map((c) => (
          <span
            key={c.label}
            className={`text-xs font-medium flex items-center gap-1 ${
              c.pass ? 'text-emerald-600' : 'text-slate-400'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                c.pass ? 'bg-emerald-500' : 'bg-slate-200'
              }`}
            />
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export const CustomSignUp = () => {
  const { signUp } = useSignUp();
  const { loaded: isLoaded, setActive } = useClerk();
  const navigate = useNavigate();
  const { isSignedIn } = useAuth();

  useEffect(() => {
    if (isLoaded && isSignedIn) navigate('/dashboard');
  }, [isLoaded, isSignedIn, navigate]);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState('');
  const [username, setUsername] = useState('');
  const [notice, setNotice] = useState<{ type: 'error' | 'info'; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF8F0]">
        <Loader2 className="w-8 h-8 animate-spin text-[#F97316]" strokeWidth={1.75} />
      </div>
    );
  }

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUp) return;
    setIsLoading(true);
    setNotice(null);
    try {
      const { error: createError } = await signUp.create({
        emailAddress: emailAddress.trim(),
        password,
      });
      if (createError) {
        setNotice({
          type: 'error',
          message: createError.longMessage || createError.message || 'Failed to create sign up.',
        });
        return;
      }

      const { error: sendError } = await signUp.verifications.sendEmailCode();
      if (sendError) {
        setNotice({
          type: 'error',
          message: sendError.longMessage || sendError.message || 'Failed to send verification code.',
        });
        return;
      }

      setStep(2);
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

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUp) return;
    setIsLoading(true);
    setNotice(null);
    try {
      const { error: verifyError } = await signUp.verifications.verifyEmailCode({ code });
      if (verifyError) {
        setNotice({
          type: 'error',
          message: verifyError.longMessage || verifyError.message || 'Verification failed. Please check the code.',
        });
        return;
      }

      setStep(3);
    } catch (err: any) {
      const msg =
        err?.errors?.[0]?.longMessage ||
        err?.errors?.[0]?.message ||
        err?.message ||
        'Verification failed.';
      setNotice({ type: 'error', message: msg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStep3Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUp || !setActive) return;
    setIsLoading(true);
    setNotice(null);
    try {
      const isUsernameSupported =
        signUp.requiredFields.includes('username') ||
        signUp.optionalFields.includes('username') ||
        signUp.missingFields.includes('username');

      if (isUsernameSupported && signUp.status !== 'complete') {
        const { error: updateError } = await signUp.update({ username: username.trim() });
        if (updateError) {
          setNotice({
            type: 'error',
            message: updateError.longMessage || updateError.message || 'Failed to set username.',
          });
          return;
        }
      }

      if (signUp.status !== 'complete') {
        const { error: finalizeError } = await signUp.finalize();
        if (finalizeError) {
          setNotice({
            type: 'error',
            message: finalizeError.longMessage || finalizeError.message || 'Failed to finalize sign up.',
          });
          return;
        }
      }

      const sessionId = signUp.createdSessionId;
      if (sessionId) {
        const cleanUsername = username.trim();
        if (cleanUsername) {
          localStorage.setItem('chefbuddy_username', cleanUsername);
        }
        sessionStorage.setItem('chefbuddy_auth_flow', 'signup');
        await setActive({ session: sessionId });
        navigate('/dashboard');
      } else {
        setNotice({ type: 'error', message: 'Sign up could not be completed.' });
      }
    } catch (err: any) {
      const msg =
        err?.errors?.[0]?.longMessage ||
        err?.errors?.[0]?.message ||
        err?.message ||
        'Registration failed.';
      setNotice({ type: 'error', message: msg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!signUp) return;
    setIsLoading(true);
    setNotice(null);
    try {
      const { error: sendError } = await signUp.verifications.sendEmailCode();
      if (sendError) {
        setNotice({
          type: 'error',
          message: sendError.longMessage || sendError.message || 'Failed to resend code.',
        });
      } else {
        setNotice({
          type: 'info',
          message: 'A new verification code has been sent to your email.',
        });
      }
    } catch (err: any) {
      setNotice({ type: 'error', message: err?.message || 'Failed to resend code.' });
    } finally {
      setIsLoading(false);
    }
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
            <span className="text-xs font-bold text-[#F97316]">Join 10,000+ Home Chefs</span>
          </div>

          <h1 className="text-4xl xl:text-5xl font-black text-white leading-tight tracking-tight">
            Start your
            <br />
            <span className="text-[#F97316]">culinary journey.</span>
          </h1>

          <p className="text-[#c7a07a] text-base font-medium leading-relaxed max-w-sm">
            Create your free account in under 2 minutes and unlock personalized recipes, AI coaching, and smart meal planning.
          </p>

          {/* What you get */}
          <div className="flex flex-col gap-3 pt-2">
            {[
              { Icon: StarPlannerIcon, text: 'Free AI recipe recommendations' },
              { Icon: CalendarIcon, text: 'Weekly smart meal planning' },
              { Icon: BookIcon, text: 'Step-by-step cooking lessons' },
            ].map(({ Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm font-medium text-[#e8c9a0]">
                <span className="w-8 h-8 flex items-center justify-center bg-[#FFF8F0]/10 border border-[#F97316]/20 rounded-xl shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                {text}
              </div>
            ))}
          </div>

          {/* Trust badges */}
          <div className="flex items-center gap-4 pt-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#7d5a3a]">
              <ShieldIcon className="w-4 h-4" />
              Secure & private
            </div>
            <div className="text-[#5a3e28] text-xs">•</div>
            <span className="text-xs font-semibold text-[#7d5a3a]">No credit card required</span>
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-xs text-[#7d5a3a] font-medium">
            "I went from burning pasta to hosting dinner parties."
          </p>
          <p className="text-xs text-[#5a3e28] mt-1">— A ChefBuddy success story</p>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="flex-1 flex flex-col justify-center bg-[#FFFDF9] px-6 py-12 sm:px-10 lg:px-16 xl:px-20">
        {/* Mobile logo */}
        <div className="flex lg:hidden items-center gap-2.5 mb-10">
          <ChefHatIcon className="w-8 h-8" />
          <span className="font-extrabold text-lg text-slate-800">ChefBuddy</span>
        </div>

        <div className="w-full max-w-sm mx-auto">
          {/* Step indicators */}
          <div className="flex items-center gap-0 mb-8">
            {STEPS.map((s, i) => {
              const stepNum = (i + 1) as 1 | 2 | 3;
              const isActive = step === stepNum;
              const isDone = step > stepNum;
              return (
                <React.Fragment key={s.label}>
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                        isDone
                          ? 'bg-emerald-500 text-white'
                          : isActive
                          ? 'bg-[#F97316] text-white shadow-soft-sm'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-4 h-4" strokeWidth={2} /> : stepNum}
                    </div>
                    <span
                      className={`text-[10px] font-semibold transition-colors ${
                        isActive
                          ? 'text-[#9d4300]'
                          : isDone
                          ? 'text-emerald-600'
                          : 'text-slate-400'
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 mb-5 mx-1.5 rounded transition-all duration-500 ${
                        step > stepNum
                          ? 'bg-emerald-400'
                          : step === stepNum
                          ? 'bg-gradient-to-r from-[#F97316] to-slate-100'
                          : 'bg-slate-100'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Step header */}
          <div className="mb-6">
            {step === 1 && (
              <>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Create your account</h2>
                <p className="mt-1 text-sm text-slate-500 font-medium">
                  Start your free culinary journey today
                </p>
              </>
            )}
            {step === 2 && (
              <>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Check your inbox</h2>
                <p className="mt-1 text-sm text-slate-500 font-medium">
                  We sent a code to <span className="font-semibold text-slate-700">{emailAddress}</span>
                </p>
              </>
            )}
            {step === 3 && (
              <>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Almost there</h2>
                <p className="mt-1 text-sm text-slate-500 font-medium">Pick your chef username</p>
              </>
            )}
          </div>

          {/* Error / Info banner */}
          {notice && (
            <div
              className={`mb-5 p-3.5 rounded-base flex items-start gap-2.5 text-sm border ${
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

          {/* ── STEP 1: Email + Password ── */}
          {step === 1 && (
            <form onSubmit={handleStep1Submit} className="space-y-5">
              <Input
                label="Email address"
                type="email"
                required
                autoComplete="email"
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
                placeholder="you@example.com"
                leftIcon={<MailIcon className="w-[18px] h-[18px]" />}
              />

              <div>
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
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
                <PasswordStrength password={password} />
              </div>

              <div id="clerk-captcha" />

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-base bg-[#F97316] hover:bg-[#ea580c] active:scale-[0.98] text-white font-bold text-sm shadow-soft-md disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.75} />
                ) : (
                  <>
                    Continue <ArrowRight className="w-4 h-4" strokeWidth={2} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* ── STEP 2: OTP ── */}
          {step === 2 && (
            <form onSubmit={handleStep2Submit} className="space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="otp" className="block text-sm font-semibold text-slate-700 text-center">
                  6-digit verification code
                </label>
                <input
                  id="otp"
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
                    Verify Email <Check className="w-4 h-4" strokeWidth={2} />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setCode('');
                    setNotice(null);
                  }}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-600 transition flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} /> Change email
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

          {/* ── STEP 3: Username ── */}
          {step === 3 && (
            <form onSubmit={handleStep3Submit} className="space-y-5">
              <Input
                label="Choose your chef name"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/\s+/g, '_'))}
                placeholder="Shreya_03"
                description="Letters, numbers, and underscores only"
                leftIcon={<UserIcon className="w-[18px] h-[18px]" />}
              />

              <button
                type="submit"
                disabled={isLoading || username.length < 2}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-base bg-[#F97316] hover:bg-[#ea580c] active:scale-[0.98] text-white font-bold text-sm shadow-soft-md disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.75} />
                ) : (
                  <>
                    Start Cooking <ChefHatIcon className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Sign in link */}
          {step === 1 && (
            <p className="mt-6 text-center text-sm text-slate-500 font-medium">
              Already have an account?{' '}
              <Link
                to="/sign-in"
                className="inline-flex items-center gap-1 font-bold text-[#9d4300] hover:text-[#F97316] transition"
              >
                Sign in
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
