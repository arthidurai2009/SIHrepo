import React, { useState } from 'react';
import { Calculator, X, Sparkles, Activity, ShieldCheck, AlertTriangle } from 'lucide-react';

interface RiskCalculatorProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function RiskCalculator({ isOpen, onClose }: RiskCalculatorProps) {
  const [slopeAngle, setSlopeAngle] = useState(38);
  const [rainfallMm, setRainfallMm] = useState(45);
  const [soilSaturation, setSoilSaturation] = useState(75);
  const [soilType, setSoilType] = useState('Lateritic Colluvium');
  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState<any>(null);

  if (!isOpen) return null;

  const handleCompute = async () => {
    setIsCalculating(true);
    const backend = process.env.NEXT_PUBLIC_BACKEND || 'http://localhost:8000';
    try {
      const res = await fetch(`${backend}/api/zones/calculate-risk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slope_deg: Number(slopeAngle),
          rainfall_mm_h: Number(rainfallMm),
          soil_saturation: Number(soilSaturation),
          soil_type: soilType
        })
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      // Local fallback physics calculation
      const beta = (slopeAngle * Math.PI) / 180;
      const m = Math.min(1.0, (soilSaturation + rainfallMm * 0.6) / 100);
      const fs = Math.max(0.3, (12 + (18 - m * 9.81) * 2 * Math.cos(beta) ** 2 * Math.tan(0.55)) / (18 * 2 * Math.sin(beta) * Math.cos(beta)));
      const risk = fs < 1.0 ? 92 : fs < 1.3 ? 72 : fs < 1.7 ? 45 : 18;
      setResult({
        factor_of_safety: Math.round(fs * 100) / 100,
        risk_percentage: risk,
        safety_percentage: 100 - risk,
        danger_level: risk >= 80 ? 'Extreme' : risk >= 60 ? 'High' : risk >= 40 ? 'Moderate' : 'Safe',
        soil_saturation_pct: Math.min(100, soilSaturation + rainfallMm * 0.6)
      });
    } finally {
      setIsCalculating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 shadow-2xl text-white my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="p-3 bg-amber-500/20 text-amber-400 rounded-2xl border border-amber-500/40">
            <Calculator className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black">
              Geohazard Slope Stability Calculator
            </h2>
            <p className="text-xs text-slate-400">
              Infinite Slope Factor of Safety (FS) & Landslide Probability Algorithm
            </p>
          </div>
        </div>

        {/* Input Parameters */}
        <div className="mt-5 space-y-4 text-sm">
          <div>
            <div className="flex justify-between text-xs font-semibold uppercase text-slate-300 mb-1">
              <span>Slope Gradient Angle (β):</span>
              <span className="text-amber-400 font-mono font-bold">{slopeAngle}° Degrees</span>
            </div>
            <input
              type="range"
              min="5"
              max="70"
              value={slopeAngle}
              onChange={(e) => setSlopeAngle(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-0.5">
              <span>Gentle (10°)</span>
              <span>Moderate (30°)</span>
              <span>Steep Cliff (60°+)</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold uppercase text-slate-300 mb-1">
              <span>Rainfall Intensity (mm/h):</span>
              <span className="text-blue-400 font-mono font-bold">{rainfallMm} mm/h</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={rainfallMm}
              onChange={(e) => setRainfallMm(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-0.5">
              <span>Light (&lt;10)</span>
              <span>Heavy (30-50)</span>
              <span>Torrential (&gt;50)</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold uppercase text-slate-300 mb-1">
              <span>Initial Soil Saturation (%):</span>
              <span className="text-emerald-400 font-mono font-bold">{soilSaturation}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={soilSaturation}
              onChange={(e) => setSoilSaturation(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
              Lithology / Soil Composition:
            </label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-sm focus:outline-none focus:border-amber-500"
            >
              <option value="Lateritic Colluvium">Lateritic Colluvium (High Risk on Rain)</option>
              <option value="Weathered Granulite / Clay Silt">Weathered Granulite / Clay Silt</option>
              <option value="Sandy Clay Loam">Sandy Clay Loam (Moderate Shear)</option>
              <option value="Solid Bedrock Basalt">Solid Bedrock Basalt (High Cohesion)</option>
            </select>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleCompute}
          disabled={isCalculating}
          className="mt-6 w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-extrabold rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-98"
        >
          <Activity className={`w-5 h-5 ${isCalculating ? 'animate-spin' : ''}`} />
          <span>{isCalculating ? 'Computing Geotechnical Matrix...' : 'Compute Landslide Probability'}</span>
        </button>

        {/* Results Card */}
        {result && (
          <div className="mt-5 bg-slate-800/90 border border-slate-700 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-700 pb-2">
              <span className="text-xs text-slate-400 font-semibold uppercase">Risk Classification:</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase ${
                result.danger_level === 'Extreme' ? 'bg-red-950 text-red-400 border border-red-700' :
                result.danger_level === 'High' ? 'bg-orange-950 text-orange-400 border border-orange-700' :
                result.danger_level === 'Moderate' ? 'bg-yellow-950 text-yellow-400 border border-yellow-700' :
                'bg-emerald-950 text-emerald-400 border border-emerald-700'
              }`}>
                {result.danger_level} Hazard
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-slate-900/80 p-3 rounded-xl border border-red-900/50">
                <div className="text-[11px] text-red-400 font-bold uppercase">Landslide Probability</div>
                <div className="text-2xl sm:text-3xl font-black text-red-400 font-mono mt-0.5">
                  {result.risk_percentage}%
                </div>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-xl border border-emerald-900/50">
                <div className="text-[11px] text-emerald-400 font-bold uppercase">Safety Index</div>
                <div className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono mt-0.5">
                  {result.safety_percentage}%
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-400 flex justify-between px-1">
              <span>Factor of Safety (FS): <strong className="text-white font-mono">{result.factor_of_safety}</strong></span>
              <span>Effective Saturation: <strong className="text-white font-mono">{result.soil_saturation_pct}%</strong></span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
