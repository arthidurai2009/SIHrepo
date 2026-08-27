import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import SOSModal from '../components/SOSModal';
import { 
  ShieldCheck, 
  HeartHandshake, 
  Trees, 
  Droplets, 
  AlertOctagon, 
  Volume2, 
  Download, 
  Printer, 
  CheckCircle2, 
  Sparkles,
  PhoneCall,
  VolumeX,
  Compass
} from 'lucide-react';

export const SURVIVAL_PROTOCOLS = [
  {
    title: "1. Immediate Diagonal Evacuation",
    desc: "Move away from the path of the slide as quickly as possible. Run diagonally uphill, NEVER directly down or directly straight up into the slide origin.",
    priority: "CRITICAL",
    icon: "🏃‍♂️"
  },
  {
    title: "2. Head and Neck Protection",
    desc: "If caught and escape is impossible, curl into a tight ball and cover your head and neck with your arms, jacket, or backpack to shield against crushing rock impacts.",
    priority: "CRITICAL",
    icon: "🛡️"
  },
  {
    title: "3. Anchor to Deep-Rooted Trunks",
    desc: "If swept into debris, grab onto a sturdy, mature tree trunk or solid bedrock outcropping to prevent being dragged into downstream torrents.",
    priority: "HIGH",
    icon: "🌲"
  },
  {
    title: "4. Create Air Pocket if Trapped",
    desc: "If buried under mud or debris, keep one hand in front of your face to preserve an air breathing pocket. Do not shout continuously to conserve oxygen; whistle or tap 3 times rhythmically.",
    priority: "CRITICAL",
    icon: "🫁"
  },
  {
    title: "5. Beware of Secondary Slides & Flash Floods",
    desc: "After the initial flow stops, do not re-enter the hazard zone immediately. Flash floods and secondary slope failures frequently follow within 2 to 6 hours.",
    priority: "HIGH",
    icon: "⚠️"
  }
];

export const PREVENTION_PROTOCOLS = [
  {
    title: "1. Bio-Engineering with Deep-Rooted Species",
    desc: "Plant deep-rooted vegetation (such as Vetiver grass, Bamboo, and native mountain trees) to mechanically anchor the upper topsoil layers to bedrock.",
    type: "Soil Bio-Fixation",
    icon: "🌱"
  },
  {
    title: "2. Surface Runoff & Contour Drainage Channels",
    desc: "Construct reinforced contour drainage ditches to divert stormwater away from unstable slope crests. Prevent concentrated water ponding.",
    type: "Hydraulic Management",
    icon: "💧"
  },
  {
    title: "3. Avoid Steep Slope Excavation & Surcharge",
    desc: "Never cut the toe of a steep slope (exceeding 25°) for road expansion or heavy masonry construction without engineered retaining walls and weep holes.",
    type: "Slope Engineering",
    icon: "🏗️"
  },
  {
    title: "4. Monitor Early Geological Warning Signs",
    desc: "Inspect ground tension cracks, tilting trees/telephone poles, sudden new water springs, or doors/windows sticking in hillside structures.",
    type: "Geological Surveillance",
    icon: "🔍"
  },
  {
    title: "5. Install Flexible Debris Flow Barriers",
    desc: "Erect ring-net debris barriers across natural mountain gullies to arrest boulders and viscous mudflows before they reach inhabited valleys.",
    type: "Structural Barrier",
    icon: "🛡️"
  }
];

