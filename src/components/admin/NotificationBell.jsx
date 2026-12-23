import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  BellRing,
  BellOff,
  Check,
  X,
  ArrowRight,
  Inbox as InboxIcon,
  MessageSquare,
  UtensilsCrossed,
  LifeBuoy,
  ShoppingBag,
  Play,
} from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { formatDateTime, formatPrice } from '@/utils/formatters';

// Admin notification bell.
//
// New orders and contact messages (feedback / service / help) all show up in
// the bell's list, as unread badge items and as small pop-up toasts. Every
// alert also rings: orders, feedback, service enquiries and help messages each
// have their own distinct chime (played when notification sounds are on), and
// the bell swings while it plays.
//
// Orders and messages placed in another browser tab arrive here through the
// "storage" sync in OrderContext.

const SEEN_KEY = 'nh-notif-seen';
const SOUND_KEY = 'nh-notif-sound';
const MESSAGE_CATEGORIES = ['feedback', 'service', 'help'];

const MESSAGE_META = {
  feedback: {
    icon: MessageSquare,
    tone: 'bg-terracotta-pale text-terracotta',
    border: 'border-terracotta/45',
  },
  service: {
    icon: UtensilsCrossed,
    tone: 'bg-forest-pale text-forest-light',
    border: 'border-forest-light/45',
  },
  help: {
    icon: LifeBuoy,
    tone: 'bg-sky-500/10 text-sky-300',
    border: 'border-sky-400/40',
  },
};

const ORDER_META = {
  icon: ShoppingBag,
  tone: 'bg-terracotta text-noir',
  border: 'border-terracotta/60',
};

function loadSeen() {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function saveSeen(ids) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(ids.slice(-400)));
  } catch {
    // localStorage may be unavailable; read state then lives for this visit only
  }
}

function loadSoundPref() {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

// --- Ringtones (Web Audio API, so no sound files are needed) ---
//
// Each kind of alert has its own recognisable chime:
//   order    – two-tone brass "ding-dong" (B5 -> G5), played twice
//   feedback – quick rising pair of bright tings (C6 -> E6)
//   service  – warm rising three-note concierge arpeggio (C5 -> E5 -> G5)
//   help     – soft low double note (A4 -> E5)

let audioContext = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioContext) {
    try {
      audioContext = new Ctx();
    } catch {
      return null;
    }
  }
  return audioContext;
}

function unlockAudio() {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function withAudio(play) {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  play(ctx, ctx.currentTime + 0.03);
}

// One struck note on the shared chime voice. `harmonic` adds a quiet octave
// shimmer (0 leaves it out, e.g. for the triangle-wave ting).
function playTone(ctx, start, { freq, at, duration, peak, type = 'sine', harmonic = 0 }) {
  const t0 = start + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);

  if (harmonic > 0) {
    const shimmerLength = Math.min(0.5, duration * 0.55);
    const harmonicOsc = ctx.createOscillator();
    const harmonicGain = ctx.createGain();
    harmonicOsc.type = 'sine';
    harmonicOsc.frequency.value = freq * 2.01;
    harmonicGain.gain.setValueAtTime(0.0001, t0);
    harmonicGain.gain.exponentialRampToValueAtTime(peak * harmonic, t0 + 0.02);
    harmonicGain.gain.exponentialRampToValueAtTime(0.0001, t0 + shimmerLength);
    harmonicOsc.connect(harmonicGain);
    harmonicGain.connect(ctx.destination);
    harmonicOsc.start(t0);
    harmonicOsc.stop(t0 + shimmerLength + 0.05);
  }
}

// Orders: brass "ding-dong", B5 -> G5, played twice.
function ringOrderChime(delay = 0) {
  withAudio((ctx, start) => {
    const notes = [
      { freq: 987.77, at: 0 }, // B5
      { freq: 783.99, at: 0.3 }, // G5
      { freq: 987.77, at: 0.82 },
      { freq: 783.99, at: 1.12 },
    ];
    notes.forEach(({ freq, at }) => {
      playTone(ctx, start + delay, { freq, at, duration: 0.95, peak: 0.24, harmonic: 0.25 });
    });
  });
}

// Feedback: a quick, bright pair of tings rising C6 -> E6, with a small echo.
function ringFeedbackChime(delay = 0) {
  withAudio((ctx, start) => {
    const t = start + delay;
    playTone(ctx, t, { freq: 1046.5, at: 0, duration: 0.45, peak: 0.2, type: 'triangle' }); // C6
    playTone(ctx, t, { freq: 1318.51, at: 0.16, duration: 0.7, peak: 0.22, type: 'triangle' }); // E6
    playTone(ctx, t, { freq: 1318.51, at: 0.34, duration: 0.5, peak: 0.1, type: 'sine' }); // echo
  });
}

