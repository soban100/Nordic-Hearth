import { useEffect, useLayoutEffect, useRef } from 'react';
import HeroSection from '@/components/home/HeroSection';
import StorySection from '@/components/home/StorySection';
import ExperienceBanner from '@/components/home/ExperienceBanner';
import WhyChooseUs from '@/components/home/WhyChooseUs';
import SignatureDishes from '@/components/home/SignatureDishes';
import BuffetSection from '@/components/home/BuffetSection';
import SpecialOffersSection from '@/components/home/SpecialOffersSection';
import CateringSection from '@/components/home/CateringSection';
import ReviewsSection from '@/components/home/ReviewsSection';
import LocationsContact from '@/components/home/LocationsContact';
import Footer from '@/components/layout/Footer';

// The Home page stacks all marketing sections in order.
//
// `section` is set when the URL targets one of the section routes
// (/story, /buffet, /catering, /locations, /contact).
export default function HomePage({ section = null, openCart }) {
  const previousSection = useRef(section);

  // First mount: direct visit, refresh or arriving from another page.
  // Land on the requested section before the browser paints.
  useLayoutEffect(() => {
    if (section) {
      document.getElementById(section)?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
    // Only run when the page mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Already on the Home page: glide from the current position to the newly
  // selected section, or smoothly back to the top for "/".
  useEffect(() => {
    if (previousSection.current === section) return;
    previousSection.current = section;

    if (section) {
      document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [section]);

  return (
    <>
      <HeroSection />
      <StorySection />
      <ExperienceBanner />
      <WhyChooseUs />
      <SignatureDishes openCart={openCart} />
      <BuffetSection />
      <SpecialOffersSection />
      <CateringSection />
      <ReviewsSection />
      <LocationsContact />
      <Footer />
    </>
  );
}
