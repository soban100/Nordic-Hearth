import { useState } from 'react';
import { Tag, ShoppingBag } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { DAYS, JS_DAY_KEYS } from '@/data/deals';
import Footer from '@/components/layout/Footer';
import { formatPrice } from '@/utils/formatters';

// Dedicated Special Deals page (/deals) with a day selector at the top.
// Deals and the page heading are managed from Admin -> Special Deals.
export default function DealsPage({ openCart }) {
  const { lang, addToOrder, deals, content } = useOrders();
  const t = copy[lang];
  const page = content.deals[lang] || content.deals.en;

  // Default to today's weekday so the page always opens with relevant deals.
  const [selectedDay, setSelectedDay] = useState(() => JS_DAY_KEYS[new Date().getDay()]);

  const dayLabel = (day) => (lang === 'fi' ? day.fi : day.en);
  const activeDay = DAYS.find((day) => day.key === selectedDay);
  const dayDeals = deals.filter((deal) => (deal.days || []).includes(selectedDay));

  function addDeal(deal) {
    addToOrder({
      ...deal,
      name: lang === 'fi' ? deal.nameFi || deal.name : deal.name,
    });
    openCart();
  }

  return (
    <>
      <div className="pt-24 pb-20 px-4 sm:px-6 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-center">
            {page.title}
          </h1>
          <p className="mt-3 text-slate-soft text-center">{page.tagline}</p>

          {/* Day selector */}
          <div className="sticky top-16 z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 py-4 mt-8 bg-noir/90 backdrop-blur-md border-b border-ink/5">
            <p className="text-center text-terracotta font-semibold text-sm uppercase tracking-widest">
              {t.deals.selectDay}
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {DAYS.map((day) => (
                <button
                  key={day.key}
                  onClick={() => setSelectedDay(day.key)}
                  className={`px-5 py-2 rounded-full text-sm font-medium border transition-colors ${
                    selectedDay === day.key
                      ? 'bg-terracotta text-noir border-terracotta'
                      : 'bg-white text-slate-soft border-ink/10 hover:border-terracotta/50 hover:text-cream'
                  }`}
                >
                  {dayLabel(day)}
                </button>
              ))}
            </div>
          </div>

          {/* Deals for the selected day */}
          <div className="mt-10 text-center">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-terracotta uppercase tracking-widest">
              <Tag size={15} />
              {t.deals.dealsFor} {activeDay ? dayLabel(activeDay) : ''}
            </p>
          </div>

          {dayDeals.length === 0 ? (
            <div className="mt-12 text-center text-slate-soft">
              <ShoppingBag size={32} className="mx-auto" />
              <p className="mt-3">{t.deals.noDeals}</p>
            </div>
          ) : (
            <div className="mt-8 flex flex-wrap justify-center gap-6 max-w-6xl mx-auto">
              {dayDeals.map((deal) => {
                const name = lang === 'fi' ? deal.nameFi || deal.name : deal.name;
                const desc = lang === 'fi' ? deal.descFi || deal.desc : deal.desc;
                const hasDiscount = deal.oldPrice > deal.price;
                const pct = hasDiscount
                  ? Math.round((1 - deal.price / deal.oldPrice) * 100)
                  : 0;
                return (
                  <div
                    key={deal.id}
                    className="gold-frame group w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] bg-white rounded-3xl border border-ink/5 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col"
                  >
                    <div className="relative overflow-hidden">
                      <img
                        src={deal.img}
                        alt={deal.alt || name}
                        className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {hasDiscount && (
                        <span className="absolute top-3 left-3 bg-terracotta text-noir text-xs font-bold px-3 py-1 rounded-full">
                          -{pct}%
                        </span>
                      )}
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <span className="text-[11px] font-semibold uppercase tracking-widest text-terracotta">
                        {activeDay
                          ? lang === 'fi'
                            ? `Vain ${dayLabel(activeDay).toLowerCase()}`
                            : `${dayLabel(activeDay)} only`
                          : ''}
                      </span>
                      <h2 className="mt-2 font-display text-xl font-semibold">{name}</h2>
                      <p className="mt-2 text-sm text-slate-soft leading-relaxed flex-1">{desc}</p>
                      <div className="mt-4 flex items-baseline gap-2">
                        <span className="font-display text-2xl font-semibold text-terracotta">
                          {formatPrice(deal.price)}
                        </span>
                        {hasDiscount && (
                          <>
                            <span className="text-sm text-slate-soft line-through">
                              {formatPrice(deal.oldPrice)}
                            </span>
                            <span className="ml-auto text-[11px] font-semibold uppercase tracking-widest text-forest-light">
                              {t.deals.save} {pct}%
                            </span>
                          </>
                        )}
                      </div>
                      <button
                        onClick={() => addDeal(deal)}
                        className="mt-4 w-full bg-terracotta hover:bg-terracotta-dark text-noir font-semibold py-2.5 rounded-full transition-colors"
                      >
                        {t.deals.add}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
}