// Service enquiries: a warm rising three-note arpeggio, C5 -> E5 -> G5 (like a
// concierge bell).
function ringServiceChime(delay = 0) {
  withAudio((ctx, start) => {
    const notes = [
      { freq: 523.25, at: 0 }, // C5
      { freq: 659.25, at: 0.16 }, // E5
      { freq: 783.99, at: 0.32 }, // G5
    ];
    notes.forEach(({ freq, at }) => {
      playTone(ctx, start + delay, { freq, at, duration: 0.8, peak: 0.2, harmonic: 0.18 });
    });
  });
}

// Help messages: a soft, low double note, A4 -> E5.
function ringHelpChime(delay = 0) {
  withAudio((ctx, start) => {
    const t = start + delay;
    playTone(ctx, t, { freq: 440, at: 0, duration: 0.5, peak: 0.18, harmonic: 0.12 }); // A4
    playTone(ctx, t, { freq: 659.25, at: 0.22, duration: 0.7, peak: 0.16, harmonic: 0.12 }); // E5
  });
}

const CHIMES = {
  order: ringOrderChime,
  feedback: ringFeedbackChime,
  service: ringServiceChime,
  help: ringHelpChime,
};

// Rough sounding length of each chime in seconds, used to space out chimes
// when several different alerts arrive in the same moment.
const CHIME_LENGTH = { order: 2.15, feedback: 0.9, service: 1.15, help: 0.95 };

// "order" for orders, otherwise the message category (feedback / service / help).
function chimeKind(item) {
  return item.type === 'order' ? 'order' : item.category || 'feedback';
}

function playChime(kind, delay = 0) {
  const play = CHIMES[kind] || CHIMES.feedback;
  play(delay);
}

function itemTitle(item, n) {
  const who = item.customer ? `: ${item.customer}` : '';
  if (item.type === 'order') return `${n.newOrder}${who}`;
  return `${n.newMessages[item.category] || n.newMessages.feedback}${who}`;
}