export default function KnowledgeBase() {
  const [activeTab, setActiveTab] = useState<'survival' | 'prevention'>('survival');
  const [isSOSOpen, setIsSOSOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState('en');
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem('terrainguard_lang') || 'en';
      setCurrentLang(savedLang);
    }
  }, []);

  const handleReadAloud = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (isSpeaking) {
      setIsSpeaking(false);
      return;
    }

    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.95;
    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-red-500 selection:text-white">
      <Head>
        <title>Landslide Survival & Prevention Knowledge Base – TerrainGuard</title>
        <meta name="description" content="Actionable pre-disaster bio-engineering and split-second emergency survival protocols for landslides." />
      </Head>

      <Navbar 
        onOpenSOS={() => setIsSOSOpen(true)}
        currentLanguage={currentLang}
        onLanguageChange={(lang) => setCurrentLang(lang)}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Header Title */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-700 text-xs font-black uppercase tracking-wider">
              Offline-Cached Safety Field Manual
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
              Disaster Prevention & Survival Knowledge Base
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 font-medium">
              Available 100% offline in remote mountain areas via Service Worker storage.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => typeof window !== 'undefined' && window.print()}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow"
            >
              <Printer className="w-4 h-4" />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-900 border border-slate-800 p-1.5 rounded-2xl">
          <button
            onClick={() => setActiveTab('survival')}
            className={`flex-1 py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all ${
              activeTab === 'survival'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <HeartHandshake className="w-5 h-5" />
            <span>CRISIS SURVIVAL ("IF CAUGHT")</span>
          </button>

          <button
            onClick={() => setActiveTab('prevention')}
            className={`flex-1 py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all ${
              activeTab === 'prevention'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-5 h-5" />
            <span>PRE-DISASTER MITIGATION & PREVENTION</span>
          </button>
        </div>

        {/* Survival Tab Content */}
        {activeTab === 'survival' && (
          <div className="space-y-4">
            <div className="bg-red-950/70 border border-red-800/80 rounded-2xl p-4 flex items-center justify-between gap-3 text-red-200 text-xs">
              <div className="flex items-center gap-2 font-bold">
                <AlertOctagon className="w-5 h-5 text-red-400 shrink-0" />
                <span>Split-second survival actions when a slope failure or debris flow is detected.</span>
              </div>
              <button
                onClick={() => handleReadAloud(SURVIVAL_PROTOCOLS.map(p => `${p.title}. ${p.desc}`).join('. '))}
                className="px-3 py-1.5 bg-red-700 hover:bg-red-600 text-white rounded-lg font-bold flex items-center gap-1 shrink-0"
              >
                <Volume2 className="w-4 h-4" />
                <span>{isSpeaking ? 'Stop Audio' : 'Audio Narration'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {SURVIVAL_PROTOCOLS.map((p, idx) => (
                <div key={idx} className="bg-slate-900 border border-slate-800 hover:border-red-600/50 rounded-2xl p-5 shadow-lg transition-all">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">{p.icon}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base sm:text-lg font-black text-white">{p.title}</h3>
                          <span className="px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-700 text-[10px] font-black uppercase">
                            {p.priority}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1 leading-relaxed">
                          {p.desc}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleReadAloud(`${p.title}. ${p.desc}`)}
                      className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors shrink-0"
                      title="Listen"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Prevention Tab Content */}
        {activeTab === 'prevention' && (
          <div className="space-y-4">
            <div className="bg-emerald-950/70 border border-emerald-800/80 rounded-2xl p-4 flex items-center justify-between gap-3 text-emerald-200 text-xs">
              <div className="flex items-center gap-2 font-bold">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>Long-term geotechnical and bio-engineering measures to reinforce slope stability.</span>
              </div>
              <button
                onClick={() => handleReadAloud(PREVENTION_PROTOCOLS.map(p => `${p.title}. ${p.desc}`).join('. '))}
                className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg font-bold flex items-center gap-1 shrink-0"
              >
                <Volume2 className="w-4 h-4" />
                <span>{isSpeaking ? 'Stop Audio' : 'Audio Narration'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {PREVENTION_PROTOCOLS.map((p, idx) => (
                <div key={idx} className="bg-slate-900 border border-slate-800 hover:border-emerald-600/50 rounded-2xl p-5 shadow-lg transition-all">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">{p.icon}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base sm:text-lg font-black text-white">{p.title}</h3>
                          <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-700 text-[10px] font-black uppercase">
                            {p.type}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1 leading-relaxed">
                          {p.desc}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleReadAloud(`${p.title}. ${p.desc}`)}
                      className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors shrink-0"
                      title="Listen"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      <SOSModal
        isOpen={isSOSOpen}
        onClose={() => setIsSOSOpen(false)}
        language={currentLang}
      />

      <footer className="bg-slate-900 border-t border-slate-800 py-6 px-4 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-extrabold text-white">TERRAINGUARD KNOWLEDGE BASE</span>
          <span className="text-slate-300">
            Emergency Desk Helpline: <a href="tel:18008377246" className="text-red-400 font-bold underline">+1-800-TERRAIN (837-7246)</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
