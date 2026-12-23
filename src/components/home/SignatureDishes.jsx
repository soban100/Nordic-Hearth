import { Link } from 'react-router-dom';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { categoryLabel } from '@/data/categories';
import { Reveal } from '@/components/home/StorySection';
import { formatPrice } from '@/utils/formatters';

// Small pill showing dietary labels like Vegan or Gluten-Free.
export function DietBadge({ label }) {
  const styles = {
    Vegan: 'bg-forest-pale text-forest-light',
    'Gluten-Free': 'bg-amber-500/10 text-amber-300',
    'Lactose-Free': 'bg-sky-500/10 text-sky-300',
    Vegetarian: 'bg-emerald-500/10 text-emerald-300',
  };
  return (
    <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${styles[label] || 'bg-white text-slate-soft'}`}>
      {label}
    </span>
  );
}

export default function SignatureDishes({ openCart }) {
  const { lang, categories, addToOrder, signatureItems } = useOrders();
  const t = copy[lang];

  // Signature dishes are picked and ordered in Admin -> Menu -> Signature Dishes.
  // Sold-out dishes stay hidden on the home page until they are available again.
  const signature = signatureItems.filter((item) => !item.soldOut);

  return (
    <section id="signature" className="py-20 sm:py-28 px-6 bg-white/60">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center">
          <p className="text-terracotta font-semibold text-sm uppercase tracking-widest">
            {t.signature.heading}
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold">
            {t.signature.title}
          </h2>
        </Reveal>

        {signature.length === 0 ? (
          <Reveal className="mt-12">
            <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-ink/15 bg-white/50 px-6 py-12 text-center">
              <p className="text-sm text-slate-soft leading-relaxed">{t.signature.empty}</p>
            </div>
          </Reveal>
        ) : (
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {signature.map((item) => {
              const name = lang === 'fi' ? item.nameFi || item.name : item.name;
              const desc = lang === 'fi' ? item.descFi || item.desc : item.desc;
              return (
                <Reveal key={item.id}>
                  <div
                    data-signature-dish={item.id}
                    className="gold-frame group h-full bg-white rounded-2xl border border-ink/5 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col"
                  >
                    <div className="relative overflow-hidden">
                      <img
                        src={item.img}
                        alt={item.alt || name}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3 left-3 bg-black/70 text-cream border border-ink/15 text-[11px] font-medium px-2.5 py-1 rounded-full backdrop-blur-sm">
                        {categoryLabel(
                          categories.find((c) => c.name === item.category),
                          lang
                        ) || item.category}
                      </span>
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="font-display text-lg font-semibold">{name}</h3>
                      <p className="mt-1.5 text-sm text-slate-soft flex-1">{desc}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(item.diet || []).map((d) => (
                          <DietBadge key={d} label={d} />
                        ))}
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <span className="font-display text-xl font-semibold text-ink">
                          {formatPrice(item.price)}
                        </span>
                        <button
                          onClick={() => {
                            addToOrder(item);
                            openCart();
                          }}
                          className="bg-terracotta hover:bg-terracotta-dark text-noir text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
                        >
                          {t.signature.add}
                        </button>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}

        <Reveal className="text-center mt-12">
          <Link
            to="/menu"
            className="inline-block border-2 border-forest-light/70 text-forest-light hover:bg-forest hover:border-forest hover:text-cream font-semibold px-8 py-3 rounded-full transition-colors"
          >
            {t.signature.viewFullMenu}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
