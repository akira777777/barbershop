import React, { useState, useEffect, useRef } from 'react';
import { HashRouter } from 'react-router-dom';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Scissors, Monitor, MessageCircle, Menu, X, Instagram, Facebook, Twitter, Calendar, MapPin, Clock, Phone, Sun, Moon, ShoppingBag, Star } from 'lucide-react';
import { BARBERS, SERVICES, MOCK_CUSTOMERS, SHOP_ADDRESS, MOCK_INVENTORY } from './constants';
import { Booking, Customer, SystemLog, InventoryItem } from './types';
import BookingModal from './components/BookingModal';
import AdminDashboard from './components/AdminDashboard';
import TelegramBot from './components/TelegramBot';
import { HeritageSection } from './components/AdditionalSections';

enum View {
  LANDING = 'LANDING',
  ADMIN = 'ADMIN',
  TELEGRAM = 'TELEGRAM'
}

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.LANDING);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  // App State
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customers, setCustomers] = useState<Customer[]>(MOCK_CUSTOMERS);
  const [systemLogs, setSystemLogs] = useState<SystemLog[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>(MOCK_INVENTORY);

  // #region agent log
  React.useEffect(() => {
    fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'App.tsx:24', message: 'App initialized - using MOCK data from constants', data: { servicesCount: SERVICES.length, barbersCount: BARBERS.length, customersCount: MOCK_CUSTOMERS.length, inventoryCount: MOCK_INVENTORY.length, apiServiceImported: false }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'B' }) }).catch(() => { });
  }, []);
  // #endregion

  const handleBooking = (newBooking: Booking) => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'App.tsx:26', message: 'handleBooking called - NO API call detected', data: { bookingId: newBooking.id, serviceId: newBooking.serviceId, barberId: newBooking.barberId, date: newBooking.date, time: newBooking.time, customerName: newBooking.customerName }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'A' }) }).catch(() => { });
    // #endregion
    setBookings((prev) => {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'App.tsx:28', message: 'Adding booking to local state (not persisted to DB)', data: { bookingId: newBooking.id, prevBookingsCount: prev.length }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'A' }) }).catch(() => { });
      // #endregion
      return [...prev, newBooking];
    });

    setCustomers((prevCustomers) => {
      const existingIndex = prevCustomers.findIndex(c => c.name === newBooking.customerName);
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'App.tsx:31', message: 'Updating customer state', data: { customerName: newBooking.customerName, existingIndex, isNewCustomer: existingIndex < 0 }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'C' }) }).catch(() => { });
      // #endregion
      if (existingIndex >= 0) {
        const updated = [...prevCustomers];
        updated[existingIndex] = {
          ...updated[existingIndex],
          totalVisits: updated[existingIndex].totalVisits + 1,
          lastVisit: new Date().toISOString().split('T')[0],
          preferences: {
            ...updated[existingIndex].preferences,
            styleNotes: newBooking.specialRequests || updated[existingIndex].preferences?.styleNotes
          }
        };
        return updated;
      } else {
        const newCustomer: Customer = {
          id: `c-${Date.now()}`,
          name: newBooking.customerName,
          phone: newBooking.customerPhone,
          totalVisits: 1,
          joinDate: new Date().toISOString().split('T')[0],
          status: 'new',
          preferences: {
            styleNotes: newBooking.specialRequests,
            barberId: newBooking.barberId
          }
        };
        return [...prevCustomers, newCustomer];
      }
    });

    const barberName = BARBERS.find(b => b.id === newBooking.barberId)?.name || 'Barber';
    const log: SystemLog = {
      id: `log-${Date.now()}`,
      type: 'confirmation',
      recipient: newBooking.customerName,
      timestamp: Date.now(),
      status: 'sent',
      message: `CONFIRMATION: Booking confirmed for ${newBooking.date} at ${newBooking.time} with ${barberName}.`
    };
    setSystemLogs(prev => [...prev, log]);
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'App.tsx:69', message: 'handleBooking completed - booking only in React state, NOT in database', data: { bookingId: newBooking.id }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'A' }) }).catch(() => { });
    // #endregion
  };

  const handleToggleBlock = (barberId: string, date: string, time: string) => {
    setBookings(prev => {
      const existing = prev.find(b => b.barberId === barberId && b.date === date && b.time === time);
      if (existing) {
        if (existing.status === 'blocked') {
          return prev.filter(b => b.id !== existing.id);
        }
        return prev;
      } else {
        const newBlock: Booking = {
          id: `blk-${Date.now()}`,
          serviceId: 'blocked',
          barberId,
          date,
          time,
          customerName: 'Blocked',
          customerPhone: '',
          status: 'blocked',
          createdAt: Date.now()
        };
        return [...prev, newBlock];
      }
    });
  };

  const handleAddLog = (log: SystemLog) => {
    setSystemLogs(prev => [...prev, log]);
  };

  return (
    <div className="min-h-screen font-sans text-zinc-100 bg-background-dark">
      {/* Admin Switcher (Hidden in production ideally, but visible here for demo) */}
      <div className="fixed bottom-4 left-4 z-50 flex gap-1 bg-black/80 backdrop-blur p-1 rounded-full border border-white/10 opacity-50 hover:opacity-100 transition-opacity">
        <TabButton
          active={currentView === View.LANDING}
          onClick={() => setCurrentView(View.LANDING)}
          icon={<Monitor size={14} />}
          label="Site"
        />
        <TabButton
          active={currentView === View.TELEGRAM}
          onClick={() => setCurrentView(View.TELEGRAM)}
          icon={<MessageCircle size={14} />}
          label="Bot"
        />
        <TabButton
          active={currentView === View.ADMIN}
          onClick={() => setCurrentView(View.ADMIN)}
          icon={<Monitor size={14} />}
          label="Admin"
        />
      </div>

      <div className="min-h-screen">
        {currentView === View.LANDING && (
          <LandingPage
            onBookClick={() => setIsBookingOpen(true)}
          />
        )}

        {currentView === View.ADMIN && (
          <AdminDashboard
            bookings={bookings}
            customers={customers}
            logs={systemLogs}
            inventory={inventory}
            onAddLog={handleAddLog}
            onToggleBlock={handleToggleBlock}
            onBook={handleBooking}
          />
        )}

        {currentView === View.TELEGRAM && (
          <TelegramBot />
        )}
      </div>

      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        onBook={handleBooking}
      />

      {/* Vercel Speed Insights - tracks performance metrics */}
      <SpeedInsights />
    </div>
  );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${active
      ? 'bg-primary text-black shadow-sm'
      : 'text-zinc-400 hover:text-white'
      }`}
  >
    {icon}
    {label}
  </button>
);

interface LandingPageProps {
  onBookClick: () => void;
}

const ServiceCard: React.FC<{ service: any; onClick: () => void }> = ({ service, onClick }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const handleMouseEnter = () => {
    // Only play video if no custom image is available
    if (videoRef.current && !service.imageUrl) {
      videoRef.current.play().catch(() => { });
    }
  };

  const handleMouseLeave = () => {
    if (videoRef.current && !service.imageUrl) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <div
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative aspect-[3/4] overflow-hidden cursor-pointer border border-white/5 bg-surface-dark hover:border-primary/50 transition-all duration-300"
    >
      <div className="absolute inset-0 bg-black/60 z-20 pointer-events-none group-hover:bg-black/40 transition-colors duration-500"></div>

      {/* Loading Skeleton */}
      {service.imageUrl && isLoading && !imageError && (
        <div className="absolute inset-0 z-10 bg-zinc-900 animate-pulse flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
        </div>
      )}

      {/* Custom Image Background (Priority) */}
      {service.imageUrl && !imageError ? (
        <img
          src={service.imageUrl}
          alt={service.name}
          loading="lazy"
          onLoad={() => setIsLoading(false)}
          onError={() => {
            setImageError(true);
            setIsLoading(false);
          }}
          className={`absolute inset-0 w-full h-full object-cover z-10 transition-all duration-700 group-hover:scale-110 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
        />
      ) : service.videoUrl ? (
        /* Video Background Layer (Fallback) */
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 grayscale group-hover:grayscale-0"
          src={service.videoUrl}
        />
      ) : (
        /* Final Fallback - Solid color */
        <div className="absolute inset-0 z-10 bg-gradient-to-br from-zinc-800 via-zinc-900 to-black"></div>
      )}

      {/* Static Background Image (Behind video/image, only if no custom image) */}
      {!service.imageUrl && (
        <div className="absolute inset-0 z-0">
          <img
            alt={service.name}
            className="w-full h-full object-cover grayscale opacity-60 group-hover:scale-105 transition-transform duration-700"
            src={`https://source.unsplash.com/random/800x600/?barber,${service.category},haircut`}
          />
        </div>
      )}

      <div className="absolute bottom-0 left-0 p-6 z-30 w-full">
        <div className="flex flex-col gap-2">
          <div className="w-10 h-[2px] bg-primary mb-2"></div>
          <h3 className="text-white text-3xl font-display uppercase tracking-wide">{service.name}</h3>
          <p className="text-zinc-400 text-sm font-body line-clamp-2">{service.description}</p>
          <div className="flex justify-between items-center mt-4">
            <p className="text-primary font-display text-xl">${service.price}</p>
            <span className="text-xs uppercase tracking-widest text-white/60 group-hover:text-primary transition-colors">{service.duration} MIN</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const LandingPage: React.FC<LandingPageProps> = ({ onBookClick }) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="bg-[#12110d] text-white selection:bg-primary selection:text-black">

      {/* 1. Top Black Bar */}
      <div className="bg-black/80 text-[10px] uppercase tracking-widest font-bold text-zinc-400 py-2 md:py-3 px-3 md:px-12 flex flex-row flex-wrap justify-between items-center gap-2 border-b border-white/5 relative z-50">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
          <span className="text-[9px] md:text-[10px]">Open 7 days</span>
        </div>
        <div className="flex items-center gap-3 md:gap-6">
          <div className="flex items-center gap-1 md:gap-2">
            <MapPin size={10} className="text-primary" />
            <span className="hidden sm:inline text-[9px] md:text-[10px]">{SHOP_ADDRESS}</span>
            <span className="sm:hidden text-[9px]">NYC</span>
          </div>
          <div className="flex items-center gap-1 md:gap-2">
            <Phone size={10} className="text-primary" />
            <span className="text-[9px] md:text-[10px]">1-366-253-7950</span>
          </div>
        </div>
      </div>

      {/* 2. Navigation */}
      <header className={`fixed left-0 right-0 z-40 transition-all duration-300 ${isScrolled ? 'top-0 bg-black/90 backdrop-blur-lg py-4 border-b border-white/10' : 'top-[42px] bg-transparent py-8'}`}>
        <div className="px-6 md:px-12 flex items-center justify-between">
          {/* Logo */}
          <div className="flex flex-col">
            <h1 className="text-2xl font-display font-bold leading-none tracking-tighter">THE BARBER</h1>
            <span className="text-[10px] tracking-[0.3em] text-primary uppercase">Shop Saloon</span>
          </div>

          {/* Desktop Menu */}
          <nav className="hidden lg:flex items-center gap-8">
            {['The Home', 'Services', 'Barbers', 'Contact'].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-primary transition-colors">
                {item}
              </a>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
              <ShoppingBag size={16} className="text-primary" />
              <span>Cart (0)</span>
            </div>
            <button
              onClick={onBookClick}
              className="bg-primary hover:bg-primary-hover text-black px-6 py-2 text-xs font-bold uppercase tracking-widest transition-colors"
            >
              Book Now
            </button>
          </div>
        </div>
      </header>

      {/* 3. Hero Section (Figma Layout) */}
      <section className="relative min-h-screen flex items-center pt-32 md:pt-20 overflow-hidden bg-[#12110d]" id="the home">
        {/* Background Texture/Gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-zinc-800/20 via-[#12110d] to-[#12110d]"></div>

        <div className="container mx-auto px-6 md:px-12 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center h-full">

          {/* Left Content */}
          <div className="lg:col-span-6 flex flex-col gap-8 pt-20 lg:pt-0">
            <div className="flex flex-col">
              <h2 className="text-[60px] md:text-[100px] leading-[0.9] font-display uppercase text-white">
                The <br /> Barber<span className="text-transparent stroke-text">shop</span>
              </h2>
              <h3 className="text-xl md:text-2xl text-primary font-display uppercase tracking-widest mt-4">
                Expert Haircuts and Grooming Services
              </h3>
            </div>

            <p className="text-zinc-400 max-w-md font-body text-sm leading-relaxed border-l-2 border-primary/30 pl-6">
              At The Finest Barbershop, we offer a wide range of professional hair cutting and grooming services for men. Our experienced barbers use the latest techniques and tools to give you the perfect look.
            </p>

            <div className="flex flex-wrap gap-4 mt-4">
              <button
                onClick={onBookClick}
                className="bg-primary text-black px-8 py-4 text-sm font-bold uppercase tracking-widest hover:bg-white transition-colors"
              >
                Book A Haircut
              </button>
              <button className="border border-white/20 text-white px-8 py-4 text-sm font-bold uppercase tracking-widest hover:border-primary hover:text-primary transition-colors">
                Start Shopping
              </button>
            </div>

            {/* Socials minimal */}
            <div className="flex gap-4 mt-8">
              <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center hover:bg-primary hover:text-black transition-colors cursor-pointer"><Facebook size={14} /></div>
              <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center hover:bg-primary hover:text-black transition-colors cursor-pointer"><Instagram size={14} /></div>
              <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center hover:bg-primary hover:text-black transition-colors cursor-pointer"><Twitter size={14} /></div>
            </div>
          </div>

          {/* Right Image (Man) */}
          <div className="lg:col-span-6 h-full relative flex items-end justify-center lg:justify-end">
            {/* Decorative Circle behind head */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl"></div>

            <img
              src="https://images.unsplash.com/photo-1593702295094-aea8c5c13586?q=80&w=2574&auto=format&fit=crop"
              alt="Barber Model"
              className="relative z-10 w-full max-w-[600px] object-cover mask-image-gradient"
              style={{
                maskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)'
              }}
            />

            {/* Floating Badge */}
            <div className="absolute bottom-20 -left-10 z-20 bg-black/80 backdrop-blur border border-white/10 p-4 rounded-full w-32 h-32 flex flex-col items-center justify-center text-center hidden lg:flex" style={{ animation: 'spin 20s linear infinite' }}>
              <svg viewBox="0 0 100 100" width="100" height="100" className="absolute top-0 left-0 w-full h-full">
                <path id="curve" d="M 50 50 m -37 0 a 37 37 0 1 1 74 0 a 37 37 0 1 1 -74 0" fill="transparent" />
                <text className="text-[10px] uppercase font-bold tracking-[0.2em] fill-primary">
                  <textPath href="#curve">
                    Premium Quality * Since 2012 *
                  </textPath>
                </text>
              </svg>
              <Scissors size={24} className="text-white" />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Services Section */}
      <section className="py-24 bg-[#12110d] relative" id="services">
        <div className="container mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div>
              <span className="text-primary text-xs font-bold uppercase tracking-widest">Our Menu</span>
              <h2 className="text-5xl md:text-7xl font-display uppercase text-white mt-2">Services</h2>
            </div>
            <div className="h-[1px] flex-1 bg-white/10 mx-8 mb-4 hidden md:block"></div>
            <p className="text-zinc-400 max-w-sm text-sm font-body">
              Precision cuts, hot towel shaves, and beard grooming delivered by master barbers in a relaxed atmosphere.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {SERVICES.slice(0, 4).map(service => (
              <ServiceCard key={service.id} service={service} onClick={onBookClick} />
            ))}
          </div>

          <div className="flex justify-center mt-16">
            <button
              onClick={onBookClick}
              className="border border-primary text-primary px-10 py-4 text-sm font-bold uppercase tracking-widest hover:bg-primary hover:text-black transition-colors"
            >
              View Full Menu
            </button>
          </div>
        </div>
      </section>

      {/* 5. Barbers Section */}
      <section className="py-24 bg-surface-dark border-y border-white/5" id="barbers">
        <div className="container mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <span className="text-primary text-xs font-bold uppercase tracking-widest">The Team</span>
            <h2 className="text-5xl font-display uppercase text-white mt-2">Master Barbers</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {BARBERS.map(barber => (
              <div key={barber.id} className="group cursor-pointer" onClick={onBookClick}>
                <div className="h-[400px] overflow-hidden mb-6 relative">
                  <div className="absolute inset-0 bg-primary/20 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 mix-blend-overlay"></div>
                  <img
                    src={barber.image}
                    alt={barber.name}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                  />
                </div>
                <div className="text-center">
                  <h4 className="text-2xl font-display uppercase text-white">{barber.name}</h4>
                  <p className="text-primary text-xs font-bold uppercase tracking-widest mt-1">{barber.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5.5 Heritage & Tradition Section - NEW */}
      <HeritageSection />

      {/* 6. Location (Dark Theme) */}
      <section className="relative h-[600px] bg-[#12110d] flex items-center" id="contact">
        {/* Map Background (Grayscale) */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDYhaNk2wRLlgz4_jardgIZGuQ3mrKt844LK-JyVw0YreRGEBQOktOKQzLpnqPDhWSXF9A_LoHD1PfgD-PPGIS_PiiiE-WR0_rKwwhh-uqfcmg_o-n0yGolrFwoDYJ-Xna_3m2sJHrMh-hflu_Q5UwTiYToZqPRIvqyQDRAZu0yIkrckoREFL2isEx9Iav89idwwURwn8V6XLEM4VyJElyRKYoR_bR6ttvIcZ-89PaF9LbrcHHKPUOGLJlN1Gm6oZLjBjmQf-lxzm3j"
            className="w-full h-full object-cover opacity-30 grayscale invert"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#12110d] via-[#12110d]/80 to-transparent"></div>
        </div>

        <div className="container mx-auto px-6 md:px-12 relative z-10">
          <div className="max-w-lg">
            <h2 className="text-6xl font-display uppercase text-white mb-8">Visit Us</h2>

            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-surface-dark border border-white/10 flex items-center justify-center text-primary">
                  <MapPin size={24} />
                </div>
                <div>
                  <h5 className="font-display uppercase text-xl mb-1">Location</h5>
                  <p className="text-zinc-400 font-body text-sm">124 Lexington Avenue<br />Manhattan, NY 10016</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-surface-dark border border-white/10 flex items-center justify-center text-primary">
                  <Clock size={24} />
                </div>
                <div>
                  <h5 className="font-display uppercase text-xl mb-1">Hours</h5>
                  <p className="text-zinc-400 font-body text-sm">Mon - Fri: 9:00 AM - 8:00 PM<br />Sat - Sun: 10:00 AM - 6:00 PM</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-surface-dark border border-white/10 flex items-center justify-center text-primary">
                  <Phone size={24} />
                </div>
                <div>
                  <h5 className="font-display uppercase text-xl mb-1">Contact</h5>
                  <p className="text-zinc-400 font-body text-sm">+1 (555) 123-4567<br />hello@v-barber.com</p>
                </div>
              </div>
            </div>

            <button className="mt-12 bg-white text-black px-8 py-4 text-sm font-bold uppercase tracking-widest hover:bg-primary transition-colors">
              Get Directions
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-zinc-500 py-12 border-t border-white/10">
        <div className="container mx-auto px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start">
            <h2 className="text-2xl font-display font-bold text-white uppercase tracking-tighter">The Barber</h2>
            <p className="text-[10px] uppercase tracking-widest mt-1">© 2024 All Rights Reserved</p>
          </div>

          <div className="flex gap-6">
            <a href="#" className="hover:text-primary transition-colors"><Instagram size={20} /></a>
            <a href="#" className="hover:text-primary transition-colors"><Twitter size={20} /></a>
            <a href="#" className="hover:text-primary transition-colors"><Facebook size={20} /></a>
          </div>
        </div>
      </footer>
    </div>
  );
};