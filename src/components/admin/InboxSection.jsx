import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ClipboardList,
  ChefHat,
  BellRing,
  Euro,
  Phone,
  Mail,
  Clock,
  ArrowRight,
  Check,
  RotateCcw,
  Trash2,
  Inbox as InboxIcon,
  MessageSquare,
  UtensilsCrossed,
  LifeBuoy,
  MapPin,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { SectionHead, IconButton } from '@/components/admin/ui';
import { formatPrice, formatDateTime } from '@/utils/formatters';

// One inbox for everything that needs staff attention. Orders come from the
// order flow, messages from the contact form; messages are filed under
// feedback / service / help based on the topic chosen by the visitor.

const CATEGORY_TABS = ['all', 'newOrders', 'orders', 'feedback', 'service', 'help'];
const MESSAGE_CATEGORIES = ['feedback', 'service', 'help'];
const STATUS_TABS = ['all', 'new', 'preparing', 'ready', 'completed', 'cancelled'];

const STATUS_STYLES = {
  new: 'bg-terracotta-pale text-terracotta-dark border-terracotta/30',
  preparing: 'bg-amber-500/10 text-amber-300 border-amber-400/25',
  ready: 'bg-sky-500/10 text-sky-300 border-sky-400/25',
  completed: 'bg-forest-pale text-forest-light border-forest-light/25',
  cancelled: 'bg-red-500/10 text-red-300 border-red-400/25',
};

const CATEGORY_META = {
  feedback: {
    icon: MessageSquare,
    chip: 'bg-terracotta-pale text-terracotta-dark border-terracotta/30',
  },
  service: {
    icon: UtensilsCrossed,
    chip: 'bg-forest-pale text-forest-light border-forest-light/25',
  },
  help: {
    icon: LifeBuoy,
    chip: 'bg-sky-500/10 text-sky-300 border-sky-400/25',
  },
};

const NEXT_STATUS = { new: 'preparing', preparing: 'ready', ready: 'completed' };

