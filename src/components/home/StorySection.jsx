import { useEffect, useRef, useState } from 'react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { siteData } from '@/data/siteData';

// Adds the `visible` class when the element scrolls into view.
// Used via a plain div with the .reveal class — no library needed.
export function Reveal({ children, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${visible ? 'visible' : ''} ${className}`}>
      {children}
    </div>
  );
}

export default function StorySection() {
  const { lang } = useOrders();
  const t = copy[lang];

  return (
    <section id="story" className="py-20 sm:py-28 px-6">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
        <Reveal>
          <p className="text-terracotta font-semibold text-sm uppercase tracking-widest">
            {t.story.heading}
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold leading-snug">
            {t.story.title}
          </h2>
          <p className="mt-5 text-slate-soft leading-relaxed">{t.story.body}</p>
        </Reveal>

        {/* Stats */}
        <Reveal className="grid grid-cols-3 gap-4">
          {siteData.stats.map((stat) => (
            <div
              key={stat.key}
              className="bg-white rounded-2xl border border-ink/5 p-6 text-center shadow-sm hover:shadow-md transition-shadow"
            >
              <p className="font-display text-3xl sm:text-4xl font-semibold text-terracotta">
                {stat.value}
              </p>
              <p className="mt-2 text-xs sm:text-sm text-slate-soft">
                {t.story.stats[stat.key]}
              </p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
