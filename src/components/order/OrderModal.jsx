import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { formatPrice } from '@/utils/formatters';

// Popup shown right after an order is placed.
export default function OrderModal({ order, onClose }) {
  const { lang } = useOrders();
  const t = copy[lang];

  const estimate = order ? (order.method === 'delivery' ? 45 : 25) : 25;

  return (
    <AnimatePresence>
      {order && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-[60]"
            onClick={onClose}
          />
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 22, stiffness: 260 }}
              className="pointer-events-auto w-full max-w-md bg-noir border border-ink/10 rounded-3xl p-8 shadow-2xl"
            >
              <div className="flex justify-between items-start">
                <span className="w-14 h-14 rounded-full bg-forest-pale text-forest-light flex items-center justify-center">
                  <CheckCircle2 size={28} />
                </span>
                <button
                  onClick={onClose}
                  aria-label={t.order.close}
                  className="w-9 h-9 rounded-full hover:bg-ink/5 flex items-center justify-center"
                >
                  <X size={18} />
                </button>
              </div>

              <h2 className="mt-5 font-display text-2xl font-semibold">{t.order.confirmTitle}</h2>
              <p className="mt-2 text-sm text-slate-soft">{t.order.confirmBody}</p>

              <dl className="mt-6 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-soft">{t.order.orderId}</dt>
                  <dd className="font-semibold">{order.id}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-soft">{t.order.estimated}</dt>
                  <dd className="font-semibold">{estimate} {t.order.minutes}</dd>
                </div>
              </dl>

              {/* Item summary */}
              <ul className="mt-5 bg-white rounded-2xl border border-ink/5 divide-y divide-ink/5 text-sm">
                {order.items.map((line) => (
                  <li key={line.id} className="flex justify-between px-4 py-2.5">
                    <span>
                      {line.name} × {line.qty}
                    </span>
                    <span className="font-medium">{formatPrice(line.price * line.qty)}</span>
                  </li>
                ))}
                <li className="flex justify-between px-4 py-2.5 font-semibold">
                  <span>{t.order.subtotal}</span>
                  <span>{formatPrice(order.total)}</span>
                </li>
              </ul>

              <button
                onClick={onClose}
                className="mt-6 w-full bg-terracotta hover:bg-terracotta-dark text-noir font-semibold py-3 rounded-full transition-colors"
              >
                {t.order.close}
              </button>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
