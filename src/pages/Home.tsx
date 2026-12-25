import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { track } from '../utils/analytics';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import HowItWorks from '../components/HowItWorks';
import Features from '../components/Features';
import ProductDemo from '../components/ProductDemo';
import Pricing from '../components/Pricing';
import Compose from '../components/Compose';
import OrderHistory from '../components/OrderHistory';
import FAQ from '../components/FAQ';
import Footer from '../components/Footer';
import OccasionLinks from '../components/OccasionLinks';
import ChristmasTheme from '../components/ChristmasTheme';

const Home: React.FC = () => {
  const { hash } = useLocation();
  useEffect(() => { track('visit'); }, []);
  // A direct link from the sample may load before React has rendered the target.
  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    const frame = requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: 'instant' }));
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  return (
    <div className="font-sans">
      <Navbar />
      <main className="mt-16">
        <ChristmasTheme><Hero /></ChristmasTheme>
        <HowItWorks />
        <Features />
        <OccasionLinks />
        <ProductDemo />
        <Pricing />
        <Compose />
        <OrderHistory />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
};

export default Home;

