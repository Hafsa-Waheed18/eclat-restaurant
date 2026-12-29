/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

import {
  Calendar, Clock, Users, MapPin, Phone, Mail, ShoppingBag,
  X, CheckCircle, ChevronRight, Star, Award, Sparkles, Plus, Trash2
} from 'lucide-react';
import { CulinaryCanvasShowcase } from './components/CulinaryCanvasShowcase';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { Navbar } from './components/Navbar';
import {
  CartItem,
  CONTACT_INFO,
  EVENTS,
  MENU_ITEMS,
  MenuFilterTab,
  MenuItem,
  OPENING_HOURS,
} from './data/restaurant';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export default function App() {
  const [menuTab, setMenuTab] = useState<MenuFilterTab>('all');
  const [isReservationOpen, setIsReservationOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Reservation Form State
  const [resName, setResName] = useState('');
  const [resEmail, setResEmail] = useState('');
  const [resPhone, setResPhone] = useState('');
  const [resGuests, setResGuests] = useState('2');
  const [resDate, setResDate] = useState('2026-06-15');
  const [resTime, setResTime] = useState('19:30');
  const [resNote, setResNote] = useState('');
  const [resSuccess, setResSuccess] = useState(false);

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);

  const filteredMenu = menuTab === 'all'
    ? MENU_ITEMS
    : MENU_ITEMS.filter(item => item.category === menuTab);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id === id) {
        const newQty = i.quantity + delta;
        return newQty > 0 ? { ...i, quantity: newQty } : null;
      }
      return i;
    }).filter(Boolean) as CartItem[]);
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleReservationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResSuccess(true);
  };

  const scrollToSection = (id: string) => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const headerHeight = document.querySelector('header')?.offsetHeight ?? 80;

    if (id === 'home') {
      gsap.to(window, {
        scrollTo: { y: 0, autoKill: true },
        duration: prefersReducedMotion ? 0 : 0.85,
        ease: 'power3.inOut',
      });
      return;
    }

    const element = document.getElementById(id);
    if (element) {
      gsap.to(window, {
        scrollTo: { y: element, offsetY: headerHeight, autoKill: true },
        duration: prefersReducedMotion ? 0 : 0.9,
        ease: 'power3.inOut',
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#111111] text-[#f3f4f6] flex flex-col selection:bg-[#c5a880] selection:text-black">
      {/* Top Navigation Bar */}
      <Navbar
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenReservation={() => setIsReservationOpen(true)}
        onNavigate={scrollToSection}
      />

      {/* Continuous Scroll Flow Main Content */}
      <main className="flex-1">
        {/* 1. Home / Hero Section */}
        <HeroSection
          onOpenReservation={() => setIsReservationOpen(true)}
          onExploreMenu={() => scrollToSection('menu')}
        />

        {/* Pinned Scroll-Controlled Culinary Frame Sequence */}
        <CulinaryCanvasShowcase />

        {/* 2. About Us Section */}
        <AboutSection />

        {/* 3. Menu Section */}
        <section id="menu" className="max-w-7xl mx-auto px-6 lg:px-20 py-24 border-t border-white/10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-[#d4af37] font-semibold mb-3 block">Gastronomic Offerings</span>
            <h2 className="text-4xl lg:text-5xl font-serif text-white mb-4">Our Seasonal Menu</h2>
            <p className="text-white/70">Crafted daily with exceptional ingredients sourced from local organic purveyors and sustainable fisheries.</p>
          </div>

          {/* Menu Category Tabs */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {(['all', 'starters', 'mains', 'desserts', 'wines'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setMenuTab(tab)}
                className={`px-6 py-2.5 rounded-full text-xs font-medium tracking-wider uppercase transition-all ${menuTab === tab
                  ? 'bg-[#d4af37] text-black font-semibold shadow-lg'
                  : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Menu Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredMenu.map(item => (
              <div key={item.id} className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col justify-between hover:border-[#d4af37]/50 transition-colors group">
                <div>
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h3 className="text-xl font-serif text-white group-hover:text-[#d4af37] transition-colors">{item.name}</h3>
                    <span className="text-xl font-serif text-[#d4af37]">${item.price}</span>
                  </div>
                  {item.badge && (
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] tracking-wider uppercase bg-[#d4af37]/20 text-[#d4af37] mb-3 font-semibold">
                      {item.badge}
                    </span>
                  )}
                  <p className="text-sm text-white/60 leading-relaxed mb-6">{item.description}</p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <span className="text-xs text-white/40 uppercase tracking-wider">{item.category}</span>
                  <button
                    onClick={() => addToCart(item)}
                    className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold tracking-wider uppercase bg-white/10 text-white hover:bg-[#d4af37] hover:text-black transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add to Order
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Events Section */}
        <section id="events" className="max-w-7xl mx-auto px-6 lg:px-20 py-24 border-t border-white/10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-[#d4af37] font-semibold mb-3 block">Exclusive Experiences</span>
            <h2 className="text-4xl lg:text-5xl font-serif text-white mb-4">Culinary Events & Dinners</h2>
            <p className="text-white/70">Join Chef Éric for intimate wine pairings, masterclasses, and seasonal solstice celebrations.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {EVENTS.map((evt, idx) => (
              <div key={idx} className="p-8 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#d4af37] font-medium mb-2">
                    <Calendar className="w-4 h-4" /> {evt.date}
                  </div>
                  <h3 className="text-2xl font-serif text-white mb-3">{evt.title}</h3>
                  <p className="text-sm text-white/60 mb-6 leading-relaxed">{evt.desc}</p>
                </div>
                <div>
                  <div className="flex items-center justify-between pt-4 border-t border-white/10 mb-6">
                    <span className="text-xs text-white/40"><Clock className="w-3.5 h-3.5 inline mr-1" /> {evt.time}</span>
                    <span className="text-sm font-semibold text-white">{evt.price}</span>
                  </div>
                  <button
                    onClick={() => setIsReservationOpen(true)}
                    className="w-full py-3 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#d4af37] text-black hover:bg-[#c5a880] transition-colors"
                  >
                    Book Event Seat
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Reservation Section */}
        <section id="reservation" className="max-w-4xl mx-auto px-6 py-24 border-t border-white/10">
          <div className="p-8 lg:p-12 rounded-3xl bg-white/[0.03] border border-white/10 shadow-2xl">
            <div className="text-center max-w-xl mx-auto mb-10">
              <span className="text-xs uppercase tracking-widest text-[#d4af37] font-semibold mb-2 block">Table Booking</span>
              <h2 className="text-3xl lg:text-4xl font-serif text-white mb-3">Reserve Your Experience</h2>
              <p className="text-sm text-white/60">Please select your preferred date, time, and party size. We look forward to hosting you.</p>
            </div>

            {resSuccess ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-[#d4af37]/20 text-[#d4af37] rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-serif text-white mb-2">Reservation Confirmed</h3>
                <p className="text-white/70 max-w-md mx-auto mb-8">
                  Thank you, {resName}. Your table for {resGuests} guests on {resDate} at {resTime} has been successfully reserved. A confirmation email has been sent to {resEmail}.
                </p>
                <button
                  onClick={() => setResSuccess(false)}
                  className="px-8 py-3 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#d4af37] text-black hover:bg-[#c5a880] transition-colors"
                >
                  Make Another Reservation
                </button>
              </div>
            ) : (
              <form onSubmit={handleReservationSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/70 mb-2 font-medium">Full Name</label>
                    <input
                      type="text"
                      required
                      value={resName}
                      onChange={e => setResName(e.target.value)}
                      placeholder="Victoria Sterling"
                      className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/70 mb-2 font-medium">Email Address</label>
                    <input
                      type="email"
                      required
                      value={resEmail}
                      onChange={e => setResEmail(e.target.value)}
                      placeholder="victoria@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/70 mb-2 font-medium">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={resPhone}
                      onChange={e => setResPhone(e.target.value)}
                      placeholder="+1 (555) 234-5678"
                      className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/70 mb-2 font-medium">Party Size</label>
                    <select
                      value={resGuests}
                      onChange={e => setResGuests(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-[#d4af37]"
                    >
                      <option value="1">1 Guest</option>
                      <option value="2">2 Guests</option>
                      <option value="3">3 Guests</option>
                      <option value="4">4 Guests</option>
                      <option value="6">6 Guests</option>
                      <option value="8">8+ Guests (Private)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/70 mb-2 font-medium">Date</label>
                    <input
                      type="date"
                      required
                      value={resDate}
                      onChange={e => setResDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/70 mb-2 font-medium">Time Slot</label>
                    <select
                      value={resTime}
                      onChange={e => setResTime(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-[#d4af37]"
                    >
                      <option value="17:30">17:30 - Early Dining</option>
                      <option value="18:30">18:30 - Prime Evening</option>
                      <option value="19:30">19:30 - Main Seating</option>
                      <option value="20:30">20:30 - Late Seating</option>
                      <option value="21:30">21:30 - Night Cap</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/70 mb-2 font-medium">Special Requests or Dietary Notes</label>
                    <input
                      type="text"
                      value={resNote}
                      onChange={e => setResNote(e.target.value)}
                      placeholder="Anniversary, wine pairing preference, allergies..."
                      className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="px-8 py-3.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#d4af37] text-black hover:bg-[#c5a880] transition-colors shadow-lg"
                  >
                    Confirm Table Reservation
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 lg:px-20 py-12 text-white/60 text-sm">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div>
            <h3 className="text-xl font-serif text-[#d4af37] mb-4">Éclat</h3>
            <p className="text-xs text-white/50 leading-relaxed mb-4">
              Exquisite fine dining in the heart of the city. Uncompromising commitment to culinary excellence and warm hospitality.
            </p>
            <div className="flex items-center gap-3 text-xs text-[#d4af37]">
              <Sparkles className="w-4 h-4" /> Michelin Guide Selected 2026
            </div>
          </div>
          <div>
            <h4 className="text-xs font-semibold tracking-wider uppercase text-white mb-4">Hours of Operation</h4>
            <ul className="space-y-2 text-xs text-white/60">
              {OPENING_HOURS.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold tracking-wider uppercase text-white mb-4">Location & Contact</h4>
            <ul className="space-y-2 text-xs text-white/60">
              <li className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-[#d4af37]" /> {CONTACT_INFO.address}</li>
              <li className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-[#d4af37]" /> {CONTACT_INFO.phone}</li>
              <li className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-[#d4af37]" /> {CONTACT_INFO.email}</li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold tracking-wider uppercase text-white mb-4">Newsletter</h4>
            <p className="text-xs text-white/50 mb-4">Subscribe to receive seasonal menu announcements and private event invites.</p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Your email"
                className="px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#d4af37] flex-1"
              />
              <button className="px-4 py-2 bg-[#d4af37] text-black text-xs font-semibold rounded-lg hover:bg-[#c5a880] transition-colors">
                Join
              </button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-white/40">
          <p>© 2026 Éclat Restaurant Group. All rights reserved.</p>
          <div className="flex gap-6 mt-4 sm:mt-0">
            <a href="#privacy" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#terms" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#wine-club" className="hover:text-white transition-colors">Wine Club</a>
          </div>
        </div>
      </footer>

      {/* Reservation Modal Dialog */}
      {isReservationOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-xl bg-[#181818] border border-white/10 rounded-3xl p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
            <button
              onClick={() => setIsReservationOpen(false)}
              className="absolute top-6 right-6 p-2 text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-8">
              <span className="text-xs uppercase tracking-widest text-[#d4af37] font-semibold mb-2 block">Table Booking</span>
              <h3 className="text-2xl lg:text-3xl font-serif text-white">Reserve Your Table</h3>
            </div>

            {resSuccess ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-[#d4af37]/20 text-[#d4af37] rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h4 className="text-2xl font-serif text-white mb-2">Reservation Confirmed</h4>
                <p className="text-white/70 text-sm mb-8">
                  We look forward to welcoming you, {resName}. Your table is booked for {resGuests} guests on {resDate} at {resTime}.
                </p>
                <button
                  onClick={() => { setResSuccess(false); setIsReservationOpen(false); }}
                  className="px-8 py-3 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#d4af37] text-black hover:bg-[#c5a880] transition-colors"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleReservationSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-white/70 mb-1.5 font-medium">Full Name</label>
                  <input
                    type="text"
                    required
                    value={resName}
                    onChange={e => setResName(e.target.value)}
                    placeholder="Victoria Sterling"
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/70 mb-1.5 font-medium">Email</label>
                    <input
                      type="email"
                      required
                      value={resEmail}
                      onChange={e => setResEmail(e.target.value)}
                      placeholder="victoria@example.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/70 mb-1.5 font-medium">Phone</label>
                    <input
                      type="tel"
                      required
                      value={resPhone}
                      onChange={e => setResPhone(e.target.value)}
                      placeholder="+1 (555) 234-5678"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/70 mb-1.5 font-medium">Party Size</label>
                    <select
                      value={resGuests}
                      onChange={e => setResGuests(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-sm focus:outline-none focus:border-[#d4af37]"
                    >
                      <option value="1">1 Guest</option>
                      <option value="2">2 Guests</option>
                      <option value="3">3 Guests</option>
                      <option value="4">4 Guests</option>
                      <option value="6">6 Guests</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/70 mb-1.5 font-medium">Date</label>
                    <input
                      type="date"
                      required
                      value={resDate}
                      onChange={e => setResDate(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-sm focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/70 mb-1.5 font-medium">Time</label>
                    <select
                      value={resTime}
                      onChange={e => setResTime(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-sm focus:outline-none focus:border-[#d4af37]"
                    >
                      <option value="17:30">17:30</option>
                      <option value="18:30">18:30</option>
                      <option value="19:30">19:30</option>
                      <option value="20:30">20:30</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-white/70 mb-1.5 font-medium">Special Requests</label>
                  <input
                    type="text"
                    value={resNote}
                    onChange={e => setResNote(e.target.value)}
                    placeholder="Allergies, seating preference..."
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
                <div className="pt-4">
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#d4af37] text-black hover:bg-[#c5a880] transition-colors shadow-lg"
                  >
                    Confirm Reservation
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Cart / Order Slide-Over Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-[#181818] border-l border-white/10 h-full flex flex-col p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h3 className="text-xl font-serif text-white flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#d4af37]" /> Your Order Summary
              </h3>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-6 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-20 text-white/40">
                  <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-40" />
                  <p>Your order list is currently empty.</p>
                  <button
                    onClick={() => { setIsCartOpen(false); scrollToSection('menu'); }}
                    className="mt-4 px-6 py-2 rounded-full text-xs font-semibold uppercase bg-white/10 text-white hover:bg-[#d4af37] hover:text-black transition-colors"
                  >
                    Explore Menu
                  </button>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <h4 className="text-sm font-serif text-white">{item.name}</h4>
                      <span className="text-xs text-[#d4af37]">${item.price} each</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors text-xs"
                      >
                        -
                      </button>
                      <span className="text-xs font-medium w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors text-xs"
                      >
                        +
                      </button>
                      <button
                        onClick={() => setCart(prev => prev.filter(i => i.id !== item.id))}
                        className="p-1.5 text-red-400 hover:text-red-300 ml-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-6 border-t border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-white/70">Subtotal</span>
                  <span className="text-xl font-serif text-[#d4af37]">${subtotal}</span>
                </div>
                <button
                  onClick={() => { alert('Order placed successfully! Kitchen has received your ticket.'); setCart([]); setIsCartOpen(false); }}
                  className="w-full py-3.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#d4af37] text-black hover:bg-[#c5a880] transition-colors shadow-lg"
                >
                  Submit Order to Kitchen (${subtotal})
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
