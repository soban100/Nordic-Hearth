import { useOrders } from '@/context/OrderContext';
import { Reveal } from '@/components/home/StorySection';

// Catering options with images, titles and descriptions.
// Copy and options are managed from Admin -> Catering.
export default function CateringSection() {
  const { lang, content } = useOrders();
  const catering = content.catering;
  const c = catering[lang] || catering.en;
  const options = catering.options || [];

  function scrollToContact() {
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section id="catering" className="py-20 sm:py-28 px-6">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center">
          <p className="text-terracotta font-semibold text-sm uppercase tracking-widest">
            {c.heading}
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold">
            {c.title}
          </h2>
        </Reveal>

        <div className="mt-12 space-y-10">
          {options.map((option, index) => {
            const title = (option.title && (option.title[lang] || option.title.en)) || '';
            const body = (option.body && (option.body[lang] || option.body.en)) || '';
            const flipped = index % 2 === 1; // alternate image side
            return (
              <Reveal key={option.id}>
                <div
                  className={`gold-frame grid lg:grid-cols-2 gap-8 items-center bg-white rounded-3xl border border-ink/5 p-6 sm:p-8 shadow-sm ${
                    flipped ? 'lg:[&>*:first-child]:order-2' : ''
                  }`}
                >
                  <img
                    src={option.img}
                    alt={option.alt}
                    className="w-full h-64 object-cover rounded-2xl"
                  />
                  <div className="lg:px-6">
                    <h3 className="font-display text-2xl font-semibold">{title}</h3>
                    <p className="mt-3 text-slate-soft leading-relaxed">{body}</p>
                    <button
                      onClick={scrollToContact}
                      className="mt-6 bg-terracotta hover:bg-terracotta-dark text-noir font-semibold px-7 py-3 rounded-full transition-colors"
                    >
                      {c.book}
                    </button>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
