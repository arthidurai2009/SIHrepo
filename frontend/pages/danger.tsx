import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import Navbar from '../components/Navbar';
import SOSModal from '../components/SOSModal';
import RiskCalculator from '../components/RiskCalculator';
import VoiceAlert from '../components/VoiceAlert';
import { 
  ShieldAlert, 
  MapPin, 
  Radio, 
  AlertTriangle, 
  Calculator, 
  Layers, 
  Navigation, 
  PhoneCall,
  Activity,
  Compass
} from 'lucide-react';

// Dynamic import with SSR disabled for Leaflet map
const DangerMap = dynamic(() => import('../components/DangerMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[65vh] min-h-[450px] bg-slate-900 border border-slate-800 rounded-3xl flex flex-col items-center justify-center text-slate-400 gap-3">
      <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-sm font-semibold">Initializing Geohazard Satellite Radar Map...</p>
    </div>
  )
});

export default function DangerPage() {
  const [userCoords, setUserCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [selectedZone, setSelectedZone] = useState<any>(null);
  const [isSOSOpen, setIsSOSOpen] = useState(false);
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState('en');
  const [stationaryRedZone, setStationaryRedZone] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem('terrainguard_lang') || 'en';
      setCurrentLang(savedLang);
    }

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        },
        (err) => {
          console.warn('Geolocation fallback to Coonoor:', err);
          setUserCoords({ lat: 11.4120, lon: 76.6980 });
        },
        { enableHighAccuracy: true }
      );
    } else {
      setUserCoords({ lat: 11.4120, lon: 76.6980 });
    }
  }, []);

  const handleStationaryRedZoneDetected = (zone: any) => {
    setStationaryRedZone(zone);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-red-500 selection:text-white">
      <Head>
        <title>Danger Level Map & Geohazard Radar – TerrainGuard</title>
        <meta name="description" content="Interactive Geohazard Risk Gradient Map with real-time Landslide Probability and Safety Indices." />
      </Head>

      <Navbar 
        onOpenSOS={() => setIsSOSOpen(true)}
        currentLanguage={currentLang}
        onLanguageChange={(lang) => setCurrentLang(lang)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
        
        {/* Voice Alert if stationary in Red Zone */}
        {stationaryRedZone && (
          <VoiceAlert
            dangerLevel="Extreme"
            language={currentLang}
            triggerImmediately={true}
            customMessage={`Stationary GPS detected in Extreme Hazard Zone: ${stationaryRedZone.name}. Landslide Risk is ${stationaryRedZone.risk_percentage}%. Evacuate immediately.`}
          />
        )}

        {/* Header Title & Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-lg">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
              <span className="text-xs font-black uppercase tracking-wider text-red-400">
                Live Geohazard Risk Gradient Layer
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-0.5">
              Interactive Danger Level Radar Map
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 font-medium">
              Click any colored hazard zone or coordinate on the map to inspect slope risk % and safety index.
            </p>
          </div>

          <button
            onClick={() => setIsCalcOpen(true)}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors shadow"
          >
            <Calculator className="w-4 h-4 text-amber-400" />
            <span>Calculate Custom Slope Risk</span>
          </button>
        </div>

        {/* Map Container (High-Contrast & Responsive) */}
        <div className="h-[65vh] min-h-[480px] w-full rounded-3xl overflow-hidden shadow-2xl border border-slate-800 relative">
          <DangerMap
            center={userCoords}
            onZoneSelect={(zone) => setSelectedZone(zone)}
            onStationaryRedZoneDetected={handleStationaryRedZoneDetected}
          />
        </div>

        {/* CRITICAL ACCESSIBILITY REQUIREMENT: Prominent Full-Width Panic SOS Button */}
        <div className="pt-2 pb-6">
          <button
            onClick={() => setIsSOSOpen(true)}
            className="w-full sos-panic-btn py-6 sm:py-7 rounded-3xl text-white font-black text-xl sm:text-2xl lg:text-3xl tracking-wider flex items-center justify-center gap-4 shadow-2xl hover:scale-[1.01] active:scale-98 transition-all border-2 border-white/30 glow-danger"
          >
            <Radio className="w-8 h-8 sm:w-10 sm:h-10 text-white animate-ping" />
            <span>I AM TRAPPED / SEND EMERGENCY SOS NOW</span>
            <Radio className="w-8 h-8 sm:w-10 sm:h-10 text-white animate-ping" />
          </button>
          <div className="flex items-center justify-center gap-4 mt-3 text-xs text-slate-400 font-semibold text-center">
            <span>🚨 Automatic GPS Satellite Relay</span>
            <span>•</span>
            <span>📞 Direct SMS to Manager (+1-800-TERRAIN)</span>
            <span>•</span>
            <span>🧭 Survival Protocols Auto-Popup</span>
          </div>
        </div>

      </main>

      {/* SOS Modal */}
      <SOSModal
        isOpen={isSOSOpen}
        onClose={() => setIsSOSOpen(false)}
        userCoords={userCoords}
        language={currentLang}
      />

      {/* Risk Calculator Modal */}
      <RiskCalculator
        isOpen={isCalcOpen}
        onClose={() => setIsCalcOpen(false)}
      />

      {/* Emergency Helpline Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 px-4 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-extrabold text-white">TERRAINGUARD DANGER LEVEL RADAR</span>
          <span className="text-slate-300">
            Emergency Desk Helpline: <a href="tel:18008377246" className="text-red-400 font-bold underline">+1-800-TERRAIN (837-7246)</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
