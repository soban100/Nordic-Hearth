import { Flame, Leaf, BadgeCheck, Smartphone } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { Reveal } from '@/components/home/StorySection';

const ICONS = {
  flame: Flame,
  leaf: Leaf,
  badge: BadgeCheck,
  smartphone: Smartphone,
};

export default function WhyChooseUs() {
  const { lang } = useOrders();
  const t = copy[lang];

  return (
    <section className="py-20 sm:py-28 px-6">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center">
          <p className="text-terracotta font-semibold text-sm uppercase tracking-widest">
            {t.why.heading}
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold">
            {t.why.title}
          </h2>
        </Reveal>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: 'flame', title: t.why.craftTitle, body: t.why.craftBody },
            { icon: 'leaf', title: t.why.localTitle, body: t.why.localBody },
            { icon: 'badge', title: t.why.qualityTitle, body: t.why.qualityBody },
            { icon: 'smartphone', title: t.why.easyTitle, body: t.why.easyBody },
          ].map((feature) => {
            const Icon = ICONS[feature.icon];
            return (
              <Reveal key={feature.title}>
                <div className="gold-frame-static h-full bg-white rounded-2xl border border-ink/5 p-7 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
                  <span className="w-12 h-12 rounded-xl bg-forest-pale text-forest-light flex items-center justify-center">
                    <Icon size={22} />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-slate-soft leading-relaxed">{feature.body}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
