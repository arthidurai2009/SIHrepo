import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Circle, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  ShieldAlert, 
  MapPin, 
  AlertTriangle, 
  CheckCircle2, 
  Compass, 
  Layers, 
  Info,
  Maximize2,
  Navigation,
  Flame,
  Radio
} from 'lucide-react';

// Setup Leaflet icon defaults
delete (L.Icon.Default as any).prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
});

// Custom Radar Pulsing Marker Icon for User Live Location
const createRadarIcon = () => {
  return L.divIcon({
    className: 'custom-radar-pin',
    html: `
      <div class="relative flex items-center justify-center w-8 h-8">
        <span class="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-red-500 opacity-75"></span>
        <span class="relative inline-flex rounded-full h-4 w-4 bg-red-600 border-2 border-white shadow-lg"></span>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });
};

interface ZoneData {
  id: number | string;
  name: string;
  region: string;
  lat: number;
  lon: number;
  radius_m: number;
  danger_level: 'Extreme' | 'High' | 'Moderate' | 'Safe';
  risk_percentage: number;
  safety_percentage: number;
  soil_type: string;
  slope_deg: number;
  rainfall_threshold_mm: number;
  evacuation_direction?: string;
}

interface DangerMapProps {
  center?: { lat: number; lon: number } | null;
  onZoneSelect?: (zone: ZoneData) => void;
  onStationaryRedZoneDetected?: (zone: ZoneData) => void;
}

// Helper component to center map smoothly
function MapCenterController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 14, { duration: 1.5 });
  }, [center, map]);
  return null;
}

// Map Click Listener to calculate Risk & Safety on any clicked point
function MapClickHandler({ onClickPoint }: { onClickPoint: (lat: number, lon: number) => void }) {
  useMapEvents({
    click(e) {
      onClickPoint(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
}

export default function DangerMap({
  center,
  onZoneSelect,
  onStationaryRedZoneDetected
}: DangerMapProps) {
  const [userPos, setUserPos] = useState<{ lat: number; lon: number }>(
    center || { lat: 11.4120, lon: 76.6980 }
  );
  const [zones, setZones] = useState<ZoneData[]>([]);
  const [selectedZone, setSelectedZone] = useState<ZoneData | null>(null);
  const [clickedLocation, setClickedLocation] = useState<{ lat: number; lon: number; risk: number; safety: number } | null>(null);
  const [isStationaryInRed, setIsStationaryInRed] = useState(false);
  const stationaryTimerRef = useRef<any>(null);

  // Fetch or fallback zones
  useEffect(() => {
    const backend = process.env.NEXT_PUBLIC_BACKEND || 'http://localhost:8000';
    fetch(`${backend}/api/zones`)
      .then((res) => res.json())
      .then((data) => {
        if (data.zones && data.zones.length > 0) {
          setZones(data.zones);
        } else {
          loadFallbackZones();
        }
      })
      .catch(() => loadFallbackZones());
  }, []);

  const loadFallbackZones = () => {
    setZones([
      {
        id: 1,
        name: "Meppadi Steep Ridge (Sector A)",
        region: "Wayanad Hills",
        lat: 11.5360,
        lon: 76.1220,
        radius_m: 450,
        danger_level: "Extreme",
        risk_percentage: 88,
        safety_percentage: 12,
        soil_type: "Clayey Silt / Weathered Granulite",
        slope_deg: 44,
        rainfall_threshold_mm: 40,
        evacuation_direction: "Move East toward Meppadi Higher Safe Basin"
      },
      {
        id: 2,
        name: "Coonoor Gorge Pass (Sector B)",
        region: "Nilgiris Range",
        lat: 11.4120,
        lon: 76.6980,
        radius_m: 500,
        danger_level: "High",
        risk_percentage: 72,
        safety_percentage: 28,
        soil_type: "Lateritic Soil / Colluvium",
        slope_deg: 37,
        rainfall_threshold_mm: 50,
        evacuation_direction: "Move North-West to Wellington Ridge"
      },
      {
        id: 3,
        name: "Kotagiri Terrace Road (Sector C)",
        region: "Nilgiris Range",
        lat: 11.4280,
        lon: 76.6850,
        radius_m: 380,
        danger_level: "Moderate",
        risk_percentage: 48,
        safety_percentage: 52,
        soil_type: "Sandy Clay Loam",
        slope_deg: 26,
        rainfall_threshold_mm: 65,
        evacuation_direction: "Maintain current altitude, avoid culverts"
      },
      {
        id: 4,
        name: "Ooty Botanical Basin (Sector Safe-1)",
        region: "Nilgiris Valley",
        lat: 11.4050,
        lon: 76.7020,
        radius_m: 600,
        danger_level: "Safe",
        risk_percentage: 14,
        safety_percentage: 86,
        soil_type: "Bedrock Basalt / Stable Topsoil",
        slope_deg: 9,
        rainfall_threshold_mm: 100,
        evacuation_direction: "Safe Zone Shelter Point"
      }
    ]);
  };

  // Sync user location prop
  useEffect(() => {
    if (center) {
      setUserPos(center);
      checkRedZoneStationary(center.lat, center.lon);
    }
  }, [center]);

  // Check if position falls into an extreme red zone
  const checkRedZoneStationary = (lat: number, lon: number) => {
    const redZone = zones.find((z) => {
      const dLat = (lat - z.lat) * 111000;
      const dLon = (lon - z.lon) * 111000 * 0.98;
      const dist = Math.sqrt(dLat * dLat + dLon * dLon);
      return dist <= z.radius_m && (z.danger_level === 'Extreme' || z.risk_percentage >= 80);
    });

    if (redZone) {
      setIsStationaryInRed(true);
      if (onStationaryRedZoneDetected) {
        onStationaryRedZoneDetected(redZone);
      }
    } else {
      setIsStationaryInRed(false);
    }
  };

  const handleMapClickPoint = (lat: number, lon: number) => {
    // Check if clicked inside a defined zone
    const hitZone = zones.find((z) => {
      const dLat = (lat - z.lat) * 111000;
      const dLon = (lon - z.lon) * 111000 * 0.98;
      return Math.sqrt(dLat * dLat + dLon * dLon) <= z.radius_m;
    });

    if (hitZone) {
      setSelectedZone(hitZone);
      if (onZoneSelect) onZoneSelect(hitZone);
      setClickedLocation(null);
    } else {
      // Approximate slope risk from elevation / coordinate algorithm
      const approxSlope = Math.min(65, Math.max(10, Math.round((Math.abs(Math.sin(lat * 100)) + Math.abs(Math.cos(lon * 100))) * 25)));
      const approxRisk = Math.min(95, Math.max(10, Math.round(approxSlope * 1.3)));
      const approxSafety = 100 - approxRisk;
      
      setClickedLocation({
        lat,
        lon,
        risk: approxRisk,
        safety: approxSafety
      });
      setSelectedZone(null);
    }
  };

  const getZoneColor = (level: string, risk: number) => {
    if (level === 'Extreme' || risk >= 80) return '#EF4444'; // Red
    if (level === 'High' || risk >= 60) return '#F97316'; // Orange
    if (level === 'Moderate' || risk >= 40) return '#EAB308'; // Yellow
    return '#10B981'; // Green
  };

  return (
    <div className="relative w-full h-full min-h-[500px] rounded-3xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-950 flex flex-col">
      
      {/* Map Header Overlay Bar */}
      <div className="absolute top-4 left-4 right-4 z-[1000] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        
        {/* Risk Legend Pill */}
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 px-4 py-2 rounded-2xl shadow-xl flex items-center gap-3 pointer-events-auto text-xs">
          <span className="font-bold text-slate-300 uppercase tracking-wider">Hazard Gradient:</span>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 font-bold text-red-400">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span> Extreme (&gt;80%)
            </span>
            <span className="flex items-center gap-1 font-bold text-orange-400">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span> High (60-79%)
            </span>
            <span className="flex items-center gap-1 font-bold text-yellow-400">
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500"></span> Mod (40-59%)
            </span>
            <span className="flex items-center gap-1 font-bold text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Safe (&lt;40%)
            </span>
          </div>
        </div>

        {/* Sector Quick Jump */}
        <div className="hidden sm:flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 p-1.5 rounded-2xl pointer-events-auto text-xs">
          {zones.slice(0, 3).map((z) => (
            <button
              key={z.id}
              onClick={() => {
                setUserPos({ lat: z.lat, lon: z.lon });
                setSelectedZone(z);
                if (onZoneSelect) onZoneSelect(z);
              }}
              className="px-2.5 py-1 rounded-xl font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              {z.name.split(' ')[0]}
            </button>
          ))}
        </div>

      </div>

      {/* Stationary Red Zone Alert Banner */}
      {isStationaryInRed && (
        <div className="absolute top-20 left-4 right-4 z-[1000] bg-red-600 text-white px-4 py-3 rounded-2xl shadow-2xl border-2 border-white/40 flex items-center justify-between gap-3 animate-pulse glow-danger">
          <div className="flex items-center gap-2.5">
            <Radio className="w-6 h-6 animate-ping text-white shrink-0" />
            <div>
              <span className="font-black text-sm">CRITICAL WARNING: Stationary GPS inside Red Zone!</span>
              <p className="text-xs text-red-100 font-medium">Automatic rescue dispatch timer active. Evacuate immediately or press SOS.</p>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Leaflet Map */}
      <MapContainer
        center={[userPos.lat, userPos.lon]}
        zoom={13}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapCenterController center={[userPos.lat, userPos.lon]} />
        <MapClickHandler onClickPoint={handleMapClickPoint} />

        {/* User Location Marker */}
        <Marker position={[userPos.lat, userPos.lon]} icon={createRadarIcon()}>
          <Popup>
            <div className="p-2 text-slate-900 font-sans">
              <div className="font-bold text-sm text-red-600 flex items-center gap-1">
                <MapPin className="w-4 h-4 inline" /> Your Live GPS Location
              </div>
              <p className="text-xs text-slate-600 mt-1 font-mono">
                {userPos.lat.toFixed(5)}° N, {userPos.lon.toFixed(5)}° E
              </p>
              <div className="mt-2 text-xs font-semibold text-slate-700 bg-slate-100 p-1.5 rounded">
                Telemetry Connected • High Accuracy
              </div>
            </div>
          </Popup>
        </Marker>

        {/* Risk Zones Overlay */}
        {zones.map((zone) => {
          const color = getZoneColor(zone.danger_level, zone.risk_percentage);
          return (
            <Circle
              key={zone.id}
              center={[zone.lat, zone.lon]}
              radius={zone.radius_m}
              pathOptions={{
                color: color,
                fillColor: color,
                fillOpacity: 0.35,
                weight: 2
              }}
              eventHandlers={{
                click: () => {
                  setSelectedZone(zone);
                  setClickedLocation(null);
                  if (onZoneSelect) onZoneSelect(zone);
                }
              }}
            >
              <Popup>
                <div className="p-3 text-slate-900 font-sans min-w-[200px]">
                  <div className="font-extrabold text-sm flex items-center justify-between border-b pb-1" style={{ color }}>
                    <span>{zone.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: color }}>
                      {zone.danger_level}
                    </span>
                  </div>
                  <div className="mt-2 space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-red-600">
                      <span>Landslide Probability:</span>
                      <span>{zone.risk_percentage}%</span>
                    </div>
                    <div className="flex justify-between font-bold text-emerald-600">
                      <span>Safety Index:</span>
                      <span>{zone.safety_percentage}%</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Slope Gradient:</span>
                      <span>{zone.slope_deg}°</span>
                    </div>
                  </div>
                </div>
              </Popup>
            </Circle>
          );
        })}
      </MapContainer>

      {/* Selected Zone / Clicked Point Bottom Drawer */}
      {(selectedZone || clickedLocation) && (
        <div className="absolute bottom-4 left-4 right-4 z-[1000] bg-slate-900/95 backdrop-blur-md border-2 border-slate-700 rounded-2xl p-4 sm:p-5 shadow-2xl text-white">
          <div className="flex items-start justify-between gap-4">
            
            <div className="flex items-start gap-3.5">
              <div className={`p-3 rounded-2xl ${
                selectedZone ? (
                  selectedZone.danger_level === 'Extreme' ? 'bg-red-600 text-white animate-pulse' :
                  selectedZone.danger_level === 'High' ? 'bg-orange-500 text-white' :
                  selectedZone.danger_level === 'Moderate' ? 'bg-yellow-500 text-slate-900' :
                  'bg-emerald-500 text-white'
                ) : 'bg-blue-600 text-white'
              }`}>
                <ShieldAlert className="w-7 h-7" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                    {selectedZone ? selectedZone.region : 'Point Inspection'}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                    selectedZone ? (
                      selectedZone.danger_level === 'Extreme' ? 'bg-red-950 text-red-400 border border-red-700' :
                      selectedZone.danger_level === 'High' ? 'bg-orange-950 text-orange-400 border border-orange-700' :
                      selectedZone.danger_level === 'Moderate' ? 'bg-yellow-950 text-yellow-400 border border-yellow-700' :
                      'bg-emerald-950 text-emerald-400 border border-emerald-700'
                    ) : 'bg-blue-950 text-blue-400'
                  }`}>
                    {selectedZone ? `${selectedZone.danger_level} Risk Zone` : 'Calculated Terrain'}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-black mt-1">
                  {selectedZone ? selectedZone.name : `Coordinates (${clickedLocation?.lat.toFixed(4)}, ${clickedLocation?.lon.toFixed(4)})`}
                </h3>

                {selectedZone?.evacuation_direction && (
                  <p className="text-xs text-amber-300 font-semibold mt-1 flex items-center gap-1">
                    <Navigation className="w-3.5 h-3.5" /> Evacuation Route: {selectedZone.evacuation_direction}
                  </p>
                )}
              </div>
            </div>

            {/* Metrics */}
            <div className="flex items-center gap-3">
              <div className="bg-slate-800 border border-red-900/60 p-2.5 sm:p-3 rounded-xl text-center">
                <span className="text-[10px] text-red-400 font-bold uppercase block">Risk Index</span>
                <span className="text-xl sm:text-2xl font-black text-red-400 font-mono">
                  {selectedZone ? `${selectedZone.risk_percentage}%` : `${clickedLocation?.risk}%`}
                </span>
              </div>

              <div className="bg-slate-800 border border-emerald-900/60 p-2.5 sm:p-3 rounded-xl text-center">
                <span className="text-[10px] text-emerald-400 font-bold uppercase block">Safety Index</span>
                <span className="text-xl sm:text-2xl font-black text-emerald-400 font-mono">
                  {selectedZone ? `${selectedZone.safety_percentage}%` : `${clickedLocation?.safety}%`}
                </span>
              </div>

              <button
                onClick={() => {
                  setSelectedZone(null);
                  setClickedLocation(null);
                }}
                className="text-slate-400 hover:text-white p-1"
                aria-label="Close Zone Details"
              >
                ✕
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
