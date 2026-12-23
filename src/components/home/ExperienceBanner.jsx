import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { siteData } from '@/data/siteData';
import { Reveal } from '@/components/home/StorySection';

// Horizontal strip showing the dining room and the open kitchen.
export default function ExperienceBanner() {
  const { lang } = useOrders();
  const t = copy[lang];

  const cards = [
    {
      img: siteData.images.dining,
      alt: siteData.images.diningAlt,
      title: t.experience.diningTitle,
      body: t.experience.diningBody,
      tag: t.experience.atmosphere,
    },
    {
      img: siteData.images.kitchen,
      alt: siteData.images.kitchenAlt,
      title: t.experience.kitchenTitle,
      body: t.experience.kitchenBody,
      tag: t.experience.openKitchen,
    },
  ];

  return (
    <section className="bg-forest-pale/60 py-16 sm:py-20">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-center">
            {t.experience.stripTitle}
          </h2>
        </Reveal>
        <div className="mt-10 flex gap-6 overflow-x-auto pb-4 snap-x lg:grid lg:grid-cols-2 lg:overflow-visible">
          {cards.map((card) => (
            <Reveal key={card.tag} className="min-w-[300px] lg:min-w-0 snap-center flex-1">
              <div className="gold-frame-static group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow">
                <img
                  src={card.img}
                  alt={card.alt}
                  className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <div className="absolute bottom-0 p-6 text-cream">
                  <span className="text-[11px] uppercase tracking-widest bg-terracotta text-noir font-semibold px-2.5 py-1 rounded-full">
                    {card.tag}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-semibold">{card.title}</h3>
                  <p className="mt-1.5 text-sm text-cream/85">{card.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
