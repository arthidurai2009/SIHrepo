import React, { useEffect, useState, useRef } from 'react';
import { Volume2, VolumeX, AlertOctagon, RotateCcw } from 'lucide-react';

interface VoiceAlertProps {
  dangerLevel: 'Safe' | 'Moderate' | 'High' | 'Extreme';
  language?: string;
  triggerImmediately?: boolean;
  customMessage?: string;
}

export const EMERGENCY_TRANSLATIONS: Record<string, { title: string; speech: string; langCode: string }> = {
  ta: {
    title: "தீவிர நிலச்சரிவு எச்சரிக்கை!",
    speech: "எச்சரிக்கை! தீவிர நிலச்சரிவு மற்றும் கனமழை அபாயம் கண்டறியப்பட்டுள்ளது. உடனடியாக பாதுகாப்பான உயரமான பகுதிக்கு செல்லவும். நீர் வழிகளை தவிர்க்கவும்.",
    langCode: "ta-IN"
  },
  hi: {
    title: "अत्यधिक भूस्खलन चेतावनी!",
    speech: "सावधान! अत्यधिक वर्षा और भूस्खलन का गंभीर खतरा है। तुरंत सुरक्षित और ऊंचे स्थानों की ओर प्रस्थान करें। नालों और ढलानों से दूर रहें।",
    langCode: "hi-IN"
  },
  ml: {
    title: "തീവ്ര മണ്ണിടിച്ചിൽ മുന്നറിയിപ്പ്!",
    speech: "മുന്നറിയിപ്പ്! കനത്ത മഴയും മണ്ണിടിച്ചിൽ സാധ്യതയും നിലനിൽക്കുന്നു. ഉടൻ സുരക്ഷിതമായ ഉയർന്ന പ്രദേശങ്ങളിലേക്ക് മാറുക. ജാഗ്രത പാലിക്കുക.",
    langCode: "ml-IN"
  },
  es: {
    title: "¡Alerta Extrema de Deslizamiento!",
    speech: "¡Atención! Peligro inminente de deslizamiento de tierra por lluvias torrenciales. Evacúe inmediatamente hacia terreno alto y seguro.",
    langCode: "es-ES"
  },
  en: {
    title: "Critical Landslide Emergency Alert!",
    speech: "Emergency Warning: Heavy rainfall and severe landslide danger detected in your sector. Evacuate immediately to higher ground and stay away from drainage slopes.",
    langCode: "en-US"
  }
};

export default function VoiceAlert({
  dangerLevel,
  language = 'en',
  triggerImmediately = false,
  customMessage
}: VoiceAlertProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hasPlayedInitial, setHasPlayedInitial] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  const langKey = EMERGENCY_TRANSLATIONS[language] ? language : 'en';
  const alertInfo = EMERGENCY_TRANSLATIONS[langKey];

  // Play audio alert tone (beeping siren)
  const playAlertSirenTone = () => {
    if (isMuted || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.3);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.6);

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.7);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.7);
    } catch (e) {
      console.warn('Web Audio siren error:', e);
    }
  };

  const speakVoiceMessage = () => {
    if (isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    playAlertSirenTone();

    setTimeout(() => {
      const textToSpeak = customMessage || alertInfo.speech;
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = alertInfo.langCode;
      utterance.rate = 0.95; // Clear urgent pace
      utterance.pitch = 1.05;

      // Find best available voice for language
      const voices = window.speechSynthesis.getVoices();
      const matchedVoice = voices.find(v => v.lang.startsWith(alertInfo.langCode.split('-')[0]));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);

      window.speechSynthesis.speak(utterance);
    }, 400);
  };

  useEffect(() => {
    if ((dangerLevel === 'Extreme' || dangerLevel === 'High' || triggerImmediately) && !hasPlayedInitial) {
      speakVoiceMessage();
      setHasPlayedInitial(true);
    }
  }, [dangerLevel, language, triggerImmediately]);

  if (dangerLevel !== 'Extreme' && dangerLevel !== 'High' && !triggerImmediately) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-red-950 via-red-900 to-rose-950 border-2 border-red-500 rounded-2xl p-4 sm:p-5 shadow-2xl glow-danger mb-6 animate-pulse-fast">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        
        {/* Warning Information */}
        <div className="flex items-start gap-3">
          <div className="p-3 bg-red-600 rounded-xl text-white shadow-lg animate-bounce">
            <AlertOctagon className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black tracking-widest uppercase px-2 py-0.5 rounded bg-red-600 text-white">
                CRITICAL VOICE BROADCAST
              </span>
              <span className="text-xs text-red-200 font-semibold uppercase">
                {language.toUpperCase()} TELEMETRY
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-black text-white mt-1">
              {alertInfo.title}
            </h3>
            <p className="text-sm text-red-100 mt-1 font-medium leading-snug">
              {customMessage || alertInfo.speech}
            </p>
          </div>
        </div>

        {/* Audio Controls */}
        <div className="flex items-center gap-2 self-end sm:self-center bg-slate-900/80 p-2 rounded-xl border border-red-800/60">
          {isPlaying && (
            <div className="flex items-center gap-1 px-2">
              <span className="w-1 h-4 bg-red-500 rounded-full animate-ping"></span>
              <span className="w-1 h-6 bg-red-400 rounded-full animate-pulse"></span>
              <span className="w-1 h-3 bg-red-500 rounded-full animate-ping"></span>
            </div>
          )}

          <button
            onClick={speakVoiceMessage}
            className="px-3 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors shadow"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Replay Voice Alert</span>
          </button>

          <button
            onClick={() => {
              if (isPlaying) window.speechSynthesis.cancel();
              setIsMuted(!isMuted);
            }}
            aria-label={isMuted ? "Unmute Voice Alert" : "Mute Voice Alert"}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>

      </div>
    </div>
  );
}