export default function NotificationBell() {
  const { lang, orders, messages } = useOrders();
  const navigate = useNavigate();
  const t = copy[lang];
  const n = t.admin.notifications;

  const [open, setOpen] = useState(false);
  const [ringing, setRinging] = useState(false);
  const [soundOn, setSoundOn] = useState(loadSoundPref);
  const rootRef = useRef(null);
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const ringTimerRef = useRef(null);
  const timersRef = useRef([]);

  // Read state: keys ("o:<orderId>" / "m:<messageId>") of notifications that
  // have been seen. On the very first visit everything already in the inbox
  // is the baseline, so the bell starts quiet.
  const [seen, setSeen] = useState(() => {
    const stored = loadSeen();
    if (stored) return stored;
    return [
      ...orders.map((o) => 'o:' + o.id),
      ...messages.map((m) => 'm:' + m.id),
    ];
  });
  useEffect(() => {
    saveSeen(seen);
  }, [seen]);
  const seenSet = useMemo(() => new Set(seen), [seen]);

  // Every order and contact message, newest first.
  const items = useMemo(() => {
    const list = [];
    orders.forEach((o) => {
      const method = o.method === 'delivery' ? t.order.delivery : t.order.pickup;
      list.push({
        key: 'o:' + o.id,
        type: 'order',
        id: o.id,
        createdAt: o.createdAt,
        customer: o.customerName || '',
        subtitle: `${formatPrice(o.total)} · ${method}`,
        preview: (o.items || []).map((line) => `${line.qty}× ${line.name}`).join(', '),
        tab: 'orders',
      });
    });
    messages.forEach((m) => {
      if (!MESSAGE_CATEGORIES.includes(m.category)) return;
      list.push({
        key: 'm:' + m.id,
        type: 'message',
        category: m.category,
        id: m.id,
        createdAt: m.createdAt,
        customer: m.name || '',
        subtitle: m.topic || '',
        preview: m.message || '',
        tab: m.category,
      });
    });
    return list.sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }, [orders, messages, t]);

  const unreadCount = items.filter((item) => !seenSet.has(item.key)).length;

  // Items that were already there on mount are "known" and stay quiet.
  const knownRef = useRef(null);
  if (knownRef.current === null) {
    knownRef.current = new Set(items.map((item) => item.key));
  }

  const [toasts, setToasts] = useState([]);

  function dismissToast(id) {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }

  // Listen for items that arrived after the panel was opened.
  useEffect(() => {
    const known = knownRef.current;
    const fresh = items.filter((item) => !known.has(item.key));
    knownRef.current = new Set(items.map((item) => item.key));
    if (fresh.length === 0) return;

    // Every alert rings with its own chime. If different kinds arrive in the
    // same batch, play them one after another instead of on top of each other.
    const kinds = [...new Set(fresh.map(chimeKind))];
    if (soundRef.current) {
      let delay = 0;
      kinds.forEach((kind) => {
        playChime(kind, delay);
        delay += (CHIME_LENGTH[kind] || 1) + 0.18;
      });
    }
    setRinging(true);
    clearTimeout(ringTimerRef.current);
    ringTimerRef.current = setTimeout(() => setRinging(false), 2300);

    setToasts((prev) => [
      ...prev,
      ...fresh.map((item) => ({
        id: item.key,
        type: item.type,
        category: item.category,
        customer: item.customer,
        subtitle: item.subtitle,
        preview: item.preview,
        tab: item.tab,
      })),
    ].slice(-4));

    fresh.forEach((item) => {
      const timer = setTimeout(
        () => dismissToast(item.key),
        item.type === 'order' ? 15000 : 8000
      );
      timersRef.current.push(timer);
    });
  }, [items]);

  // Clean up timers and unlock audio on the first staff interaction.
  useEffect(() => {
    const timers = timersRef.current;
    const unlock = () => unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      clearTimeout(ringTimerRef.current);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Close the panel on an outside click or Escape.
  useEffect(() => {
    if (!open) return undefined;
    function onMouseDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  function markRead(key) {
    setSeen((prev) => (prev.includes(key) ? prev : [...prev, key]));
  }

  function markAllRead() {
    setSeen(items.map((item) => item.key));
  }

  // Open the matching Inbox tab and mark the notification as read.
  function openItem(item) {
    markRead(item.key);
    dismissToast(item.key);
    setOpen(false);
    navigate('/admin', { state: { inboxTab: item.tab, at: Date.now() } });
  }

  function toggleSound() {
    const next = !soundOn;
    setSoundOn(next);
    try {
      localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
    } catch {
      // Preference then applies to this visit only
    }
    if (next) {
      unlockAudio();
      ringOrderChime(); // short preview so staff know the sounds are back on
    }
  }

  // Play any ringtone on demand from the panel footer.
  function previewTone(kind) {
    unlockAudio();
    playChime(kind);
  }

  const formatTime = (iso) => formatDateTime(iso, lang);

  const metaFor = (item) =>
    item.type === 'order'
      ? ORDER_META
      : MESSAGE_META[item.category] || MESSAGE_META.feedback;

  const toneButtons = [
    { kind: 'order', label: t.admin.inbox.categories.orders },
    { kind: 'feedback', label: t.admin.inbox.categories.feedback },
    { kind: 'service', label: t.admin.inbox.categories.service },
    { kind: 'help', label: t.admin.inbox.categories.help },
  ];

  return (
    <>
      <div ref={rootRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={unreadCount > 0 ? `${n.title} (${unreadCount})` : n.title}
          aria-haspopup="dialog"
          aria-expanded={open}
          title={n.title}
          className={`relative w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
            open || unreadCount > 0
              ? 'border-terracotta/50 text-terracotta bg-terracotta-pale'
              : 'border-ink/15 text-slate-soft hover:text-cream hover:border-terracotta/50'
          }`}
        >
          <Bell size={17} className={ringing ? 'bell-ring' : ''} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-terracotta text-noir text-[11px] font-bold leading-none flex items-center justify-center ring-2 ring-noir">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {open && (
          <div
            role="dialog"
            aria-label={n.title}
            className="fixed inset-x-4 top-[4.5rem] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[22rem] z-50 rounded-2xl border border-terracotta/25 bg-noir/95 backdrop-blur-md shadow-2xl shadow-black/60 overflow-hidden"
          >
            {/* Panel header: title + unread count + notification sounds toggle */}
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-ink/10">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="font-display text-base font-semibold text-cream truncate">
                  {n.title}
                </h2>
                {unreadCount > 0 && (
                  <span className="text-[11px] font-bold bg-terracotta text-noir rounded-full px-2 py-0.5 leading-none">
                    {unreadCount}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={soundOn}
                aria-label={soundOn ? n.soundOn : n.soundOff}
                title={soundOn ? n.soundOn : n.soundOff}
                className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                  soundOn
                    ? 'border-terracotta/40 text-terracotta bg-terracotta-pale hover:border-terracotta'
                    : 'border-ink/10 text-slate-soft hover:text-cream hover:border-terracotta/40'
                }`}
              >
                {soundOn ? <BellRing size={15} /> : <BellOff size={15} />}
              </button>
            </div>

            {/* Recent orders and messages (kept short enough that the footer
                with the sound toggle stays on screen in short viewports) */}
            <div className="max-h-[min(22rem,calc(100vh-21rem))] overflow-y-auto">
              {items.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-slate-soft">{n.empty}</p>
              ) : (
                items.slice(0, 20).map((item) => {
                  const isUnread = !seenSet.has(item.key);
                  const meta = metaFor(item);
                  const Icon = meta.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => openItem(item)}
                      className={`w-full text-left flex items-start gap-3 px-4 py-3 border-b border-ink/5 last:border-b-0 transition-colors hover:bg-white ${
                        isUnread ? 'bg-terracotta-pale/40' : ''
                      }`}
                    >
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${meta.tone}`}
                      >
                        <Icon size={16} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-sm font-semibold text-cream leading-snug">
                            {itemTitle(item, n)}
                          </span>
                          {isUnread && (
                            <span
                              className="mt-1.5 w-2 h-2 rounded-full bg-terracotta shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-soft">
                          {item.subtitle && <span>{item.subtitle}</span>}
                          <span className="text-slate-soft/70">{formatTime(item.createdAt)}</span>
                        </span>
                        {item.preview && (
                          <span className="mt-1 block text-xs text-slate-soft/80 truncate">
                            {item.preview}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer: ring hint, ringtone previews + actions */}
            <div className="border-t border-ink/10 px-4 py-3 space-y-2.5">
              <p className="flex items-start gap-1.5 text-[11px] text-slate-soft leading-snug">
                {soundOn ? (
                  <BellRing size={12} className="text-terracotta shrink-0 mt-0.5" />
                ) : (
                  <BellOff size={12} className="shrink-0 mt-0.5" />
                )}
                <span>{n.ringHint}</span>
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {toneButtons.map(({ kind, label }) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => previewTone(kind)}
                    aria-label={`${n.previewTone}: ${label}`}
                    title={`${n.previewTone}: ${label}`}
                    className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-soft hover:text-terracotta hover:border-terracotta/50 transition-colors"
                  >
                    <Play size={9} className="shrink-0" />
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={markAllRead}
                  disabled={unreadCount === 0}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-terracotta hover:text-terracotta-light disabled:text-slate-soft/50 disabled:cursor-not-allowed disabled:hover:text-slate-soft/50 transition-colors"
                >
                  <Check size={14} />
                  {n.markAllRead}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate('/admin');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-soft hover:text-cream transition-colors"
                >
                  <InboxIcon size={14} />
                  {n.openInbox}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pop-up toasts for live arrivals.
          Portaled to <body> because the admin header uses backdrop-blur,
          which would otherwise become the reference box for position: fixed. */}
      {createPortal(
        <div
          className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-[min(22rem,calc(100vw-2rem))] pointer-events-none"
          aria-live="polite"
        >
        {toasts.map((toast) => {
          const meta = metaFor(toast);
          const Icon = meta.icon;
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto rounded-2xl border bg-noir/95 backdrop-blur-md shadow-2xl shadow-black/60 p-3.5 flex items-start gap-3 ${meta.border}`}
            >
              <span
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${meta.tone}`}
              >
                <Icon size={16} />
              </span>
              <button
                type="button"
                onClick={() => openItem(toast)}
                className="min-w-0 flex-1 text-left"
              >
                <span className="block text-sm font-semibold text-cream leading-snug">
                  {itemTitle(toast, n)}
                </span>
                {toast.subtitle && (
                  <span className="mt-0.5 block text-xs text-slate-soft">{toast.subtitle}</span>
                )}
                {toast.preview && (
                  <span className="mt-0.5 block text-xs text-slate-soft/80 truncate">
                    {toast.preview}
                  </span>
                )}
                <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-terracotta">
                  {n.openInbox}
                  <ArrowRight size={12} />
                </span>
              </button>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label={t.admin.close}
                title={t.admin.close}
                className="w-7 h-7 rounded-full border border-ink/10 text-slate-soft hover:text-cream hover:border-terracotta/40 flex items-center justify-center shrink-0 transition-colors"
              >
                <X size={13} />
              </button>
            </div>
          );
        })}
        </div>,
        document.body
      )}
    </>
  );
}
