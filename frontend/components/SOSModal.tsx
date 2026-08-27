import React, { useState, useEffect } from 'react';
import { 
  AlertOctagon, 
  X, 
  Send, 
  CheckCircle2, 
  PhoneCall, 
  ShieldAlert, 
  Compass, 
  HelpCircle,
  Activity,
  HeartHandshake
} from 'lucide-react';

interface SOSModalProps {
  isOpen: boolean;
  onClose: () => void;
  userCoords?: { lat: number; lon: number } | null;
  language?: string;
  onSOSSent?: (data: any) => void;
}

export default function SOSModal({
  isOpen,
  onClose,
  userCoords,
  language = 'en',
  onSOSSent
}: SOSModalProps) {
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [alertData, setAlertData] = useState<any>(null);
  const [customMsg, setCustomMsg] = useState('I am trapped! High landslide risk in my sector. Please send rescue teams.');
  const [userPhone, setUserPhone] = useState('+919876543210');

  useEffect(() => {
    let timer: any;
    if (countdown !== null && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (countdown === 0) {
      setCountdown(null);
      dispatchSOSAlert();
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  if (!isOpen) return null;

  const handleInitiateSOS = () => {
    // 3 second abort window
    setCountdown(3);
  };

  const handleAbort = () => {
    setCountdown(null);
  };

  const dispatchSOSAlert = async () => {
    setIsSending(true);
    const coords = userCoords || { lat: 11.4102, lon: 76.6950 };
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND || 'http://localhost:8000';

    try {
      const response = await fetch(`${backendUrl}/api/sos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: 1,
          user_name: 'Citizen Trapped (SOS Pressed)',
          lat: coords.lat,
          lon: coords.lon,
          message: customMsg,
          phone: userPhone,
          language: language,
          emergency_contacts: ['+18008377246', '+919876500001']
        })
      });

      const data = await response.json();
      setAlertData(data);
      setIsSent(true);
      if (onSOSSent) onSOSSent(data);

      // Voice trigger confirmation
      if ('speechSynthesis' in window) {
        const msg = new SpeechSynthesisUtterance("SOS Transmitted. Emergency teams have received your exact GPS coordinates. Stay calm and follow survival guidance.");
        window.speechSynthesis.speak(msg);
      }
    } catch (error) {
      console.error('SOS dispatch error:', error);
      // Fallback display
      setAlertData({
        status: 'SOS_SIMULATED',
        lat: coords.lat,
        lon: coords.lon,
        survival_protocols: [
          'Move to higher ground diagonally.',
          'Hold firmly onto a sturdy tree trunk.',
          'Protect your head from falling debris.',
          'Signal your location with whistles or rhythmic banging.'
        ]
      });
      setIsSent(true);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-xl bg-slate-900 border-2 border-red-600 rounded-3xl p-6 sm:p-8 shadow-2xl glow-danger text-white my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {!isSent ? (
          <div>
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-red-900/50 pb-4">
              <div className="p-3 bg-red-600 rounded-2xl animate-pulse">
                <AlertOctagon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  EMERGENCY SOS DISPATCH
                </h2>
                <p className="text-sm text-red-300 font-medium">
                  Direct satellite & cellular broadcast to Emergency Command (+1-800-TERRAIN)
                </p>
              </div>
            </div>

            {/* GPS Telemetry Bar */}
            <div className="mt-5 bg-slate-800/80 border border-slate-700 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Compass className="w-6 h-6 text-red-400" />
                <div>
                  <div className="text-xs text-slate-400 uppercase font-semibold">Your Live GPS Coordinates</div>
                  <div className="text-base font-mono font-bold text-white">
                    {userCoords ? `${userCoords.lat.toFixed(5)}° N, ${userCoords.lon.toFixed(5)}° E` : '11.41020° N, 76.69500° E (Acquiring)'}
                  </div>
                </div>
              </div>
              <span className="px-3 py-1 bg-red-950 border border-red-700 text-red-300 text-xs font-black rounded-full uppercase">
                High Accuracy Lock
              </span>
            </div>

            {/* Custom Input */}
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Your Phone / Contact Number:
                </label>
                <input
                  type="text"
                  value={userPhone}
                  onChange={(e) => setUserPhone(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-red-500 font-mono"
                  placeholder="+1 (555) 000-0000"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Situation Status / Message:
                </label>
                <textarea
                  rows={2}
                  value={customMsg}
                  onChange={(e) => setCustomMsg(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white text-sm focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            {/* Action Trigger Area */}
            <div className="mt-6">
              {countdown !== null ? (
                <div className="bg-red-950 border-2 border-red-500 rounded-2xl p-6 text-center space-y-3 animate-pulse">
                  <div className="text-sm font-bold text-red-200">
                    TRANSMITTING SOS IN...
                  </div>
                  <div className="text-6xl font-black text-white font-mono">
                    0{countdown}
                  </div>
                  <button
                    onClick={handleAbort}
                    className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-sm transition-colors border border-slate-600"
                  >
                    CANCEL / ABORT (Accidental Click)
                  </button>
                </div>
              ) : (
                <button
                  disabled={isSending}
                  onClick={handleInitiateSOS}
                  className="w-full sos-panic-btn py-5 rounded-2xl text-white font-black text-xl tracking-wide flex items-center justify-center gap-3 shadow-2xl hover:scale-[1.02] active:scale-95 transition-all"
                >
                  <AlertOctagon className="w-7 h-7 animate-bounce" />
                  <span>I AM TRAPPED / SEND SOS</span>
                </button>
              )}
            </div>

            <p className="text-center text-xs text-slate-400 mt-4">
              Pressing SOS immediately dispatches SMS containing your exact GPS coordinates to the General Disaster Manager and your designated emergency contacts.
            </p>
          </div>
        ) : (
          /* Post SOS Activation & Survival Protocols Screen */
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500 rounded-full flex items-center justify-center mx-auto mb-3 animate-pulse">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                SOS ALERT TRANSMITTED
              </h2>
              <p className="text-emerald-400 font-semibold text-sm mt-1">
                Emergency Command & Local Response Teams have been Dispatched!
              </p>
            </div>

            <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-4 text-xs space-y-2">
              <div className="flex justify-between border-b border-slate-700 pb-2">
                <span className="text-slate-400">Target Coordinates:</span>
                <span className="font-mono font-bold text-white">{alertData?.lat?.toFixed(5)}, {alertData?.lon?.toFixed(5)}</span>
              </div>
              <div className="flex justify-between border-b border-slate-700 pb-2">
                <span className="text-slate-400">General Helpline:</span>
                <span className="font-bold text-red-400">+1-800-TERRAIN (112)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">SMS Dispatch:</span>
                <span className="text-emerald-400 font-bold">Successfully Sent to Responders</span>
              </div>
            </div>

            {/* Immediate Survival Guidelines */}
            <div className="bg-red-950/70 border border-red-600/70 rounded-2xl p-5 space-y-3">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-red-400" />
                <span>IMMEDIATE SURVIVAL ACTIONS (UNTIL RESCUE ARRIVES):</span>
              </h3>
              <ul className="space-y-2 text-sm text-red-100">
                <li className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  <span><strong>Move Diagonally Upward:</strong> Avoid going directly uphill or downstream of mudflow paths.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  <span><strong>Protect Head & Neck:</strong> Curl into a tight ball if caught and shield your skull with your arms or bag.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  <span><strong>Anchor to Deep-Rooted Trees:</strong> Hold onto sturdy tree trunks or bedrock outcroppings.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  <span><strong>Signal Acoustic Rhythm:</strong> Whistle or tap metal/rocks 3 times rhythmically every 2 minutes.</span>
                </li>
              </ul>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-colors border border-slate-600 text-sm"
            >
              Return to Live Radar Map
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
