'use client';

import { SiteHeader } from '@/components/home/SiteHeader';
import { HeroSection } from '@/components/home/HeroSection';
import { ProductSections } from '@/components/home/ProductSections';
import { AboutSection, SiteFooter } from '@/components/home/SiteFooter';
import { FloatingContactWidget } from '@/components/layout/FloatingContactWidget';

const Index = () => (
  <div className="min-h-screen bg-white">
    <SiteHeader />
    <main>
      <HeroSection />
      <section className="container pt-4 lg:pt-2">
        <h1 className="font-display font-bold text-primary text-xl md:text-2xl leading-tight">
          Prodaja alata, mašina i elektromaterijala
        </h1>
      </section>
      <ProductSections />
      <AboutSection />
    </main>
    <SiteFooter />
    <FloatingContactWidget />
  </div>
);

export default Index;
