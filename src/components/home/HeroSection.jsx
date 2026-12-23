import { motion } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';
import { copy } from '@/data/copy';
import { siteData } from '@/data/siteData';

export default function HeroSection() {
  const { lang } = useOrders();
  const t = copy[lang];
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // "Our Story" has its own URL (/story); HomePage scrolls to the section.
  function goToStory() {
    if (pathname === '/story') {
      document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    navigate('/story');
  }

  return (
    <section className="relative h-screen min-h-[560px] flex items-center justify-center overflow-hidden">
      {/* Background image with a warm dark overlay for readable text */}
      <img
        src={siteData.images.hero}
        alt={siteData.images.heroAlt}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/55 to-black/85" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        className="relative z-10 text-center px-6 max-w-3xl"
      >
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-cream leading-tight">
          {t.hero.title}
        </h1>
        <p className="mt-5 text-cream/85 text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
          {t.hero.tagline}
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/menu"
            className="bg-terracotta hover:bg-terracotta-dark text-noir font-semibold px-8 py-3.5 rounded-full transition-colors"
          >
            {t.hero.orderNow}
          </Link>
          <button
            onClick={goToStory}
            className="bg-forest/80 hover:bg-forest text-cream font-semibold px-8 py-3.5 rounded-full backdrop-blur-sm transition-colors"
          >
            {t.hero.ourStory}
          </button>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.button
        onClick={goToStory}
        aria-label={t.hero.scroll}
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-cream/80 hover:text-cream"
      >
        <ChevronDown size={30} />
      </motion.button>
    </section>
  );
}
