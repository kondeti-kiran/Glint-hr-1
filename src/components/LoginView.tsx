import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, Check, CheckCircle2, Eye, EyeOff, Loader2, Volume2, VolumeX } from 'lucide-react';
import { GlintLogo } from './GlintLogo';
import { getSoundEnabled, playGlassLogin, playGlassSelect, setSoundEnabled } from '../utils/glassAudio';

export interface AuthSession {
  identifier: string;
  rememberMe: boolean;
  signedInAt: string;
}

interface LoginViewProps {
  onSignIn: (session: AuthSession) => void;
}

const REMEMBERED_EMAIL_KEY = 'glinthr_remembered_identifier';
const VALID_USERNAME = 'admin';
const VALID_PASSWORD = 'admin@123';

export function LoginView({ onSignIn }: LoginViewProps) {
  const [mode, setMode] = useState<'signin' | 'forgot'>('signin');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [buttonOffset, setButtonOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [soundOn, setSoundOn] = useState<boolean>(() => getSoundEnabled());

  const stageRef = useRef<HTMLDivElement | null>(null);
  const buttonWrapRef = useRef<HTMLDivElement | null>(null);

  // Forgot password state
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  const isCredentialsValid =
    identifier.trim() === VALID_USERNAME && password === VALID_PASSWORD;

  const activeOffset = isCredentialsValid ? { x: 0, y: 0 } : buttonOffset;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REMEMBERED_EMAIL_KEY);
      if (saved) {
        setIdentifier(saved);
        setRememberMe(true);
      }
    } catch {
      // Ignore storage access failures
    }
  }, []);

  const moveButtonAway = () => {
    if (isCredentialsValid || isSubmitting) return;

    const stageWidth = stageRef.current?.clientWidth ?? 348;
    const buttonWidth = buttonWrapRef.current?.offsetWidth ?? 168;
    const maxX = Math.max(44, Math.floor((stageWidth - buttonWidth) / 2) - 2);

    const candidates = [
      { x: -maxX, y: -6 },
      { x: maxX, y: -6 },
      { x: -Math.round(maxX * 0.72), y: 10 },
      { x: Math.round(maxX * 0.72), y: 10 },
      { x: -maxX, y: 6 },
      { x: maxX, y: 6 },
    ];

    const filtered = candidates.filter(
      (pos) => Math.abs(pos.x - buttonOffset.x) > 48 || Math.abs(pos.y - buttonOffset.y) > 8
    );
    const pool = filtered.length > 0 ? filtered : candidates;
    const next = pool[Math.floor(Math.random() * pool.length)];
    setButtonOffset(next);
  };

  const handleSignInSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier) {
      setError('Please enter your username, email, or mobile number.');
      moveButtonAway();
      return;
    }

    if (
      trimmedIdentifier.includes('@') &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedIdentifier)
    ) {
      setError('Please enter a valid email address.');
      moveButtonAway();
      return;
    }

    if (/^[+\d\s-]+$/.test(trimmedIdentifier)) {
      const digitsOnly = trimmedIdentifier.replace(/\D/g, '');
      if (digitsOnly.length !== 10) {
        setError('Please enter a valid 10-digit mobile number.');
        moveButtonAway();
        return;
      }
    }

    if (!password) {
      setError('Please enter your password.');
      moveButtonAway();
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      moveButtonAway();
      return;
    }

    if (trimmedIdentifier !== VALID_USERNAME || password !== VALID_PASSWORD) {
      setError('Invalid username or password.');
      moveButtonAway();
      return;
    }

    playGlassLogin();
    setIsSubmitting(true);

    // Simulated credential verification delay
    await new Promise((resolve) => setTimeout(resolve, 480));

    try {
      if (rememberMe) {
        window.localStorage.setItem(REMEMBERED_EMAIL_KEY, trimmedIdentifier);
      } else {
        window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }
    } catch {
      // Ignore storage failures
    }

    setIsSubmitting(false);
    onSignIn({
      identifier: trimmedIdentifier,
      rememberMe,
      signedInAt: new Date().toISOString(),
    });
  };

  const handleForgotSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setResetError(null);

    const trimmed = resetEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setResetError('Enter a valid work email address to receive reset instructions.');
      return;
    }

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 420));
    setIsSubmitting(false);
    setResetSent(true);
  };

  const openForgotPassword = () => {
    setError(null);
    setResetError(null);
    setResetSent(false);
    setResetEmail(identifier.includes('@') ? identifier : '');
    setMode('forgot');
  };

  const returnToSignIn = () => {
    setResetError(null);
    setResetSent(false);
    setMode('signin');
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#030906] flex flex-col items-center justify-center px-4 py-10">
      {/* Dark forest-green ambient background layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 50% 0%, rgba(16, 85, 52, 0.34) 0%, rgba(7, 36, 22, 0.18) 45%, transparent 75%), radial-gradient(ellipse 55% 45% at 50% 100%, rgba(12, 62, 38, 0.24) 0%, transparent 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full blur-[120px] opacity-35"
        style={{
          background: 'radial-gradient(circle, rgba(52, 211, 153, 0.16) 0%, rgba(6, 46, 28, 0.08) 55%, transparent 75%)',
        }}
      />

      {/* Sound preference toggle */}
      <button
        type="button"
        onClick={() => {
          const next = !soundOn;
          setSoundOn(next);
          setSoundEnabled(next);
          if (next) playGlassSelect();
        }}
        aria-label={soundOn ? 'Mute glass sound effects' : 'Enable glass sound effects'}
        title={soundOn ? 'Sound effects on' : 'Sound effects muted'}
        className="fixed top-5 right-5 z-20 inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#08130d]/80 backdrop-blur-md border border-emerald-200/[0.1] text-[12px] font-medium text-[#9eb9aa] hover:text-white hover:border-emerald-200/[0.2] transition-colors cursor-pointer"
      >
        {soundOn ? (
          <Volume2 className="w-3.5 h-3.5 text-[#6ee7b7]" aria-hidden="true" />
        ) : (
          <VolumeX className="w-3.5 h-3.5 text-[#6e8c7b]" aria-hidden="true" />
        )}
        <span>{soundOn ? 'Sound On' : 'Muted'}</span>
      </button>

      {/* Centered rounded login card */}
      <main className="relative z-10 w-full max-w-[420px]">
        <div
          className="rounded-[22px] bg-[#08130d]/92 backdrop-blur-xl border border-emerald-200/[0.09] px-7 py-9 sm:px-9 sm:py-10 shadow-[0_28px_80px_-16px_rgba(0,0,0,0.88),0_0_1px_rgba(110,231,183,0.18)]"
        >
          {/* GlintHR branding at the top */}
          <div className="flex justify-center mb-7">
            <GlintLogo size="md" />
          </div>

          {mode === 'signin' ? (
            <>
              {/* Heading & Subtitle */}
              <div className="text-center mb-7">
                <h1 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-white leading-tight">
                  Welcome back
                </h1>
                <p className="mt-1.5 text-[14px] text-[#8ba898] leading-relaxed">
                  Enter your credentials to access your account
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 py-3 text-[13px] text-red-200"
                >
                  <AlertCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSignInSubmit} noValidate className="space-y-4">
                {/* Username field */}
                <div>
                  <label
                    htmlFor="glinthr-identifier"
                    className="block text-[13px] font-medium text-[#b9d2c4] mb-1.5"
                  >
                    Username
                  </label>
                  <input
                    id="glinthr-identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Enter username"
                    className="w-full h-11 rounded-xl bg-[#040b07] border border-white/[0.1] px-3.5 text-[14px] text-white placeholder:text-[#526d5e] transition-all duration-150 hover:border-emerald-300/25 focus:outline-none focus:border-[#4ade80]/70 focus:ring-3 focus:ring-[#4ade80]/15"
                  />
                </div>

                {/* Password field with eye toggle */}
                <div>
                  <label
                    htmlFor="glinthr-password"
                    className="block text-[13px] font-medium text-[#b9d2c4] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="glinthr-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Enter your password"
                      className="w-full h-11 rounded-xl bg-[#040b07] border border-white/[0.1] pl-3.5 pr-11 text-[14px] text-white placeholder:text-[#526d5e] transition-all duration-150 hover:border-emerald-300/25 focus:outline-none focus:border-[#4ade80]/70 focus:ring-3 focus:ring-[#4ade80]/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#6e8c7b] hover:text-[#cde5d7] hover:bg-white/[0.04] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ade80]/50 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-[18px] h-[18px]" aria-hidden="true" />
                      ) : (
                        <Eye className="w-[18px] h-[18px]" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Remember me & Forgot Password */}
                <div className="flex items-center justify-between pt-0.5 pb-1">
                  <label className="inline-flex items-center gap-2.5 cursor-pointer group select-none">
                    <span className="relative inline-flex items-center justify-center w-4 h-4">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className="w-4 h-4 rounded-[5px] border border-white/20 bg-[#040b07] transition-all duration-150 peer-hover:border-emerald-300/45 peer-focus-visible:ring-2 peer-focus-visible:ring-[#4ade80]/40 peer-checked:bg-[#4ade80] peer-checked:border-[#4ade80]"
                      />
                      <Check
                        aria-hidden="true"
                        className="pointer-events-none absolute w-3 h-3 text-[#03150b] stroke-[3] opacity-0 peer-checked:opacity-100 transition-opacity duration-150"
                      />
                    </span>
                    <span className="text-[13px] text-[#9eb9aa] group-hover:text-white transition-colors">
                      Remember me
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={openForgotPassword}
                    className="text-[13px] font-medium text-[#6ee7b7] hover:text-[#a7f3d0] transition-colors focus-visible:outline-none focus-visible:underline cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Forgot password?
                  </button>
                </div>

                {/* Rounded Sign In button with glowing mint-green effect (moves around until valid credentials entered) */}
                <div
                  ref={stageRef}
                  className="relative h-14 w-full flex items-center justify-center pt-1"
                >
                  <div
                    ref={buttonWrapRef}
                    onMouseEnter={() => {
                      if (!isCredentialsValid) moveButtonAway();
                    }}
                    onTouchStart={(e) => {
                      if (!isCredentialsValid) {
                        e.preventDefault();
                        moveButtonAway();
                      }
                    }}
                    style={{
                      transform: `translate3d(${activeOffset.x}px, ${activeOffset.y}px, 0)`,
                      transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                    className={isCredentialsValid ? 'w-full' : 'w-[168px] sm:w-[180px]'}
                  >
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      onFocus={() => {
                        if (!isCredentialsValid) moveButtonAway();
                      }}
                      className="mint-glow-btn w-full h-11 rounded-full text-[14px] font-semibold text-[#03170d] tracking-[-0.01em] flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a7f3d0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08130d] whitespace-nowrap"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>Signing in...</span>
                        </>
                      ) : (
                        <span>Sign In</span>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </>
          ) : (
            <>
              {/* Forgot Password Flow */}
              <div className="text-center mb-6">
                <h1 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-white leading-tight">
                  Reset password
                </h1>
                <p className="mt-1.5 text-[14px] text-[#8ba898] leading-relaxed">
                  We will send recovery instructions to your work email
                </p>
              </div>

              {resetError && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 py-3 text-[13px] text-red-200"
                >
                  <AlertCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{resetError}</span>
                </div>
              )}

              {resetSent ? (
                <div className="space-y-5">
                  <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3.5 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#6ee7b7] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="text-[13px] text-[#d1fae5] leading-relaxed">
                      If an account exists for <span className="font-medium text-white">{resetEmail}</span>, a password
                      reset link has been sent.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={returnToSignIn}
                    className="mint-glow-btn w-full h-11 rounded-full text-[14px] font-semibold text-[#03170d] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Return to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="glinthr-reset-email"
                      className="block text-[13px] font-medium text-[#b9d2c4] mb-1.5"
                    >
                      Work email
                    </label>
                    <input
                      id="glinthr-reset-email"
                      type="email"
                      autoComplete="email"
                      value={resetEmail}
                      onChange={(e) => {
                        setResetEmail(e.target.value);
                        if (resetError) setResetError(null);
                      }}
                      placeholder="name@company.com"
                      className="w-full h-11 rounded-xl bg-[#040b07] border border-white/[0.1] px-3.5 text-[14px] text-white placeholder:text-[#526d5e] transition-all duration-150 hover:border-emerald-300/25 focus:outline-none focus:border-[#4ade80]/70 focus:ring-3 focus:ring-[#4ade80]/15"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mint-glow-btn w-full h-11 rounded-full text-[14px] font-semibold text-[#03170d] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Sending link...</span>
                      </>
                    ) : (
                      <span>Send Reset Link</span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={returnToSignIn}
                    className="w-full py-2 inline-flex items-center justify-center gap-1.5 text-[13px] font-medium text-[#8ba898] hover:text-white transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Back to sign in</span>
                  </button>
                </form>
              )}
            </>
          )}
        </div>

        {/* Quiet footer note */}
        <p className="mt-6 text-center text-[12px] text-[#5e7c6c]">
          GlintHR People Platform &middot; Single Sign-On Ready
        </p>
      </main>
    </div>
  );
}
