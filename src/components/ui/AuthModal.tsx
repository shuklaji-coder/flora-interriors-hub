import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  updateProfile,
} from 'firebase/auth';
import {
  ArrowRight,
  Building2,
  Check,
  Eye,
  EyeOff,
  Home,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import { showroomConfig } from '../../config/showroomConfig';
import {
  auth,
  googleProvider,
  isFirebaseConfigured,
  mapFirebaseAuthError,
} from '../../lib/firebase';
import { useShowroomStore } from '../../store/useShowroomStore';
import { filterOrdersForUser } from '../../utils/orderFilters';

function GoogleLogo({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function AuthModal() {
  const prefersReducedMotion = useReducedMotion();

  const isAuthOpen = useShowroomStore((s) => s.isAuthOpen);
  const authMode = useShowroomStore((s) => s.authMode);
  const userProfile = useShowroomStore((s) => s.userProfile);
  const wishlistIds = useShowroomStore((s) => s.wishlistIds);
  const cart = useShowroomStore((s) => s.cart);
  const orders = useShowroomStore((s) => s.orders);

  const setAuthOpen = useShowroomStore((s) => s.setAuthOpen);
  const setOrdersOpen = useShowroomStore((s) => s.setOrdersOpen);
  const setAuthMode = useShowroomStore((s) => s.setAuthMode);
  const setUserFromFirebase = useShowroomStore((s) => s.setUserFromFirebase);
  const setUserRole = useShowroomStore((s) => s.setUserRole);
  const logoutPlaceholder = useShowroomStore((s) => s.logoutPlaceholder);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<'Homeowner' | 'Interior Designer / Trade'>(
    'Homeowner'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGooglePending, setIsGooglePending] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{
    title: string;
    subtitle: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthOpen) {
      setIsSubmitting(false);
      setIsGooglePending(false);
      setSuccessInfo(null);
      setErrorMsg(null);
      setNoticeMsg(null);
    }
  }, [isAuthOpen]);

  useEffect(() => {
    if (!isAuthOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAuthOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isAuthOpen, setAuthOpen]);

  const passwordStrength = useMemo(() => {
    if (!password) return 0;
    let score = 1;
    if (password.length >= 6) score += 1;
    if (/[A-Z0-9]/.test(password)) score += 1;
    if (password.length >= 10 && /[^A-Za-z0-9]/.test(password)) score += 1;
    return Math.min(4, score);
  }, [password]);

  const showSuccessAndClose = (title: string, subtitle: string) => {
    setSuccessInfo({ title, subtitle });
    const holdMs = prefersReducedMotion ? 260 : 850;
    window.setTimeout(() => {
      setAuthOpen(false);
      setSuccessInfo(null);
    }, holdMs);
  };

  const handleGoogleAuth = async () => {
    if (!isFirebaseConfigured || !auth) {
      setErrorMsg('Firebase is not configured. Check your .env settings.');
      return;
    }

    setErrorMsg(null);
    setNoticeMsg(null);
    setIsGooglePending(true);

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const displayName =
        user.displayName || user.email?.split('@')[0] || 'Google Client';
      setUserFromFirebase({
        uid: user.uid,
        name: displayName,
        email: user.email || '',
        photoUrl: user.photoURL,
        provider: 'google',
        roleOverride: authMode === 'signup' ? role : undefined,
      });
      showSuccessAndClose(
        'Signed in with Google',
        `Welcome, ${displayName}`
      );
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectError) {
          setErrorMsg(mapFirebaseAuthError(redirectError));
        }
      } else {
        setErrorMsg(mapFirebaseAuthError(error));
      }
    } finally {
      setIsGooglePending(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFirebaseConfigured || !auth) {
      setErrorMsg('Firebase is not configured. Check your .env settings.');
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setErrorMsg(null);
    setNoticeMsg(null);
    setIsSubmitting(true);

    try {
      if (authMode === 'signup') {
        const cleanName = name.trim() || cleanEmail.split('@')[0] || 'Client';
        const cred = await createUserWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );
        await updateProfile(cred.user, { displayName: cleanName }).catch(
          () => {}
        );
        setUserFromFirebase({
          uid: cred.user.uid,
          name: cleanName,
          email: cred.user.email || cleanEmail,
          photoUrl: cred.user.photoURL,
          provider: 'email',
          roleOverride: role,
        });
        showSuccessAndClose(`Welcome, ${cleanName}`, `${role} pass ready`);
      } else {
        const cred = await signInWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );
        const resolvedName =
          cred.user.displayName || cleanEmail.split('@')[0] || 'Client';
        setUserFromFirebase({
          uid: cred.user.uid,
          name: resolvedName,
          email: cred.user.email || cleanEmail,
          photoUrl: cred.user.photoURL,
          provider: 'email',
        });
        showSuccessAndClose('Welcome Back', cred.user.email || cleanEmail);
      }
    } catch (error) {
      setErrorMsg(mapFirebaseAuthError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!auth) return;
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Enter your email above first to receive a password reset link.');
      return;
    }
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setNoticeMsg(`Password reset email sent to ${cleanEmail}. Check your inbox.`);
    } catch (error) {
      setErrorMsg(mapFirebaseAuthError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalBagCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const myOrderCount = useMemo(
    () => filterOrdersForUser(orders, userProfile).length,
    [orders, userProfile]
  );
  const busy = isSubmitting || isGooglePending;

  return (
    <AnimatePresence>
      {isAuthOpen && (
        <motion.div
          key="auth-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={() => setAuthOpen(false)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0b1f19]/65 p-3 sm:p-6 backdrop-blur-md"
        >
          <motion.div
            key="auth-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Flora Interiors Hub Client Authentication"
            onClick={(e) => e.stopPropagation()}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 26, scale: 0.96 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 18, scale: 0.97 }
            }
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="relative grid w-full max-w-4xl overflow-hidden rounded-[28px] border border-[#b9975b]/30 bg-[#f6f1e9] shadow-[0_32px_90px_-18px_rgba(9,26,21,0.55)] md:grid-cols-[1.02fr_1.15fr]"
          >
            {/* Close button */}
            <motion.button
              whileHover={
                prefersReducedMotion ? undefined : { rotate: 90, scale: 1.06 }
              }
              whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
              type="button"
              aria-label="Close authentication modal"
              onClick={() => setAuthOpen(false)}
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#133329]/15 bg-white/85 text-[#133329] shadow-sm backdrop-blur-sm transition hover:border-[#b9975b] hover:bg-white"
            >
              <X className="h-4 w-4" />
            </motion.button>

            {/* Left Editorial Showcase Panel */}
            <div className="relative hidden flex-col justify-between overflow-hidden bg-[#133329] p-8 text-[#f6f1e9] md:flex">
              {!prefersReducedMotion && (
                <>
                  <motion.div
                    aria-hidden="true"
                    animate={{
                      x: [0, 18, -8, 0],
                      y: [0, -14, 10, 0],
                      scale: [1, 1.08, 0.96, 1],
                    }}
                    transition={{
                      duration: 11,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#b9975b]/20 blur-3xl"
                  />
                  <motion.div
                    aria-hidden="true"
                    animate={{
                      x: [0, -16, 12, 0],
                      y: [0, 16, -10, 0],
                    }}
                    transition={{
                      duration: 14,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute -bottom-20 -left-16 h-72 w-72 rounded-full bg-[#245c4b]/45 blur-3xl"
                  />
                </>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #d4b475 1px, transparent 1px), linear-gradient(to bottom, #d4b475 1px, transparent 1px)',
                  backgroundSize: '42px 42px',
                }}
              />

              <div className="relative z-10">
                <div className="mb-4 inline-flex h-20 w-24 items-center justify-center overflow-hidden rounded-2xl border border-[#d4b475]/50 bg-[#FEF8EC] p-1.5 shadow-lg">
                  <img
                    src="/flora-logo.jpg"
                    alt="Flora Interiors Hub"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#d4b475]/35 bg-white/5 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-[#d4b475]">
                  <Sparkles className="h-3 w-3" />
                  Client & Trade Atelier
                </div>

                <h2 className="mt-5 font-serif text-3xl leading-[1.15] font-medium tracking-tight text-white">
                  {showroomConfig.brand.name}
                </h2>
                <p className="mt-3 text-xs leading-relaxed text-[#f6f1e9]/75">
                  Sign in instantly with Google to save curated finishes, request sample swatch boxes, and sync your architectural showroom bag.
                </p>
              </div>

              <div className="relative z-10 my-6 space-y-2.5">
                {[
                  {
                    title: '1-Click Google Sign-In',
                    desc: 'Verified Firebase Authentication — no lengthy forms.',
                  },
                  {
                    title: 'Material Swatch & BOQ Sync',
                    desc: 'Save hardware, lighting & upholstery picks.',
                  },
                  {
                    title: 'Architect & Homeowner Modes',
                    desc: 'Tailored showroom & consultation workspace.',
                  },
                ].map((item, idx) => (
                  <motion.div
                    key={item.title}
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, x: -14 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + idx * 0.08, duration: 0.35 }}
                    className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3 backdrop-blur-sm"
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#b9975b]/25 text-[#d4b475]">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-white">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#f6f1e9]/65">
                        {item.desc}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4 text-[10px] uppercase tracking-[0.18em] text-[#f6f1e9]/55">
                <span>Secured by Firebase</span>
                <span className="text-[#d4b475]">OAuth 2.0 Verified</span>
              </div>
            </div>

            {/* Right Interactive Auth Panel */}
            <div className="relative flex flex-col justify-center p-6 sm:p-8">
              <AnimatePresence mode="wait">
                {successInfo ? (
                  <motion.div
                    key="auth-success"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className="flex min-h-[380px] flex-col items-center justify-center text-center"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 18,
                      }}
                      className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[#133329] text-[#d4b475] shadow-xl"
                    >
                      {!prefersReducedMotion && (
                        <motion.span
                          initial={{ scale: 0.9, opacity: 0.7 }}
                          animate={{ scale: 1.5, opacity: 0 }}
                          transition={{ duration: 0.9, repeat: Infinity }}
                          className="absolute inset-0 rounded-full border-2 border-[#b9975b]"
                        />
                      )}
                      <Check className="h-9 w-9 stroke-[2.5]" />
                    </motion.div>
                    <h3 className="mt-5 font-serif text-3xl font-medium text-[#133329]">
                      {successInfo.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#133329]/70">
                      {successInfo.subtitle}
                    </p>
                  </motion.div>
                ) : userProfile ? (
                  <motion.div
                    key="auth-signed-in"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="space-y-5"
                  >
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#133329]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#133329]">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#b9975b]" />
                      Verified Client Pass
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-[#133329]/15 bg-white p-4 shadow-sm">
                      {userProfile.photoUrl ? (
                        <img
                          src={userProfile.photoUrl}
                          alt={userProfile.name}
                          referrerPolicy="no-referrer"
                          className="h-14 w-14 shrink-0 rounded-2xl object-cover ring-2 ring-[#b9975b]/40"
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#133329] font-serif text-xl font-semibold text-[#d4b475]">
                          {userProfile.avatarInitials}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate font-serif text-xl font-medium text-[#133329]">
                            {userProfile.name}
                          </p>
                          {userProfile.provider === 'google' && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#133329]/10 bg-[#f6f1e9] px-2 py-0.5 text-[10px] font-medium text-[#133329]">
                              <GoogleLogo className="h-3 w-3" />
                              Google
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-[#133329]/65">
                          {userProfile.email}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {(
                            ['Homeowner', 'Interior Designer / Trade'] as const
                          ).map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => setUserRole(r)}
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider transition ${
                                userProfile.role === r
                                  ? 'bg-[#133329] text-[#d4b475]'
                                  : 'bg-[#f6f1e9] text-[#133329]/65 hover:text-[#133329]'
                              }`}
                            >
                              {r === 'Homeowner' ? 'Homeowner' : 'Trade'}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-2xl border border-[#133329]/10 bg-white/75 p-3">
                        <p className="text-[10px] uppercase tracking-[0.14em] text-[#133329]/55">
                          Saved
                        </p>
                        <p className="mt-1 font-serif text-2xl font-medium text-[#133329]">
                          {wishlistIds.length}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#133329]/10 bg-white/75 p-3">
                        <p className="text-[10px] uppercase tracking-[0.14em] text-[#133329]/55">
                          Bag
                        </p>
                        <p className="mt-1 font-serif text-2xl font-medium text-[#133329]">
                          {totalBagCount}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOrdersOpen(true)}
                        className="rounded-2xl border border-[#b9975b]/35 bg-white p-3 text-left transition hover:border-[#b9975b] hover:shadow-sm"
                      >
                        <p className="text-[10px] uppercase tracking-[0.14em] text-[#9b7a3d]">
                          My Orders
                        </p>
                        <p className="mt-1 font-serif text-2xl font-medium text-[#133329]">
                          {myOrderCount}
                        </p>
                      </button>
                    </div>

                    <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => setOrdersOpen(true)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#133329]/20 bg-white py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#133329] transition hover:border-[#b9975b]"
                      >
                        My Orders ({myOrderCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuthOpen(false)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#133329] py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#f6f1e9] transition hover:bg-[#1e4a3b]"
                      >
                        Explore
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={logoutPlaceholder}
                        className="flex items-center justify-center gap-2 rounded-full border border-[#133329]/20 bg-white px-5 py-3 text-xs font-medium text-[#133329] transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="auth-main"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b9975b]">
                        {authMode === 'login' ? 'Express Access' : '30-Second Setup'}
                      </p>
                      <h3 className="mt-1 font-serif text-3xl font-medium text-[#133329]">
                        {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
                      </h3>
                    </div>

                    {/* Morphing Pill Switcher */}
                    <div className="relative grid grid-cols-2 rounded-full border border-[#133329]/12 bg-[#ebe2d3]/75 p-1">
                      {(['login', 'signup'] as const).map((tab) => {
                        const active = authMode === tab;
                        return (
                          <button
                            key={tab}
                            type="button"
                            onClick={() => {
                              setAuthMode(tab);
                              setErrorMsg(null);
                              setNoticeMsg(null);
                            }}
                            className={`relative z-10 rounded-full py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                              active
                                ? 'text-[#f6f1e9]'
                                : 'text-[#133329]/70 hover:text-[#133329]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="auth-tab-pill"
                                transition={{
                                  type: 'spring',
                                  stiffness: 420,
                                  damping: 32,
                                }}
                                className="absolute inset-0 -z-10 rounded-full bg-[#133329] shadow-sm"
                              />
                            )}
                            {tab === 'login' ? 'Log In' : 'Sign Up'}
                          </button>
                        );
                      })}
                    </div>

                    {/* Prominent 1-Click Google Auth Button */}
                    <motion.button
                      type="button"
                      disabled={busy}
                      whileHover={
                        prefersReducedMotion ? undefined : { y: -1.5, scale: 1.01 }
                      }
                      whileTap={
                        prefersReducedMotion ? undefined : { scale: 0.985 }
                      }
                      onClick={handleGoogleAuth}
                      className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl border border-[#133329]/18 bg-white py-3.5 text-sm font-semibold text-[#133329] shadow-sm transition hover:border-[#b9975b] hover:shadow-md disabled:opacity-60"
                    >
                      {isGooglePending ? (
                        <motion.span
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 0.9,
                            repeat: Infinity,
                            ease: 'linear',
                          }}
                          className="h-4 w-4 rounded-full border-2 border-[#133329] border-t-transparent"
                        />
                      ) : (
                        <GoogleLogo className="h-5 w-5" />
                      )}
                      <span>
                        {isGooglePending
                          ? 'Connecting Google...'
                          : authMode === 'login'
                          ? 'Continue with Google'
                          : 'Sign up with Google'}
                      </span>
                      <span className="rounded-full bg-[#133329]/8 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#133329]/75">
                        Fastest
                      </span>
                    </motion.button>

                    {/* Divider */}
                    <div className="relative flex items-center py-0.5">
                      <div className="flex-grow border-t border-[#133329]/12" />
                      <span className="mx-3 shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#133329]/45">
                        or continue with email
                      </span>
                      <div className="flex-grow border-t border-[#133329]/12" />
                    </div>

                    {/* Animated Email / Password Form */}
                    <form onSubmit={handleEmailSubmit} className="space-y-3">
                      <AnimatePresence mode="wait" initial={false}>
                        {authMode === 'signup' && (
                          <motion.div
                            key="signup-fields"
                            initial={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, height: 0, y: -8 }
                            }
                            animate={
                              prefersReducedMotion
                                ? { opacity: 1 }
                                : { opacity: 1, height: 'auto', y: 0 }
                            }
                            exit={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, height: 0, y: -8 }
                            }
                            transition={{ duration: 0.24 }}
                            className="space-y-3 overflow-hidden"
                          >
                            <div className="grid grid-cols-2 gap-2">
                              {(
                                [
                                  {
                                    value: 'Homeowner',
                                    icon: Home,
                                    label: 'Homeowner',
                                  },
                                  {
                                    value: 'Interior Designer / Trade',
                                    icon: Building2,
                                    label: 'Trade / Designer',
                                  },
                                ] as const
                              ).map((option) => {
                                const Icon = option.icon;
                                const selected = role === option.value;
                                return (
                                  <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => setRole(option.value)}
                                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-medium transition ${
                                      selected
                                        ? 'border-[#b9975b] bg-[#b9975b]/12 text-[#133329]'
                                        : 'border-[#133329]/12 bg-white/70 text-[#133329]/65 hover:bg-white'
                                    }`}
                                  >
                                    <Icon className="h-3.5 w-3.5 text-[#b9975b]" />
                                    {option.label}
                                  </button>
                                );
                              })}
                            </div>

                            <div className="relative">
                              <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#133329]/45" />
                              <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Full Name"
                                autoComplete="name"
                                className="w-full rounded-xl border border-[#133329]/15 bg-white py-2.5 pl-10 pr-3.5 text-xs text-[#133329] placeholder:text-[#133329]/45 transition focus:border-[#b9975b] focus:ring-2 focus:ring-[#b9975b]/20 focus:outline-none"
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#133329]/45" />
                        <input
                          required
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Email address"
                          autoComplete="email"
                          className="w-full rounded-xl border border-[#133329]/15 bg-white py-2.5 pl-10 pr-3.5 text-xs text-[#133329] placeholder:text-[#133329]/45 transition focus:border-[#b9975b] focus:ring-2 focus:ring-[#b9975b]/20 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <div className="relative">
                          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#133329]/45" />
                          <input
                            required
                            minLength={6}
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={
                              authMode === 'login'
                                ? 'Password (min 6 characters)'
                                : 'Create password (min 6 characters)'
                            }
                            autoComplete={
                              authMode === 'login'
                                ? 'current-password'
                                : 'new-password'
                            }
                            className="w-full rounded-xl border border-[#133329]/15 bg-white py-2.5 pl-10 pr-10 text-xs text-[#133329] placeholder:text-[#133329]/45 transition focus:border-[#b9975b] focus:ring-2 focus:ring-[#b9975b]/20 focus:outline-none"
                          />
                          <button
                            type="button"
                            aria-label={
                              showPassword ? 'Hide password' : 'Show password'
                            }
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#133329]/45 hover:text-[#133329]"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>

                        {authMode === 'signup' && password.length > 0 && (
                          <div className="flex items-center gap-1.5 px-1">
                            {[1, 2, 3, 4].map((level) => (
                              <motion.span
                                key={level}
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                className={`h-1 flex-1 rounded-full transition-colors ${
                                  passwordStrength >= level
                                    ? level >= 3
                                      ? 'bg-[#133329]'
                                      : 'bg-[#b9975b]'
                                    : 'bg-[#133329]/12'
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </div>

                      {errorMsg && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] leading-snug text-red-700"
                        >
                          {errorMsg}
                        </motion.p>
                      )}

                      {noticeMsg && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="rounded-xl border border-[#133329]/20 bg-[#133329]/5 px-3 py-2 text-[11px] leading-snug text-[#133329]"
                        >
                          {noticeMsg}
                        </motion.p>
                      )}

                      <motion.button
                        type="submit"
                        disabled={busy}
                        whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                        whileTap={
                          prefersReducedMotion ? undefined : { scale: 0.985 }
                        }
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#133329] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#f6f1e9] shadow-md transition hover:bg-[#1e4a3b] disabled:opacity-65"
                      >
                        {isSubmitting ? (
                          <motion.span
                            animate={{ rotate: 360 }}
                            transition={{
                              duration: 0.9,
                              repeat: Infinity,
                              ease: 'linear',
                            }}
                            className="h-4 w-4 rounded-full border-2 border-[#d4b475] border-t-transparent"
                          />
                        ) : (
                          <>
                            {authMode === 'login' ? 'Sign In' : 'Create Account'}
                            <ArrowRight className="h-3.5 w-3.5 text-[#d4b475]" />
                          </>
                        )}
                      </motion.button>
                    </form>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#133329]/10 pt-3 text-[11px] text-[#133329]/65">
                      {authMode === 'login' ? (
                        <button
                          type="button"
                          onClick={handlePasswordReset}
                          disabled={busy}
                          className="font-medium text-[#133329]/75 underline decoration-[#b9975b]/50 underline-offset-4 transition hover:text-[#133329]"
                        >
                          Forgot password?
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#133329]/55">
                          Instant access after signup
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setErrorMsg(null);
                          setNoticeMsg(null);
                          setAuthMode(authMode === 'login' ? 'signup' : 'login');
                        }}
                        className="text-[#133329]/75 hover:text-[#133329]"
                      >
                        {authMode === 'login' ? (
                          <>
                            New here?{' '}
                            <span className="font-semibold text-[#133329]">
                              Sign up free
                            </span>
                          </>
                        ) : (
                          <>
                            Already a client?{' '}
                            <span className="font-semibold text-[#133329]">
                              Log in
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
