import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import WeatherWidget from '../components/WeatherWidget';
import VoiceAlert from '../components/VoiceAlert';
import SOSModal from '../components/SOSModal';
import RiskCalculator from '../components/RiskCalculator';
import { 
  ShieldAlert, 
  Map, 
  Radio, 
  BookOpen, 
  AlertTriangle, 
  Activity, 
  Compass, 
  PhoneCall, 
  ArrowRight,
  Calculator,
  ShieldCheck
} from 'lucide-react';

export default function Home() {
  const [userCoords, setUserCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [isSOSOpen, setIsSOSOpen] = useState(false);
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState('en');

  // Load language from storage or default
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem('terrainguard_lang') || 'en';
      setCurrentLang(savedLang);
    }
  }, []);

  // Request browser geolocation
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserCoords({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude
          });
        },
        (err) => {
          console.warn('Geolocation access denied or unavailable, using Nilgiris default:', err);
          setUserCoords({ lat: 11.4120, lon: 76.6980 });
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      setUserCoords({ lat: 11.4120, lon: 76.6980 });
    }
  }, []);

  const isCriticalWeather = weatherData?.rain_mm_h >= 50.0;
  const dangerLevel = isCriticalWeather ? 'Extreme' : weatherData?.rain_mm_h >= 25.0 ? 'High' : 'Safe';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-red-500 selection:text-white">
      <Head>
        <title>TerrainGuard – Landslide Early Warning & Emergency Response Platform</title>
        <meta name="description" content="Life-Saving Landslide Early Warning, Geohazard Risk Mapping, and Automated Emergency Response." />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      {/* Main Header & Emergency Hotline */}
      <Navbar 
        onOpenSOS={() => setIsSOSOpen(true)}
        currentLanguage={currentLang}
        onLanguageChange={(lang) => setCurrentLang(lang)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Dynamic Multilingual Voice Alert (Auto-triggers on critical danger) */}
        <VoiceAlert 
          dangerLevel={dangerLevel}
          language={currentLang}
          triggerImmediately={isCriticalWeather}
        />

        {/* Hero Alert Title & Quick Status */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <div>
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Satellite Environmental Telemetry Active
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white mt-1">
              Live Weather & Slope Telemetry Dashboard
            </h1>
            <p className="text-sm text-slate-400 font-medium mt-1">
              Real-time atmospheric precipitation tracking with automatic geohazard early warning thresholds.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsCalcOpen(true)}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all shadow"
            >
              <Calculator className="w-4 h-4 text-amber-400" />
              <span>Slope Physics Calculator</span>
            </button>

            <Link
              href="/danger"
              className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl font-extrabold text-xs sm:text-sm flex items-center gap-2 transition-all shadow-lg shadow-red-600/20"
            >
              <Map className="w-4 h-4" />
              <span>Open Danger Radar Map</span>
            </Link>
          </div>
        </div>

        {/* Live Weather Widget Section */}
        <WeatherWidget 
          currentCoords={userCoords}
          onWeatherUpdate={(data) => setWeatherData(data)}
          onLocationSelect={(loc) => setUserCoords({ lat: loc.lat, lon: loc.lon })}
        />

        {/* Quick Access Operational Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          
          {/* Card 1: Interactive Risk Map */}
          <Link
            href="/danger"
            className="group bg-gradient-to-br from-slate-900 to-slate-900/60 border border-slate-800 hover:border-red-500/60 rounded-3xl p-6 transition-all hover:shadow-2xl hover:shadow-red-500/10 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-4 group-hover:scale-110 transition-transform">
                <Map className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-white group-hover:text-red-400 transition-colors">
                Interactive Danger Map
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-2 font-medium leading-relaxed">
                Color-coded Geohazard gradient overlay (Extreme, High, Moderate, Safe). Click any terrain zone to inspect real-time Landslide Probability and Safety Indices.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-2 text-xs font-bold text-red-400 group-hover:translate-x-1 transition-transform">
              <span>View Danger Zones</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>

          {/* Card 2: Emergency Panic SOS */}
          <div
            onClick={() => setIsSOSOpen(true)}
            className="cursor-pointer group bg-gradient-to-br from-red-950/40 via-slate-900 to-slate-900 border border-red-900/50 hover:border-red-500 rounded-3xl p-6 transition-all hover:shadow-2xl hover:shadow-red-600/20 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-400 mb-4 group-hover:scale-110 transition-transform animate-pulse">
                <Radio className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-white group-hover:text-red-400 transition-colors">
                Emergency SOS & Auto-Alert
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-2 font-medium leading-relaxed">
                One-touch panic dispatch broadcasting live GPS coordinates via SMS to the Central Emergency Desk (+1-800-TERRAIN) and local rescue commanders.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-2 text-xs font-bold text-red-400 group-hover:translate-x-1 transition-transform">
              <span>Trigger SOS Protocol</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Card 3: Survival & Prevention Guides */}
          <Link
            href="/knowledge"
            className="group bg-gradient-to-br from-slate-900 to-slate-900/60 border border-slate-800 hover:border-emerald-500/60 rounded-3xl p-6 transition-all hover:shadow-2xl hover:shadow-emerald-500/10 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition-transform">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-white group-hover:text-emerald-400 transition-colors">
                Survival & Prevention
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-2 font-medium leading-relaxed">
                Actionable pre-disaster bio-engineering measures & split-second survival strategies cached locally for 100% offline access in remote crisis zones.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-2 text-xs font-bold text-emerald-400 group-hover:translate-x-1 transition-transform">
              <span>Read Safety Protocols</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>

        </div>

        {/* Life-Saving Workflow Summary Infographic */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-4">
            Automated Early Warning & Emergency Response Workflow
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-center text-xs">
            <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
              <div className="w-7 h-7 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center mx-auto mb-2 font-bold font-mono">1</div>
              <span className="font-bold text-slate-200">Heavy Rain Telemetry</span>
            </div>
            <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
              <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-2 font-bold font-mono">2</div>
              <span className="font-bold text-slate-200">Map Gradient Turns Red</span>
            </div>
            <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
              <div className="w-7 h-7 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center mx-auto mb-2 font-bold font-mono">3</div>
              <span className="font-bold text-slate-200">Multilingual Voice Warning</span>
            </div>
            <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
              <div className="w-7 h-7 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mx-auto mb-2 font-bold font-mono">4</div>
              <span className="font-bold text-slate-200">SOS Trigger (or Auto-Detection)</span>
            </div>
            <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
              <div className="w-7 h-7 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto mb-2 font-bold font-mono">5</div>
              <span className="font-bold text-slate-200">SMS + Live GPS to Manager</span>
            </div>
            <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
              <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-2 font-bold font-mono">6</div>
              <span className="font-bold text-slate-200">Offline Survival Guidance</span>
            </div>
          </div>
        </div>

      </main>

      {/* Emergency SOS Panic Modal */}
      <SOSModal
        isOpen={isSOSOpen}
        onClose={() => setIsSOSOpen(false)}
        userCoords={userCoords}
        language={currentLang}
      />

      {/* Physics Slope Calculator Modal */}
      <RiskCalculator
        isOpen={isCalcOpen}
        onClose={() => setIsCalcOpen(false)}
      />

      {/* Centralized Emergency Footer with Helpline */}
      <footer className="bg-slate-900 border-t border-slate-800 mt-12 py-8 px-4 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-extrabold text-white">
            <ShieldAlert className="w-5 h-5 text-red-500" />
            <span>TERRAINGUARD SYSTEM</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-300">Central Disaster Control Hotline:</span>
            <a href="tel:18008377246" className="font-black text-red-400 underline">+1-800-TERRAIN (837-7246) / 112</a>
          </div>
          <div>
            <span>Certified Geohazard Early Warning Platform</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
