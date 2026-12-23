import { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Images } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import Footer from '@/components/layout/Footer';

// Dedicated Gallery page (/gallery) with a centered grid and a lightbox viewer.
// Images, captions and the page heading are managed from Admin -> Gallery.
export default function GalleryPage() {
  const { lang, galleryImages, content } = useOrders();
  const t = copy[lang];
  const page = content.gallery[lang] || content.gallery.en;
  const [active, setActive] = useState(null);

  const caption = (image) => (lang === 'fi' ? image.captionFi || image.caption : image.caption);

  function step(dir) {
    setActive((prev) => (prev + dir + galleryImages.length) % galleryImages.length);
  }

  useEffect(() => {
    if (active === null) return;
    function onKey(e) {
      if (e.key === 'Escape') setActive(null);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  const current = active !== null ? galleryImages[active] : null;

  return (
    <>
      <div className="pt-24 pb-20 px-4 sm:px-6 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-center">
            {page.title}
          </h1>
          <p className="mt-3 text-slate-soft text-center">{page.tagline}</p>

          {galleryImages.length === 0 && (
            <div className="mt-12 text-center text-slate-soft">
              <Images size={32} className="mx-auto" />
              <p className="mt-3">{t.gallery.empty}</p>
            </div>
          )}

          <div className="mt-12 flex flex-wrap justify-center gap-6 max-w-6xl mx-auto">
            {galleryImages.map((image, index) => (
              <button
                key={image.id}
                onClick={() => setActive(index)}
                className="gold-frame group relative w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] bg-white rounded-3xl border border-ink/5 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-left"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={image.img}
                    alt={image.alt}
                    loading="lazy"
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <p className="font-display text-lg font-semibold text-cream">
                      {caption(image)}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <Footer />

      {/* Lightbox */}
      {current && (
        <div
          className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-10"
          onClick={() => setActive(null)}
        >
          <button
            onClick={() => setActive(null)}
            aria-label={t.gallery.close}
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white border border-ink/15 text-cream flex items-center justify-center hover:bg-terracotta hover:text-noir transition-colors z-10"
          >
            <X size={20} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              step(-1);
            }}
            aria-label={t.gallery.prev}
            className="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-white border border-ink/15 text-cream flex items-center justify-center hover:bg-terracotta hover:text-noir transition-colors z-10"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
            aria-label={t.gallery.next}
            className="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-white border border-ink/15 text-cream flex items-center justify-center hover:bg-terracotta hover:text-noir transition-colors z-10"
          >
            <ChevronRight size={22} />
          </button>

          <div className="max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={current.img}
              alt={current.alt}
              className="w-full max-h-[72vh] object-contain rounded-2xl border border-ink/15 shadow-2xl"
            />
            <p className="mt-4 text-center font-display text-xl sm:text-2xl font-semibold text-cream">
              {caption(current)}
            </p>
            <p className="mt-1 text-center text-xs tracking-widest text-slate-soft">
              {active + 1} / {galleryImages.length}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
