import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { Reveal } from '@/components/home/StorySection';

// Seasonal deals shown as three centered cards (3 per row on desktop).
export default function SpecialOffersSection() {
  const { lang } = useOrders();
  const t = copy[lang];

  return (
    <section id="offers" className="py-20 sm:py-28 px-6 bg-terracotta-pale/40 scroll-mt-16">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center">
          <p className="text-terracotta font-semibold text-sm uppercase tracking-widest">
            {t.offers.heading}
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold">
            {t.offers.title}
          </h2>
          <p className="mt-3 text-slate-soft">{t.offers.body}</p>
        </Reveal>

        <div className="mt-12 flex flex-wrap justify-center gap-6">
          {t.offers.items.map((offer) => (
            <Reveal
              key={offer.key}
              className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
            >
              <div className="gold-frame h-full bg-white rounded-3xl border border-ink/5 p-7 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest bg-terracotta-pale text-terracotta-dark px-3 py-1 rounded-full">
                  <Sparkles size={12} />
                  {t.offers.badge}
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold">{offer.title}</h3>
                <p className="mt-3 text-sm text-slate-soft leading-relaxed flex-1">
                  {offer.desc}
                </p>
                <div className="mt-5 flex items-baseline justify-center gap-2">
                  <span className="font-display text-3xl font-semibold text-terracotta">
                    {offer.price}
                  </span>
                  <span className="text-sm text-slate-soft">
                    <span className="sr-only">{t.offers.was} </span>
                    <span className="line-through">{offer.old}</span>
                  </span>
                </div>
                <Link
                  to="/menu"
                  className="mt-6 inline-flex items-center gap-1.5 bg-forest hover:bg-forest-dark text-cream text-sm font-semibold px-6 py-2.5 rounded-full transition-colors"
                >
                  {t.offers.order}
                  <ArrowRight size={15} />
                </Link>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/deals"
            className="inline-block border-2 border-terracotta/70 text-terracotta hover:bg-terracotta hover:border-terracotta hover:text-noir font-semibold px-8 py-3 rounded-full transition-colors"
          >
            {t.deals.viewAll}
          </Link>
        </div>
      </div>
    </section>
  );
}
