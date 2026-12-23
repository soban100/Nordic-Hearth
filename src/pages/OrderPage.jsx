import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ShoppingBag } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import {
  categoryDesc,
  categoryLabel,
  categoryPath,
  findCategoryBySlug,
} from '@/data/categories';
import Footer from '@/components/layout/Footer';
import { DietBadge } from '@/components/home/SignatureDishes';
import { formatPrice } from '@/utils/formatters';

const DIETS = ['Vegan', 'Gluten-Free', 'Lactose-Free', 'Vegetarian'];

// /menu shows the category picker.
// /categories/:slug shows the dishes of one category, e.g. /categories/main.
// Categories come from OrderContext and are managed in Admin -> Categories.
export default function OrderPage() {
  const { slug } = useParams();
  const { lang, items, categories, addToOrder } = useOrders();
  const t = copy[lang];

  const [diet, setDiet] = useState([]);

  const categoryEntry = slug ? findCategoryBySlug(categories, slug) : null;
  const category = categoryEntry?.name ?? null;

  const dietLabels = {
    Vegan: t.order.vegan,
    'Gluten-Free': t.order.glutenFree,
    'Lactose-Free': t.order.lactoseFree,
    Vegetarian: t.order.vegetarian,
  };

  function toggleDiet(label) {
    setDiet((prev) =>
      prev.includes(label) ? prev.filter((d) => d !== label) : [...prev, label]
    );
  }

  // Unknown category in the URL: send the visitor back to the menu.
  if (slug && !categoryEntry) {
    return <Navigate to="/menu" replace />;
  }

  // Alternate spellings such as /categories/mains redirect to /categories/main.
  if (categoryEntry && categoryEntry.slug !== slug) {
    return <Navigate to={categoryPath(categories, categoryEntry.name)} replace />;
  }

  // Apply the dietary filters to the open category
  const visible = items.filter((item) => {
    const inCategory = item.category === category;
    const matchesDiet = diet.every((d) => item.diet.includes(d));
    return inCategory && matchesDiet;
  });

  return (
    <>
      <div className="pt-24 pb-20 px-4 sm:px-6 min-h-screen">
        <div className="max-w-6xl mx-auto">
          {category === null ? (
            /* Category picker */
            <>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-center">
                {t.order.title}
              </h1>
              <p className="mt-3 text-slate-soft text-center">{t.order.tagline}</p>

              <div className="mt-12 text-center">
                <p className="text-terracotta font-semibold text-sm uppercase tracking-widest">
                  {t.order.chooseCategory}
                </p>
                <p className="mt-2 text-sm text-slate-soft">{t.order.categoryHint}</p>
              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-6 max-w-6xl mx-auto">
                {categories.map((cat) => {
                  const img = cat.img || items.find((item) => item.category === cat.name)?.img;
                  const count = items.filter((item) => item.category === cat.name).length;
                  return (
                    <Link
                      key={cat.id}
                      to={categoryPath(categories, cat.name)}
                      className="gold-frame group w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] bg-white rounded-3xl border border-ink/5 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col text-center"
                    >
                      <div className="relative w-full h-52 overflow-hidden">
                        {img && (
                          <img
                            src={img}
                            alt={categoryLabel(cat, lang)}
                            className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                      </div>
                      <div className="p-7 flex flex-col items-center flex-1 w-full">
                        <span className="text-[11px] font-semibold uppercase tracking-widest text-terracotta">
                          {count} {t.order.dishes}
                        </span>
                        <h2 className="mt-2 font-display text-2xl font-semibold">
                          {categoryLabel(cat, lang)}
                        </h2>
                        <p className="mt-2.5 text-base text-slate-soft flex-1">
                          {categoryDesc(cat, lang)}
                        </p>
                        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-light group-hover:text-terracotta transition-colors">
                          {t.order.browse}
                          <ArrowRight size={15} />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </>
          ) : (
            /* Dishes inside the chosen category */
            <>
              <div className="text-center">
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-soft hover:text-ink transition-colors"
                >
                  <ChevronLeft size={16} />
                  {t.order.backToCategories}
                </Link>
                <h1 className="mt-4 font-display text-3xl sm:text-4xl font-semibold">
                  {categoryLabel(categoryEntry, lang)}
                </h1>
                <p className="mt-3 text-slate-soft">{categoryDesc(categoryEntry, lang)}</p>
              </div>

              {/* Centered category + dietary filters */}
              <div className="sticky top-16 z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-noir/90 backdrop-blur-md mt-8">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={categoryPath(categories, cat.name)}
                      aria-current={category === cat.name ? 'page' : undefined}
                      className={`px-5 py-2 rounded-full text-sm font-medium border transition-colors ${
                        category === cat.name
                          ? 'bg-terracotta text-noir border-terracotta'
                          : 'bg-white text-slate-soft border-ink/10 hover:border-terracotta/50'
                      }`}
                    >
                      {categoryLabel(cat, lang)}
                    </Link>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                  {DIETS.map((label) => (
                    <button
                      key={label}
                      onClick={() => toggleDiet(label)}
                      className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        diet.includes(label)
                          ? 'bg-forest text-cream border-forest'
                          : 'bg-white text-slate-soft border-ink/10 hover:border-ink/30'
                      }`}
                    >
                      {dietLabels[label]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dish grid */}
              {visible.length === 0 ? (
                <div className="mt-16 text-center text-slate-soft">
                  <ShoppingBag size={32} className="mx-auto" />
                  <p className="mt-3">{t.order.noMatches}</p>
                </div>
              ) : (
                <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-7 max-w-5xl mx-auto justify-items-center">
                  {visible.map((item) => (
                    <div
                      key={item.id}
                      className="gold-frame group w-full bg-white rounded-2xl border border-ink/5 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col"
                    >
                      <div className="relative overflow-hidden">
                        <img
                          src={item.img}
                          alt={item.alt}
                          className={`w-full h-44 object-cover group-hover:scale-105 transition-transform duration-500 ${
                            item.soldOut ? 'grayscale opacity-60' : ''
                          }`}
                        />
                        {item.soldOut && (
                          <span className="absolute inset-0 flex items-center justify-center">
                            <span className="bg-black/80 text-cream text-xs font-semibold px-4 py-2 rounded-full border border-ink/15">
                              {t.order.soldOut}
                            </span>
                          </span>
                        )}
                      </div>
                      <div className="p-5 flex flex-col flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-display text-lg font-semibold leading-snug">
                            {lang === 'fi' ? item.nameFi || item.name : item.name}
                          </h3>
                          <span className="font-display text-lg font-semibold text-terracotta whitespace-nowrap">
                            {formatPrice(item.price)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm text-slate-soft flex-1">
                          {lang === 'fi' ? item.descFi || item.desc : item.desc}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {item.diet.map((d) => (
                            <DietBadge key={d} label={d} />
                          ))}
                        </div>
                        {item.soldOut ? (
                          <button
                            disabled
                            className="mt-4 w-full bg-white text-slate-soft border border-ink/10 font-semibold py-2.5 rounded-full cursor-not-allowed"
                          >
                            {t.order.soldOut}
                          </button>
                        ) : (
                          <button
                            onClick={() => addToOrder(item)}
                            className="mt-4 w-full bg-terracotta hover:bg-terracotta-dark text-noir font-semibold py-2.5 rounded-full transition-colors"
                          >
                            {t.order.add}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
}
