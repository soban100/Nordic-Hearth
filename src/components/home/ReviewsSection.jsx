import { Star } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { siteData } from '@/data/siteData';
import { Reveal } from '@/components/home/StorySection';

export default function ReviewsSection() {
  const { lang } = useOrders();
  const t = copy[lang];

  return (
    <section className="py-20 sm:py-28 px-6 bg-forest-pale/60">
      <div className="max-w-7xl mx-auto">
        <Reveal className="text-center">
          <p className="text-terracotta font-semibold text-sm uppercase tracking-widest">
            {t.reviews.heading}
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold">
            {t.reviews.title}
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:gap-8 md:grid-cols-3">
          {siteData.reviews.map((review) => (
            <Reveal key={review.name}>
              <div className="gold-frame h-full bg-white rounded-3xl border border-ink/5 p-7 sm:p-8 lg:p-10 shadow-sm hover:shadow-md transition-shadow flex flex-col">
                <div className="flex gap-1.5 text-terracotta">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={20}
                      className={i < review.stars ? 'fill-terracotta' : 'text-slate-soft/30'}
                    />
                  ))}
                </div>
                <p className="mt-5 sm:mt-6 text-slate-soft leading-relaxed text-base sm:text-lg flex-1">
                  "{t.reviews[review.key]}"
                </p>
                <p className="mt-6 sm:mt-8 font-display text-base sm:text-lg font-semibold">
                  {review.name}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
