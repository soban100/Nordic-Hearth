import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Lock, User, Eye, EyeOff, X, ShieldCheck, LogIn } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { ADMIN_USERNAME, ADMIN_PASSWORD } from '@/data/auth';

// Staff login dialog. On success it hands control back to App, which opens
// the management dashboard.
export default function LoginModal({ open, onClose, onSuccess }) {
  const { lang } = useOrders();
  const t = copy[lang].login;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const userRef = useRef(null);
  const timerRef = useRef(null);

  // Reset the form each time the dialog opens and focus the first field.
  useEffect(() => {
    if (open) {
      setUsername('');
      setPassword('');
      setShowPassword(false);
      setError('');
      setBusy(false);
      const id = setTimeout(() => userRef.current?.focus(), 140);
      return () => clearTimeout(id);
    }
  }, [open]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Clear any pending sign-in timer if the component unmounts.
  useEffect(() => () => clearTimeout(timerRef.current), []);

  function submit(e) {
    e.preventDefault();
    const name = username.trim();
    if (!name || !password) {
      setError(t.empty);
      return;
    }
    setBusy(true);
    setError('');
    timerRef.current = setTimeout(() => {
      if (name === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        onSuccess();
      } else {
        setBusy(false);
        setError(t.error);
      }
    }, 350);
  }

  const inputClass =
    'w-full rounded-xl border border-ink/10 bg-white py-3 pl-11 pr-4 text-sm text-ink placeholder:text-slate-soft/60 focus:outline-none focus:border-terracotta/60 focus:ring-2 focus:ring-terracotta/40 transition-colors';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => !busy && onClose()}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="login-title"
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="gold-frame-static relative w-full max-w-md bg-noir rounded-3xl border border-terracotta/30 shadow-2xl shadow-black/60 overflow-hidden"
          >
            <button
              onClick={() => !busy && onClose()}
              aria-label={t.close}
              className="absolute top-5 right-5 z-10 w-9 h-9 rounded-full border border-ink/10 bg-noir text-slate-soft hover:text-noir hover:bg-terracotta hover:border-terracotta flex items-center justify-center transition-colors"
            >
              <X size={17} />
            </button>

            <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-7 sm:p-8">
            <span className="w-14 h-14 rounded-full bg-terracotta text-noir flex items-center justify-center shadow-lg shadow-terracotta/20">
              <Flame size={24} />
            </span>

            <h2 id="login-title" className="mt-5 font-display text-2xl font-semibold">
              {t.title}
            </h2>
            <p className="mt-2 text-sm text-slate-soft leading-relaxed">{t.subtitle}</p>

            <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
              <label className="block">
                <span className="text-sm font-medium">{t.username}</span>
                <div className="relative mt-1.5">
                  <User
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-soft pointer-events-none"
                  />
                  <input
                    ref={userRef}
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder={t.usernamePlaceholder}
                    className={inputClass}
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-sm font-medium">{t.password}</span>
                <div className="relative mt-1.5">
                  <Lock
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-soft pointer-events-none"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder={t.passwordPlaceholder}
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.hide : t.show}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full text-slate-soft hover:text-terracotta flex items-center justify-center transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>

              {error && (
                <p
                  role="alert"
                  className="text-sm text-red-300 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 bg-terracotta hover:bg-terracotta-dark disabled:opacity-60 disabled:cursor-wait text-noir font-semibold py-3 rounded-full transition-colors"
              >
                {busy ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-noir/30 border-t-noir animate-spin" />
                    {t.signingIn}
                  </>
                ) : (
                  <>
                    <LogIn size={16} />
                    {t.submit}
                  </>
                )}
              </button>
            </form>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-terracotta-pale/70 border border-terracotta/20 px-4 py-3">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-terracotta" />
              <div className="text-xs leading-relaxed">
                <p className="font-semibold text-terracotta-light uppercase tracking-widest">{t.hint}</p>
                <p className="mt-0.5 text-slate-soft">{t.hintText}</p>
              </div>
            </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
