import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface HeroSectionProps {
  onOpenReservation: () => void;
  onExploreMenu: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenReservation,
  onExploreMenu,
}) => {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(['.hero-reveal', '.hero-media', '.hero-spotlight'], {
          autoAlpha: 1,
          y: 0,
          scale: 1,
        });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          delay: 0.1,
          defaults: { ease: 'power3.out' },
        });

        tl.fromTo(
          '.hero-spotlight',
          { autoAlpha: 0, scale: 0.84 },
          { autoAlpha: 1, scale: 1, duration: 1.35 },
          0
        )
          .fromTo(
            '.hero-reveal',
            { autoAlpha: 0, y: 34 },
            { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.14 },
            0.06
          )
          .fromTo(
            '.hero-media',
            { autoAlpha: 0, y: 28, scale: 0.94 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 1.15 },
            0.22
          );
      });

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-[calc(100svh-80px)] flex items-center px-6 lg:px-20 py-14 lg:py-16 overflow-hidden"
    >
      {/* Subtle architectural warm depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.09)_0%,transparent_68%)]"
      />

      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
        {/* Left Column: Editorial Eyebrow, Refined Headline Hierarchy & Dual CTAs */}
        <div className="lg:col-span-6 flex flex-col items-start z-10">
          <div className="hero-reveal inline-flex items-center gap-3 mb-6">
            <span aria-hidden="true" className="w-10 h-px bg-[#d4af37]" />
            <span className="text-eyebrow">Artisanal Fine Dining</span>
          </div>

          <h1 className="hero-reveal font-serif text-white mb-7 tracking-tight">
            <span className="block text-2xl sm:text-3xl lg:text-[2.15rem] font-light text-white/85 tracking-wide mb-2">
              Welcome to
            </span>
            <span className="block text-display font-light leading-[1.03]">
              <span className="text-[#d4af37] italic font-normal pr-2">Éclat</span>
              <span>restaurant</span>
            </span>
          </h1>

          <p className="hero-reveal text-base sm:text-lg text-white/75 max-w-xl mb-10 font-light leading-relaxed">
            Immerse your senses in an extraordinary culinary journey where seasonal ingredients meet refined technique, timeless hospitality, and artistic mastery.
          </p>

          <div className="hero-reveal flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onOpenReservation}
              className="px-8 py-3.5 border border-[#d4af37]/70 text-white text-xs sm:text-sm font-medium tracking-widest uppercase rounded-full hover:bg-[#d4af37] hover:border-[#d4af37] hover:text-black transition-all duration-300 shadow-[0_12px_35px_rgba(212,175,55,0.16)]"
            >
              Reservation
            </button>

            <button
              type="button"
              onClick={onExploreMenu}
              className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full border border-white/15 bg-white/[0.04] text-xs sm:text-sm font-medium tracking-widest uppercase text-white/90 hover:border-[#d4af37]/60 hover:text-[#d4af37] transition-all duration-300"
            >
              <span>Explore Menu</span>
              <ArrowRight className="w-4 h-4 text-[#d4af37] transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* Right Column: Cast-Iron Skillet Dish with Warm Golden Radial Spotlight */}
        <div className="lg:col-span-6 relative flex justify-center items-center">
          {/* Outer warm candlelight aura */}
          <div
            aria-hidden="true"
            className="hero-spotlight pointer-events-none absolute -inset-10 sm:-inset-16 rounded-full bg-[radial-gradient(circle_at_52%_50%,rgba(212,175,55,0.34)_0%,rgba(197,168,128,0.16)_38%,rgba(212,175,55,0.04)_58%,transparent_76%)] blur-2xl"
          />

          <div className="hero-media relative w-full max-w-2xl rounded-2xl overflow-hidden shadow-[0_30px_80px_rgba(0,0,0,0.85)] border border-[#d4af37]/25 group bg-[#161616]">
            <img
              src="/src/assets/images/edem_hero_skillet_1796466060522.jpg"
              alt="Cast-Iron Seared Pork Chop with Rosemary"
              width={1200}
              height={896}
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              onLoad={() => ScrollTrigger.refresh()}
              className="w-full h-auto aspect-[1200/896] object-cover transform group-hover:scale-105 transition-transform duration-700"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/15 opacity-80"
            />
            <div className="absolute bottom-5 left-6 right-6 flex items-center justify-between gap-4 text-[11px] sm:text-xs text-white/85 tracking-wider uppercase font-medium">
              <span className="text-[#d4af37]">Signature Dish</span>
              <span>Cast-Iron Seared Pork Chop</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
