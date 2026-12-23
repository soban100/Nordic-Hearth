import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { TriangleAlert, X, ArrowRight } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';

// Overdue-order alert popups.
//
// OrderContext runs a hidden timer for every order that is still "new". When
// an order's timer runs out with no action taken, its id lands in
// overdueOrderIds and this component pops an alert with that order's number.
// The popups sit above the whole admin panel, so they show up whichever
// section staff are working in. Each alert stays until it is dismissed, its
// "Open New Orders" button is used, or the order is advanced (which removes it
// from overdueOrderIds and therefore clears the popup automatically).
//
// Orders that were already overdue when the panel opened also pop up once, so
// an order that was missed while nobody was watching the dashboard is never
// silently forgotten.

export default function OrderAlerts() {
  const { lang, overdueOrderIds } = useOrders();
  const t = copy[lang];
  const n = t.admin.notifications;
  const navigate = useNavigate();

  const overdueList = overdueOrderIds || [];
  const overdueKey = overdueList.join('|');

  // Every order id that has already raised a popup during this visit.
  const [alerted, setAlerted] = useState([]);
  // Alert popups the staff member has closed.
  const [dismissed, setDismissed] = useState([]);

  // Whenever a new order runs out of time, add it to the alerted list.
  useEffect(() => {
    if (!overdueKey) return;
    const ids = overdueKey.split('|');
    setAlerted((prev) => {
      const fresh = ids.filter((id) => !prev.includes(id));
      return fresh.length ? [...prev, ...fresh] : prev;
    });
  }, [overdueKey]);

  const overdueSet = new Set(overdueList);
  const dismissedSet = new Set(dismissed);
  const visible = alerted.filter((id) => overdueSet.has(id) && !dismissedSet.has(id));

  function dismiss(id) {
    setDismissed((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  function openNewOrders(id) {
    dismiss(id);
    navigate('/admin', { state: { inboxTab: 'newOrders', at: Date.now() } });
  }

  if (visible.length === 0 || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed top-20 left-4 right-4 sm:left-auto sm:right-4 sm:w-[22rem] z-[80] space-y-3 pointer-events-none">
      {visible.map((id) => (
        <div
          key={id}
          role="alert"
          data-order-alert={id}
          className="alert-pop pointer-events-auto rounded-2xl border-2 border-red-500 bg-noir/95 backdrop-blur-md shadow-2xl shadow-red-950/60 p-4 flex items-start gap-3"
        >
          <span className="w-10 h-10 rounded-full bg-red-500/15 text-red-400 flex items-center justify-center shrink-0">
            <TriangleAlert size={19} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-red-300 leading-snug">{n.orderAlertTitle}</p>
            <p className="mt-1 font-mono text-lg font-bold text-cream leading-tight break-all">
              {n.orderAlertNumber.replace('{id}', id)}
            </p>
            <p className="mt-0.5 text-xs text-slate-soft leading-snug">{n.orderAlertBody}</p>
            <button
              type="button"
              onClick={() => openNewOrders(id)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-red-500 hover:bg-red-400 text-noir text-xs font-semibold px-3.5 py-2 transition-colors"
            >
              {n.orderAlertAction}
              <ArrowRight size={13} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => dismiss(id)}
            aria-label={n.dismissAlert}
            title={n.dismissAlert}
            className="w-7 h-7 rounded-full border border-ink/10 text-slate-soft hover:text-cream hover:border-red-400/50 flex items-center justify-center shrink-0 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>,
    document.body
  );
}
