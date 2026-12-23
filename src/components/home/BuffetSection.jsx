import { Link } from 'react-router-dom';
import { Clock, Euro, ArrowRight } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { Reveal } from '@/components/home/StorySection';

// Buffet highlight with serving hours, price and quick actions.
// All text and the image are managed from Admin -> Buffet.
export default function BuffetSection() {
  const { lang, content } = useOrders();
  const buffet = content.buffet;
  const b = buffet[lang] || buffet.en;

  return (
    <section id="buffet" className="py-20 sm:py-28 px-6 scroll-mt-16">
      <div className="gold-frame max-w-6xl mx-auto bg-white rounded-3xl border border-ink/5 shadow-sm overflow-hidden grid lg:grid-cols-2">
        <div className="relative min-h-[300px] lg:min-h-full">
          <img
            src={buffet.img}
            alt={buffet.alt}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <span className="absolute top-4 left-4 bg-terracotta text-noir text-xs font-semibold px-3 py-1.5 rounded-full">
            {b.badge}
          </span>
        </div>

        <Reveal className="p-8 sm:p-10">
          <p className="text-terracotta font-semibold text-sm uppercase tracking-widest">
            {b.heading}
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold">
            {b.title}
          </h2>
          <p className="mt-4 text-slate-soft leading-relaxed">{b.body}</p>

          <div className="mt-7 grid sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-noir border border-ink/10 p-5">
              <p className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-slate-soft font-semibold">
                <Clock size={14} className="text-terracotta" />
                {b.hoursLabel}
              </p>
              <p className="mt-2 font-semibold text-sm">{b.hours}</p>
            </div>
            <div className="rounded-2xl bg-noir border border-ink/10 p-5">
              <p className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-slate-soft font-semibold">
                <Euro size={14} className="text-terracotta" />
                {b.priceLabel}
              </p>
              <p className="mt-2 font-semibold text-sm">{b.price}</p>
            </div>
          </div>

          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <Link
              to="/menu"
              className="inline-flex items-center justify-center gap-1.5 bg-terracotta hover:bg-terracotta-dark text-noir font-semibold px-7 py-3 rounded-full transition-colors"
            >
              {b.order}
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center border-2 border-forest-light/70 text-forest-light hover:bg-forest hover:border-forest hover:text-cream font-semibold px-7 py-3 rounded-full transition-colors"
            >
              {b.catering}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