// One order card, used by the New Orders section and the full Orders list.
// New orders (status "new") carry a coloured border: green while staff still
// have time to act on them, red once the hidden response timer has run out.
// Advancing the order clears both the colour and any alert; cancelling marks
// the order as cancelled and also stops its timer.
function OrderCard({ order, overdue, a, t, formatDate, onAdvance, onCancel }) {
  const next = NEXT_STATUS[order.status];
  const borderClass =
    order.status === 'new'
      ? overdue
        ? 'border-2 border-red-500/80 shadow-lg shadow-red-500/10'
        : 'border-2 border-emerald-400/80 shadow-sm shadow-emerald-500/10'
      : 'border border-ink/10';

  return (
    <article
      data-order-id={order.id}
      data-overdue={order.status === 'new' ? (overdue ? 'true' : 'false') : undefined}
      className={`rounded-2xl bg-white p-5 flex flex-col gap-3.5 transition-colors ${borderClass}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-lg font-semibold leading-tight">
            {order.customerName}
          </p>
          <p className="mt-0.5 text-xs text-slate-soft flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-mono">{order.id}</span>
            <span className="inline-flex items-center gap-1">
              <Clock size={11} />
              {formatDate(order.createdAt)}
            </span>
          </p>
        </div>
        <span
          className={`text-[11px] font-semibold px-3 py-1 rounded-full border whitespace-nowrap ${
            STATUS_STYLES[order.status] || STATUS_STYLES.new
          }`}
        >
          {a.statusFilters[order.status] || order.status}
        </span>
      </div>

      <div className="grid gap-1.5 text-sm">
        <p className="flex items-center gap-2 text-slate-soft">
          <Phone size={14} className="text-terracotta shrink-0" />
          <a href={`tel:${order.phone}`} className="hover:text-cream transition-colors">
            {order.phone}
          </a>
        </p>
        <p className="flex items-center gap-2 text-slate-soft">
          <MapPin size={14} className="text-terracotta shrink-0" />
          <span>
            {order.method === 'delivery'
              ? `${t.order.delivery}${order.address ? ' — ' + order.address : ''}`
              : t.order.pickup}
          </span>
        </p>
      </div>

      <ul className="rounded-xl bg-noir border border-ink/10 p-3.5 space-y-1.5 text-sm">
        {(order.items || []).map((item, index) => (
          <li key={item.id + '-' + index} className="flex justify-between gap-3">
            <span>
              <span className="text-terracotta font-semibold">{item.qty}×</span>{' '}
              {item.name}
            </span>
            <span className="text-slate-soft whitespace-nowrap">
              {formatPrice(item.price * item.qty)}
            </span>
          </li>
        ))}
        <li className="flex justify-between gap-3 border-t border-ink/10 pt-2 mt-2 font-semibold">
          <span>{t.order.subtotal}</span>
          <span className="text-terracotta">{formatPrice(order.total)}</span>
        </li>
      </ul>

      {order.note && (
        <p className="text-sm text-slate-soft">
          <span className="font-medium text-cream">{t.order.note}: </span>
          {order.note}
        </p>
      )}

      {next && (
        <div className="mt-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onAdvance(order.id)}
            className="inline-flex items-center gap-1.5 bg-terracotta hover:bg-terracotta-dark text-noir text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
          >
            {a.next}
            {a.statusFilters[next]}
            <ArrowRight size={14} />
          </button>
          <button
            type="button"
            onClick={() => onCancel(order)}
            className="inline-flex items-center gap-1.5 border border-red-400/40 text-red-300 hover:bg-red-500/10 hover:border-red-400/70 text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
          >
            <X size={14} />
            {a.cancelOrder}
          </button>
        </div>
      )}
    </article>
  );
}

export default function InboxSection() {
  const {
    lang,
    orders,
    advanceOrder,
    setOrderStatus: updateOrderStatus,
    overdueOrderIds,
    messages,
    setMessageStatus,
    deleteMessage,
  } = useOrders();
  const t = copy[lang];
  const a = t.admin.inbox;
  const overdueIdSet = new Set(overdueOrderIds || []);

  // The notification bell can open the Inbox on a given tab (orders / feedback /
  // service / help) by navigating here with location.state.inboxTab.
  const location = useLocation();
  const requestedTab = location.state?.inboxTab;

  const [category, setCategory] = useState(() =>
    CATEGORY_TABS.includes(requestedTab) ? requestedTab : 'all'
  );
  const [orderStatus, setOrderStatus] = useState('all');

  useEffect(() => {
    if (requestedTab && CATEGORY_TABS.includes(requestedTab)) {
      setCategory(requestedTab);
      setOrderStatus('all');
    }
  }, [location.key, requestedTab]);

  // Cancel an order after confirming: it is marked "cancelled", which also
  // takes it out of the New Orders timer and closes any overdue alert for it.
  function cancelOrder(order) {
    const message = (a.confirmCancel || '').replace('{id}', order.id);
    if (window.confirm(message)) updateOrderStatus(order.id, 'cancelled');
  }

  const formatDate = (iso) => formatDateTime(iso, lang);

  // --- Counts for the stat cards and category tabs ---
  const preparingCount = orders.filter((o) => o.status === 'preparing').length;
  const readyCount = orders.filter((o) => o.status === 'ready').length;
  const revenue = orders
    .filter((o) => o.status === 'completed')
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  const countMessages = (cat) => messages.filter((m) => m.category === cat).length;
  // "New Orders" are orders that are still waiting for staff to act on them.
  const newOrderList = orders.filter((o) => o.status === 'new');
  const newOrders = newOrderList.length;

  const tabCounts = {
    all: orders.length + messages.filter((m) => MESSAGE_CATEGORIES.includes(m.category)).length,
    newOrders,
    orders: orders.length,
    feedback: countMessages('feedback'),
    service: countMessages('service'),
    help: countMessages('help'),
  };

  // Gold dot on a tab when something inside still needs attention.
  const tabNeedsAttention = (tab) => {
    if (tab === 'all' || tab === 'orders' || tab === 'newOrders') return newOrders > 0;
    return messages.some((m) => m.category === tab && m.status === 'new');
  };

  const stats = [
    { icon: ClipboardList, label: a.today, value: orders.length },
    { icon: ChefHat, label: a.preparing, value: preparingCount },
    { icon: BellRing, label: a.ready, value: readyCount },
    { icon: Euro, label: a.revenue, value: formatPrice(revenue) },
  ];

  const showOrders = category === 'all' || category === 'orders';
  const showMessages = category === 'all' || MESSAGE_CATEGORIES.includes(category);

  const visibleOrders =
    orderStatus === 'all' ? orders : orders.filter((o) => o.status === orderStatus);

  const visibleMessages = messages.filter((m) =>
    category === 'all' ? MESSAGE_CATEGORIES.includes(m.category) : m.category === category
  );

  return (
    <div>
      <SectionHead title={a.title} subtitle={a.subtitle} />

      {/* Stat cards */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="rounded-2xl bg-white border border-ink/10 p-4 flex items-center gap-3"
          >
            <span className="w-10 h-10 rounded-xl bg-terracotta-pale text-terracotta flex items-center justify-center shrink-0">
              <Icon size={18} />
            </span>
            <div className="min-w-0">
              <p className="font-display text-xl sm:text-2xl font-semibold leading-tight">{value}</p>
              <p className="text-[11px] sm:text-xs text-slate-soft leading-snug">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Category tabs: All / Orders / Feedback / Service / Help */}
      <div className="mt-7 flex flex-wrap items-center gap-2" role="tablist" aria-label={a.title}>
        {CATEGORY_TABS.map((tab) => {
          const active = category === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(tab)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                active
                  ? 'bg-terracotta text-noir border-terracotta'
                  : 'bg-white text-slate-soft border-ink/10 hover:border-terracotta/50 hover:text-cream'
              }`}
            >
              {a.categories[tab]}
              <span
                className={`text-[11px] font-semibold rounded-full px-2 py-0.5 leading-none ${
                  active ? 'bg-noir/15 text-noir' : 'bg-ink/5 text-slate-soft'
                }`}
              >
                {tabCounts[tab]}
              </span>
              {!active && tabNeedsAttention(tab) && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-terracotta"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* ---------------- New Orders (waiting for action) ---------------- */}
      {category === 'newOrders' && (
        <section className="mt-9" aria-label={a.categories.newOrders}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold flex items-center gap-2">
              <BellRing size={18} className="text-terracotta" />
              {a.categories.newOrders}
              <span className="text-sm font-body font-normal text-slate-soft">
                ({newOrderList.length})
              </span>
            </h2>
          </div>

          {newOrderList.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-ink/15 py-12 text-center text-slate-soft">
              <ShoppingBag size={28} className="mx-auto" />
              <p className="mt-3 text-sm">{a.noNewOrders}</p>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {newOrderList.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  overdue={overdueIdSet.has(order.id)}
                  a={a}
                  t={t}
                  formatDate={formatDate}
                  onAdvance={advanceOrder}
                  onCancel={cancelOrder}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* ---------------- All orders ---------------- */}
      {showOrders && (
        <section className="mt-9" aria-label={a.categories.orders}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold flex items-center gap-2">
              <ClipboardList size={18} className="text-terracotta" />
              {a.categories.orders}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_TABS.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setOrderStatus(status)}
                  aria-pressed={orderStatus === status}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    orderStatus === status
                      ? 'bg-forest text-cream border-forest'
                      : 'bg-white text-slate-soft border-ink/10 hover:border-terracotta/50 hover:text-cream'
                  }`}
                >
                  {a.statusFilters[status]}
                </button>
              ))}
            </div>
          </div>

          {visibleOrders.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-ink/15 py-12 text-center text-slate-soft">
              <ShoppingBag size={28} className="mx-auto" />
              <p className="mt-3 text-sm">{a.noOrders}</p>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {visibleOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  overdue={overdueIdSet.has(order.id)}
                  a={a}
                  t={t}
                  formatDate={formatDate}
                  onAdvance={advanceOrder}
                  onCancel={cancelOrder}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* ---------------- Messages: feedback / service / help ---------------- */}
      {showMessages && (
        <section className="mt-10" aria-label={a.categories.feedback}>
          <h2 className="font-display text-xl font-semibold flex items-center gap-2">
            <InboxIcon size={18} className="text-terracotta" />
            {category === 'all' ? a.categories.all : a.categories[category]}
            <span className="text-sm font-body font-normal text-slate-soft">
              ({visibleMessages.length})
            </span>
          </h2>

          {visibleMessages.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-ink/15 py-12 text-center text-slate-soft">
              <InboxIcon size={28} className="mx-auto" />
              <p className="mt-3 text-sm">{a.noEntries}</p>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {visibleMessages.map((msg) => {
                const meta = CATEGORY_META[msg.category] || CATEGORY_META.feedback;
                const CatIcon = meta.icon;
                const handled = msg.status === 'handled';
                return (
                  <article
                    key={msg.id}
                    className={`rounded-2xl bg-white border p-5 flex flex-col gap-3.5 ${
                      handled ? 'border-ink/10' : 'border-terracotta/30'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border ${meta.chip}`}
                        >
                          <CatIcon size={12} />
                          {a.categories[msg.category] || msg.category}
                        </span>
                        {msg.topic && (
                          <span className="text-xs text-slate-soft">{msg.topic}</span>
                        )}
                      </div>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap ${
                          handled
                            ? 'bg-forest-pale text-forest-light border-forest-light/25'
                            : 'bg-terracotta-pale text-terracotta-dark border-terracotta/30'
                        }`}
                      >
                        {a.messageStatus[msg.status] || msg.status}
                      </span>
                    </div>

                    <div>
                      <p className="font-display text-lg font-semibold leading-tight">{msg.name}</p>
                      <p className="mt-0.5 text-xs text-slate-soft flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-mono">{msg.id}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={11} />
                          {formatDate(msg.createdAt)}
                        </span>
                      </p>
                    </div>

                    <div className="grid gap-1.5 text-sm">
                      {msg.email && (
                        <p className="flex items-center gap-2 text-slate-soft min-w-0">
                          <Mail size={14} className="text-terracotta shrink-0" />
                          <a
                            href={`mailto:${msg.email}`}
                            className="hover:text-cream transition-colors truncate"
                          >
                            {msg.email}
                          </a>
                        </p>
                      )}
                      {msg.phone && (
                        <p className="flex items-center gap-2 text-slate-soft">
                          <Phone size={14} className="text-terracotta shrink-0" />
                          <a href={`tel:${msg.phone}`} className="hover:text-cream transition-colors">
                            {msg.phone}
                          </a>
                        </p>
                      )}
                    </div>

                    <p className="rounded-xl bg-noir border border-ink/10 p-3.5 text-sm text-ink/90 leading-relaxed whitespace-pre-line">
                      {msg.message}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setMessageStatus(msg.id, handled ? 'new' : 'handled')}
                        className={`inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2.5 rounded-full border transition-colors ${
                          handled
                            ? 'border-ink/15 text-slate-soft hover:text-cream hover:border-terracotta/50'
                            : 'bg-forest hover:bg-forest-dark border-forest text-cream'
                        }`}
                      >
                        {handled ? <RotateCcw size={14} /> : <Check size={14} />}
                        {handled ? a.reopen : a.markHandled}
                      </button>
                      <IconButton
                        label={t.admin.delete}
                        danger
                        onClick={() => {
                          if (window.confirm(t.admin.confirmDelete)) deleteMessage(msg.id);
                        }}
                      >
                        <Trash2 size={15} />
                      </IconButton>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
