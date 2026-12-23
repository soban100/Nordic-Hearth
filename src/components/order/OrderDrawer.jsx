import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { formatPrice } from '@/utils/formatters';

// Slide-over drawer showing the cart, customer details and the Place Order button.
export default function OrderDrawer({ open, onClose, onPlaced }) {
  const { lang, cart, cartTotal, changeQty, removeFromCart, placeOrder } = useOrders();
  const t = copy[lang];

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [method, setMethod] = useState('pickup');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError(t.order.required);
      return;
    }
    if (method === 'delivery' && !address.trim()) {
      setError(t.order.addressRequired);
      return;
    }
    setError('');
    const order = placeOrder({ customerName: name.trim(), phone: phone.trim(), method, address: address.trim(), note: note.trim() });
    onPlaced(order);
    // reset the form for the next order
    setName(''); setPhone(''); setAddress(''); setNote(''); setMethod('pickup');
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-50"
          />
          {/* Drawer panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-noir border-l border-ink/10 z-50 flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 h-16 border-b border-ink/10">
              <h2 className="font-display text-xl font-semibold">{t.order.cartTitle}</h2>
              <button
                onClick={onClose}
                aria-label={t.order.close}
                className="w-9 h-9 rounded-full hover:bg-ink/5 flex items-center justify-center"
              >
                <X size={18} />
              </button>
            </div>

            {cart.length === 0 ? (
              /* Friendly empty state */
              <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
                <span className="w-16 h-16 rounded-full bg-terracotta-pale text-terracotta flex items-center justify-center">
                  <ShoppingBag size={26} />
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold">{t.order.emptyTitle}</h3>
                <p className="mt-2 text-sm text-slate-soft">{t.order.emptyBody}</p>
              </div>
            ) : (
              <form onSubmit={submit} className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
                {/* Items */}
                <ul className="space-y-4">
                  {cart.map((line) => (
                    <li key={line.id} className="bg-white rounded-2xl border border-ink/5 p-4">
                      <div className="flex justify-between gap-3">
                        <div>
                          <p className="font-medium text-sm">{line.name}</p>
                          <p className="text-xs text-slate-soft mt-0.5">
                            {formatPrice(line.price)} × {line.qty} = {formatPrice(line.price * line.qty)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(line.id)}
                          aria-label={t.order.remove}
                          className="text-slate-soft hover:text-terracotta"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="mt-3 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => changeQty(line.id, -1)}
                          aria-label="-"
                          className="w-8 h-8 rounded-full border border-ink/10 flex items-center justify-center hover:bg-ink/5"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="font-semibold text-sm">{line.qty}</span>
                        <button
                          type="button"
                          onClick={() => changeQty(line.id, 1)}
                          aria-label="+"
                          className="w-8 h-8 rounded-full border border-ink/10 flex items-center justify-center hover:bg-ink/5"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Customer details */}
                <div className="space-y-4">
                  <label className="block">
                    <span className="text-sm font-medium">{t.order.name}</span>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-ink/10 px-4 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-terracotta/40"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium">{t.order.phone}</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-ink/10 px-4 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-terracotta/40"
                    />
                  </label>

                  {/* Pickup / Delivery toggle */}
                  <div>
                    <span className="text-sm font-medium">{t.order.method}</span>
                    <div className="mt-1.5 grid grid-cols-2 rounded-xl border border-ink/10 overflow-hidden bg-white">
                      <button
                        type="button"
                        onClick={() => setMethod('pickup')}
                        className={`py-2.5 text-sm font-medium transition-colors ${method === 'pickup' ? 'bg-forest text-cream' : 'text-slate-soft'}`}
                      >
                        {t.order.pickup}
                      </button>
                      <button
                        type="button"
                        onClick={() => setMethod('delivery')}
                        className={`py-2.5 text-sm font-medium transition-colors ${method === 'delivery' ? 'bg-forest text-cream' : 'text-slate-soft'}`}
                      >
                        {t.order.delivery}
                      </button>
                    </div>
                  </div>

                  {method === 'delivery' && (
                    <label className="block">
                      <span className="text-sm font-medium">{t.order.address} *</span>
                      <input
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-ink/10 px-4 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-terracotta/40"
                      />
                    </label>
                  )}

                  <label className="block">
                    <span className="text-sm font-medium">{t.order.note}</span>
                    <textarea
                      rows={2}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-ink/10 px-4 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-terracotta/40"
                    />
                  </label>
                </div>

                {error && (
                  <p className="text-sm text-red-300 bg-red-500/10 rounded-xl px-4 py-3">{error}</p>
                )}

                {/* Subtotal + submit */}
                <div className="border-t border-ink/10 pt-4 pb-2">
                  <div className="flex justify-between items-baseline">
                    <span className="font-semibold">{t.order.subtotal}</span>
                    <div className="text-right">
                      <p className="font-display text-2xl font-semibold">{formatPrice(cartTotal)}</p>
                      <p className="text-xs text-slate-soft">{t.order.vat}</p>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="mt-4 w-full bg-terracotta hover:bg-terracotta-dark text-noir font-semibold py-3.5 rounded-full transition-colors"
                  >
                    {t.order.place}
                  </button>
                </div>
              </form>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
