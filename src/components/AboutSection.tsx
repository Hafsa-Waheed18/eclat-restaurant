import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const AboutSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const secondaryParallaxRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(['.about-reveal', '.about-plate-primary', '.about-plate-secondary'], {
          autoAlpha: 1,
          y: 0,
          scale: 1,
        });
      });

      mm.add(
        {
          isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
          isMobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
        },
        (context) => {
          const { isDesktop } = context.conditions as { isDesktop: boolean; isMobile: boolean };

          gsap.fromTo(
            '.about-reveal',
            { autoAlpha: 0, y: 30 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.85,
              stagger: 0.1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 82%',
                once: true,
                invalidateOnRefresh: true,
              },
            }
          );

          gsap.fromTo(
            '.about-plate-primary',
            { autoAlpha: 0, y: 34, scale: 0.97 },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              duration: 1.0,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: '.about-plate-primary',
                start: 'top 86%',
                once: true,
                invalidateOnRefresh: true,
              },
            }
          );

          gsap.fromTo(
            '.about-plate-secondary',
            { autoAlpha: 0, y: 42, scale: 0.96 },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              duration: 1.0,
              delay: 0.15,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: '.about-plate-primary',
                start: 'top 86%',
                once: true,
                invalidateOnRefresh: true,
              },
            }
          );

          // Separate parallax wrapper prevents y-property conflicts with the entrance tween.
          if (isDesktop && secondaryParallaxRef.current) {
            gsap.fromTo(
              secondaryParallaxRef.current,
              { y: 18 },
              {
                y: -18,
                ease: 'none',
                scrollTrigger: {
                  trigger: sectionRef.current,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.65,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
        }
      );

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      className="max-w-7xl mx-auto px-6 lg:px-20 py-20 lg:py-28 border-t border-white/10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-center">
        {/* Left Column: Heritage Narrative & Responsive Statistics */}
        <div className="lg:col-span-6">
          <div className="about-reveal inline-flex items-center gap-3 mb-4">
            <span aria-hidden="true" className="w-8 h-px bg-[#d4af37]" />
            <span className="text-eyebrow">Our Heritage</span>
          </div>

          <h2 className="about-reveal text-section-title text-white mb-6">
            A sanctuary of taste, elegance, and authentic gastronomy.
          </h2>

          <p className="about-reveal text-white/70 leading-relaxed mb-6">
            Founded in 2021 by Chef Éric Vance, Éclat was born from a profound respect for artisanal farming, wild foraging, and classical European culinary technique. Every dish tells a story of provenance and dedication.
          </p>

          <p className="about-reveal text-white/70 leading-relaxed mb-9">
            Our intimate dining room provides a serene backdrop where candlelit tables, polished stone, and warm hospitality create an unforgettable evening.
          </p>

          <div className="about-reveal grid grid-cols-1 min-[380px]:grid-cols-3 gap-3 min-[380px]:gap-4 sm:gap-6 pt-6 border-t border-white/10">
            <div className="flex items-baseline justify-between pb-3 border-b border-white/5 min-[380px]:block min-[380px]:pb-0 min-[380px]:border-b-0">
              <span className="block text-2xl sm:text-3xl font-serif text-[#d4af37] min-[380px]:mb-1">
                100%
              </span>
              <span className="text-[11px] sm:text-xs text-white/60 tracking-wider uppercase">
                Organic Produce
              </span>
            </div>
            <div className="flex items-baseline justify-between pb-3 border-b border-white/5 min-[380px]:block min-[380px]:pb-0 min-[380px]:border-b-0">
              <span className="block text-2xl sm:text-3xl font-serif text-[#d4af37] min-[380px]:mb-1">
                450+
              </span>
              <span className="text-[11px] sm:text-xs text-white/60 tracking-wider uppercase">
                Wine Selections
              </span>
            </div>
            <div className="flex items-baseline justify-between min-[380px]:block">
              <span className="block text-2xl sm:text-3xl font-serif text-[#d4af37] min-[380px]:mb-1">
                2
              </span>
              <span className="text-[11px] sm:text-xs text-white/60 tracking-wider uppercase">
                Michelin Guide
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Editorial Diptych with Contrasting Portrait & Widescreen Proportions */}
        <div className="lg:col-span-6 relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 bg-[radial-gradient(circle_at_35%_65%,rgba(212,175,55,0.16)_0%,transparent_65%)] blur-2xl"
          />

          {/* Primary Frame (Portrait 4:5): Chef Plating Artistry */}
          <div className="about-plate-primary ml-auto w-[86%] sm:w-[76%] aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl border border-white/15 relative bg-[#161616]">
            <img
              src="/src/assets/images/eclat_chef_plating_1796471451945.jpg"
              alt="Éclat Chef Plating Culinary Art"
              width={1200}
              height={896}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[54%_22%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/15"
            />
            <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-black/55 backdrop-blur-sm border border-white/10 text-[10px] tracking-[0.2em] uppercase text-white/80">
              The Kitchen
            </span>
          </div>

          {/* Secondary Layered Frame (Widescreen 16:9): Candlelit Stone Dining Room */}
          <div ref={secondaryParallaxRef} className="relative z-10 -mt-14 sm:-mt-24 lg:-mt-28 w-[88%] sm:w-[74%]">
            <div className="about-plate-secondary aspect-[16/9] rounded-2xl overflow-hidden border border-[#d4af37]/40 ring-[6px] ring-[#111111] shadow-[0_28px_70px_rgba(0,0,0,0.9)] bg-[#181818] relative">
              <img
                src="/src/assets/images/edem_interior_1796466083791.jpg"
                alt="Éclat Intimate Candlelit Dining Room"
                width={1376}
                height={768}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
              />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-white/85">
                <span className="text-[#d4af37] font-semibold">Dining Room</span>
                <span className="text-white/75">Candlelit Sanctuary</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
