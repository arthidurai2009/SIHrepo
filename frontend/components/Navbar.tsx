import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  ShieldAlert, 
  MapPin, 
  Radio, 
  PhoneCall, 
  Globe, 
  Wifi, 
  WifiOff, 
  Menu, 
  X,
  AlertTriangle,
  BookOpen,
  UserCheck
} from 'lucide-react';

interface NavbarProps {
  onOpenSOS?: () => void;
  currentLanguage?: string;
  onLanguageChange?: (lang: string) => void;
}

export const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'es', name: 'Spanish', native: 'Español' }
];

export default function Navbar({ onOpenSOS, currentLanguage = 'en', onLanguageChange }: NavbarProps) {
  const router = useRouter();
  const [isOnline, setIsOnline] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState(currentLanguage);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleLangSelect = (code: string) => {
    setSelectedLang(code);
    if (onLanguageChange) onLanguageChange(code);
    if (typeof window !== 'undefined') {
      localStorage.setItem('terrainguard_lang', code);
    }
  };

  const navLinks = [
    { name: 'Live Weather', path: '/' },
    { name: 'Danger Map', path: '/danger' },
    { name: 'Survival & Prevention', path: '/knowledge' },
    { name: 'Manager Portal', path: '/manager' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
      {/* Top Emergency Helpline Direct Banner */}
      <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white px-4 py-1.5 text-xs sm:text-sm font-semibold flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
          </span>
          <span>EMERGENCY HELPLINE (24/7):</span>
          <a href="tel:18008377246" className="underline font-black tracking-wider hover:text-red-100 flex items-center gap-1">
            <PhoneCall className="w-3.5 h-3.5 inline" /> +1-800-TERRAIN (837-7246) / 112
          </a>
        </div>
        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center gap-1 text-xs opacity-90">
            {isOnline ? (
              <span className="flex items-center gap-1 text-emerald-200">
                <Wifi className="w-3.5 h-3.5" /> Online Telemetry
              </span>
            ) : (
              <span className="flex items-center gap-1 text-amber-300 font-bold bg-black/20 px-2 py-0.5 rounded">
                <WifiOff className="w-3.5 h-3.5" /> Offline Mode (Cached)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-red-500/20 group-hover:scale-105 transition-transform">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg text-white tracking-tight">TERRAIN<span className="text-red-500">GUARD</span></span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-red-950 text-red-400 border border-red-800/50">Early Warning</span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Landslide Safety & Emergency Response</p>
            </div>
          </Link>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = router.pathname === link.path || (link.path === '/knowledge' && (router.pathname === '/prevention' || router.pathname === '/survival'));
              return (
                <Link
                  key={link.path}
                  href={link.path}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive 
                      ? 'bg-slate-800 text-white font-semibold shadow-inner' 
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Items: Language Picker & SOS Quick Button */}
          <div className="flex items-center gap-3">
            {/* Language Selector */}
            <div className="relative flex items-center bg-slate-800 border border-slate-700 rounded-lg px-2 py-1">
              <Globe className="w-4 h-4 text-slate-400 mr-1.5" />
              <select
                aria-label="Select Language"
                value={selectedLang}
                onChange={(e) => handleLangSelect(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-medium text-slate-200 focus:outline-none cursor-pointer pr-1"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-800 text-slate-200">
                    {lang.native} ({lang.name})
                  </option>
                ))}
              </select>
            </div>

            {/* Quick SOS Trigger Button */}
            <button
              onClick={() => onOpenSOS && onOpenSOS()}
              className="sos-panic-btn px-4 py-2 rounded-xl text-white font-extrabold text-sm flex items-center gap-2 hover:brightness-110 active:scale-95 transition-all shadow-lg"
            >
              <Radio className="w-4 h-4 animate-ping text-white" />
              <span>SOS PANIC</span>
            </button>

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              href={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-base font-medium ${
                router.pathname === link.path
                  ? 'bg-slate-800 text-white font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-800">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenSOS) onOpenSOS();
              }}
              className="w-full sos-panic-btn py-3 rounded-xl text-white font-extrabold text-center flex items-center justify-center gap-2"
            >
              <Radio className="w-5 h-5 animate-pulse" />
              <span>ACTIVATE SOS EMERGENCY DISPATCH</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
