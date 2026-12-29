import React, { useEffect, useRef, useState } from 'react';
import { Menu as MenuIcon, ShoppingBag, X } from 'lucide-react';
import { NAV_LINKS, NavSectionId } from '../data/restaurant';

export interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenReservation: () => void;
  onNavigate: (id: NavSectionId) => void;
}

const OBSERVED_SECTION_IDS = [
  'home',
  'culinary-showcase',
  'about',
  'menu',
  'events',
  'reservation',
] as const;

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  onOpenCart,
  onOpenReservation,
  onNavigate,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');
  const intersectingRef = useRef<Set<string>>(new Set());

  // Track active viewport section with IntersectionObserver without adding extra ScrollTriggers.
  useEffect(() => {
    const elements = OBSERVED_SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            intersectingRef.current.add(entry.target.id);
          } else {
            intersectingRef.current.delete(entry.target.id);
          }
        }

        // Pick the deepest visible section in document order inside the upper-middle reading zone.
        let nextActive: string | null = null;
        for (const id of OBSERVED_SECTION_IDS) {
          if (intersectingRef.current.has(id)) {
            nextActive = id;
          }
        }

        if (nextActive) {
          setActiveSection(nextActive);
        } else if (window.scrollY < 48) {
          setActiveSection('home');
        }
      },
      {
        rootMargin: '-96px 0px -45% 0px',
        threshold: [0, 0.1, 0.25],
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => {
      observer.disconnect();
      intersectingRef.current.clear();
    };
  }, []);

  // Allow dismissing the mobile menu with Escape and prevent accidental horizontal drift.
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleLinkClick = (id: NavSectionId) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <div className="sticky top-0 z-40">
      <header className="relative z-20 bg-[#111111]/90 backdrop-blur-md border-b border-white/10 px-6 lg:px-16 py-5 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="text-2xl lg:text-3xl font-serif tracking-wide text-[#d4af37] whitespace-nowrap shrink-0 hover:opacity-95 transition-opacity"
        >
          Éclat
        </a>

        {/* Zone 2: Desktop Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide text-white/80"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#d4af37]' : 'text-white/80 hover:text-[#d4af37]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px bg-[#d4af37] origin-center transition-transform duration-300 ${
                    isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action & Cart */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="relative p-2.5 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-white/90"
            title="View Order / Cart"
            aria-label={`View Order Cart${cartCount > 0 ? `, ${cartCount} items` : ''}`}
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#d4af37] text-black text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenReservation}
            className="hidden sm:inline-flex px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-black bg-[#d4af37] rounded-full hover:bg-[#c5a880] transition-colors whitespace-nowrap shrink-0 shadow-lg"
          >
            Reservation
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 text-white/90 hover:text-white rounded-lg transition-colors"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => setMobileMenuOpen(false)}
        className={`md:hidden fixed inset-0 z-10 bg-black/60 backdrop-blur-[2px] transition-opacity duration-300 ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Mobile Dropdown anchored directly beneath the sticky header */}
      <nav
        id="mobile-navigation"
        aria-label="Mobile Navigation"
        aria-hidden={!mobileMenuOpen}
        className={`md:hidden absolute top-full inset-x-0 z-20 bg-[#1a1a1a]/95 backdrop-blur-md border-b border-white/10 px-6 py-6 flex flex-col gap-2 shadow-2xl transition-all duration-300 ease-out origin-top ${
          mobileMenuOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-2 pointer-events-none'
        }`}
      >
        {NAV_LINKS.map((link) => {
          const isActive = activeSection === link.id;
          return (
            <button
              key={link.id}
              type="button"
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => handleLinkClick(link.id)}
              aria-current={isActive ? 'location' : undefined}
              className={`text-left py-2.5 px-3 rounded-lg text-lg font-medium transition-colors flex items-center justify-between ${
                isActive
                  ? 'text-[#d4af37] bg-white/[0.04]'
                  : 'text-white/90 hover:text-[#d4af37] hover:bg-white/[0.03]'
              }`}
            >
              <span>{link.label}</span>
              {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]" />}
            </button>
          );
        })}

        <div className="pt-4 mt-2 border-t border-white/10">
          <button
            type="button"
            tabIndex={mobileMenuOpen ? 0 : -1}
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenReservation();
            }}
            className="w-full py-3.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#d4af37] text-black hover:bg-[#c5a880] transition-colors shadow-lg"
          >
            Reserve a Table
          </button>
        </div>
      </nav>
    </div>
  );
};
