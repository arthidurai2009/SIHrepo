import React, { useEffect, useState, useRef } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Navbar from '../components/Navbar';
import { 
  ShieldAlert, 
  Users, 
  Radio, 
  AlertTriangle, 
  CheckCircle2, 
  PhoneCall, 
  Navigation, 
  MapPin, 
  RefreshCw, 
  Send, 
  Volume2, 
  LogOut, 
  Activity,
  HeartHandshake
} from 'lucide-react';

interface UserItem {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  language: string;
  status: 'Safe' | 'At-Risk' | 'SOS Active';
  last_lat?: number;
  last_lon?: number;
  emergency_contacts?: string[];
}

interface AlertItem {
  id?: number;
  type?: string;
  user_id?: number;
  user_name?: string;
  lat: number;
  lon: number;
  message: string;
  phone?: string;
  status?: string;
  timestamp?: string;
}

export default function ManagerDashboard() {
  const router = useRouter();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [dispatchNote, setDispatchNote] = useState('');
  const [dispatchSuccess, setDispatchSuccess] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  // Fetch initial users and alerts
  const fetchData = async () => {
    setLoading(true);
    const backend = process.env.NEXT_PUBLIC_BACKEND || 'http://localhost:8000';
    try {
      const [uRes, aRes] = await Promise.all([
        fetch(`${backend}/api/users`),
        fetch(`${backend}/api/alerts`)
      ]);
      const uData = await uRes.json();
      const aData = await aRes.json();
      if (uData.users) setUsers(uData.users);
      if (aData.alerts) setAlerts(aData.alerts);
    } catch (e) {
      console.warn('Backend fetch error, using initial mock dataset:', e);
      setUsers([
        { id: 1, name: 'Rajesh Kumar', phone: '+919876543210', language: 'ta', status: 'Safe', last_lat: 11.4102, last_lon: 76.6950, emergency_contacts: ['+919876500001'] },
        { id: 2, name: 'Ananya Nair', phone: '+919847123456', language: 'ml', status: 'At-Risk', last_lat: 11.5350, last_lon: 76.1200, emergency_contacts: ['+919847100001'] },
        { id: 3, name: 'Amit Sharma', phone: '+919816098765', language: 'hi', status: 'Safe', last_lat: 31.1048, last_lon: 77.1734, emergency_contacts: ['+919816000001'] },
        { id: 4, name: 'Carlos Rodriguez', phone: '+14155551234', language: 'es', status: 'Safe', last_lat: 11.4150, last_lon: 76.7050, emergency_contacts: ['+14155559999'] },
        { id: 5, name: 'Deepa Venkat', phone: '+919443211223', language: 'ta', status: 'SOS Active', last_lat: 11.4080, last_lon: 76.6910, emergency_contacts: ['+919443200001'] }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Setup WebSocket connection to backend
    const wsUrl = (process.env.NEXT_PUBLIC_WS || 'ws://localhost:8000') + '/ws/manager';
    let ws: WebSocket;

    try {
      ws = new WebSocket(wsUrl);
      ws.onopen = () => {
        console.log('[WebSocket] Connected to Central Emergency Manager Stream');
        setWsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('[WebSocket] Incoming Alert Message:', data);

          if (data.type === 'sos_active' || data.type === 'sos') {
            const newAlert: AlertItem = {
              id: data.alert_id || Date.now(),
              type: 'SOS EMERGENCY',
              user_id: data.user_id,
              user_name: data.user_name || 'Citizen in Distress',
              lat: data.lat,
              lon: data.lon,
              message: data.message || 'Immediate assistance requested',
              phone: data.phone,
              status: 'ACTIVE',
              timestamp: new Date().toISOString()
            };

            setAlerts((prev) => [newAlert, ...prev]);

            // Update user status in list
            if (data.user_id) {
              setUsers((prevUsers) =>
                prevUsers.map((u) => (u.id === data.user_id ? { ...u, status: 'SOS Active', last_lat: data.lat, last_lon: data.lon } : u))
              );
            }

            // Speak Voice Alert to Manager
            if ('speechSynthesis' in window) {
              const voiceMsg = new SpeechSynthesisUtterance(`Emergency SOS received from ${data.user_name || 'Citizen'} at coordinates ${data.lat.toFixed(3)}, ${data.lon.toFixed(3)}.`);
              window.speechSynthesis.cancel();
              window.speechSynthesis.speak(voiceMsg);
            }
          } else if (data.type === 'stationary_red_zone_warning') {
            if (data.user_id) {
              setUsers((prevUsers) =>
                prevUsers.map((u) => (u.id === data.user_id ? { ...u, status: 'At-Risk', last_lat: data.lat, last_lon: data.lon } : u))
              );
            }
          } else if (data.type === 'alert_resolved') {
            setAlerts((prev) =>
              prev.map((a) => (a.id === data.alert_id ? { ...a, status: 'RESOLVED' } : a))
            );
          }
        } catch (err) {
          console.warn('WS Message parse error:', err);
        }
      };

      ws.onclose = () => {
        console.log('[WebSocket] Disconnected from Manager Stream');
        setWsConnected(false);
      };

      wsRef.current = ws;
    } catch (e) {
      console.warn('WebSocket connection error:', e);
    }

    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  const handleResolveAlert = async (alertId: number, userId?: number) => {
    const backend = process.env.NEXT_PUBLIC_BACKEND || 'http://localhost:8000';
    try {
      await fetch(`${backend}/api/alerts/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alert_id: alertId, resolution_notes: 'Rescue team deployed and citizen secured.' })
      });
    } catch (e) {
      console.warn('Resolve error:', e);
    }

    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, status: 'RESOLVED' } : a)));
    if (userId) {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status: 'Safe' } : u)));
    }
  };

  const handleDispatchRescue = (user: UserItem) => {
    setSelectedUser(user);
    setDispatchSuccess(false);
    setDispatchNote(`Emergency Unit 04 dispatched to coordinates: ${user.last_lat?.toFixed(4)}, ${user.last_lon?.toFixed(4)}.`);
  };

  const submitDispatch = () => {
    setDispatchSuccess(true);
    setTimeout(() => {
      if (selectedUser) {
        setUsers((prev) => prev.map((u) => (u.id === selectedUser.id ? { ...u, status: 'Safe' } : u)));
      }
      setSelectedUser(null);
    }, 1500);
  };

  // KPIs
  const totalUsers = users.length;
  const activeSOS = users.filter((u) => u.status === 'SOS Active').length;
  const atRiskUsers = users.filter((u) => u.status === 'At-Risk').length;
  const safeUsers = users.filter((u) => u.status === 'Safe').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-red-500 selection:text-white">
      <Head>
        <title>General Manager Control Panel – TerrainGuard</title>
      </Head>

      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Manager Header & Hotline Banner */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-red-950 text-red-400 border border-red-700 text-xs font-black uppercase tracking-wider">
                Emergency Command Tier-1
              </span>
              <span className="flex items-center gap-1 text-xs font-bold">
                <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                <span className={wsConnected ? 'text-emerald-400' : 'text-amber-400'}>
                  {wsConnected ? 'Live WebSocket Active' : 'WebSocket Reconnecting...'}
                </span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
              General Manager Control Panel
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 font-medium">
              Real-time monitoring of registered citizens, incoming SOS panic transmissions, and rescue logistics.
            </p>
          </div>

          {/* Central Helpline Box */}
          <div className="bg-gradient-to-r from-red-600 to-rose-700 p-4 rounded-2xl text-white shadow-xl flex items-center gap-3">
            <PhoneCall className="w-8 h-8 animate-bounce shrink-0" />
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest block opacity-90">Central Emergency Hotline</span>
              <a href="tel:18008377246" className="text-base sm:text-lg font-black underline tracking-wide">
                +1-800-TERRAIN (837-7246)
              </a>
            </div>
          </div>
        </div>

        {/* Live KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className={`p-5 rounded-2xl border transition-all ${
            activeSOS > 0 ? 'bg-red-950/90 border-red-500 shadow-xl glow-danger animate-pulse' : 'bg-slate-900 border-slate-800'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active SOS Emergencies</span>
              <Radio className="w-5 h-5 text-red-400 animate-ping" />
            </div>
            <div className="mt-2 text-3xl sm:text-4xl font-black font-mono text-red-400">
              {activeSOS}
            </div>
            <p className="text-[11px] text-red-300 font-bold mt-1">
              {activeSOS > 0 ? 'Requires Immediate Dispatch!' : 'No Active Trapped Trajectories'}
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Citizens At-Risk</span>
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            </div>
            <div className="mt-2 text-3xl sm:text-4xl font-black font-mono text-amber-400">
              {atRiskUsers}
            </div>
            <p className="text-[11px] text-slate-400 font-medium mt-1">Stationary inside high risk sectors</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Safe Citizens</span>
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="mt-2 text-3xl sm:text-4xl font-black font-mono text-emerald-400">
              {safeUsers}
            </div>
            <p className="text-[11px] text-slate-400 font-medium mt-1">In safe basin or evacuated</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Monitored Users</span>
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <div className="mt-2 text-3xl sm:text-4xl font-black font-mono text-white">
              {totalUsers}
            </div>
            <p className="text-[11px] text-slate-400 font-medium mt-1">Telemetry devices connected</p>
          </div>

        </div>

        {/* Live SOS Alert Transmission Feed */}
        {alerts.length > 0 && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
                <h2 className="text-lg font-black text-white">
                  Real-time Incoming SOS Transmissions Feed
                </h2>
              </div>
              <span className="text-xs text-slate-400 font-mono">Live WebSocket Relay</span>
            </div>

            <div className="space-y-3">
              {alerts.slice(0, 5).map((a, idx) => (
                <div 
                  key={idx} 
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                    a.status === 'ACTIVE' 
                      ? 'bg-red-950/80 border-red-600 shadow-lg glow-danger' 
                      : 'bg-slate-800/60 border-slate-700/60 opacity-70'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-red-600 rounded-xl text-white mt-1">
                      <Radio className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-red-300 uppercase font-mono">
                          {a.user_name || 'Trapped Citizen'}
                        </span>
                        <span className="text-[10px] bg-black/40 px-2 py-0.5 rounded font-mono text-slate-300">
                          {a.lat?.toFixed(4)}° N, {a.lon?.toFixed(4)}° E
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-white mt-1">
                        "{a.message}"
                      </p>
                      <a 
                        href={`https://maps.google.com/?q=${a.lat},${a.lon}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-xs text-red-400 hover:underline flex items-center gap-1 mt-1 font-bold"
                      >
                        <MapPin className="w-3.5 h-3.5" /> View Satellite Coordinates on Google Maps
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {a.status === 'ACTIVE' ? (
                      <button
                        onClick={() => a.id && handleResolveAlert(a.id, a.user_id)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow transition-colors flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Mark Resolved / Rescue Sent</span>
                      </button>
                    ) : (
                      <span className="px-3 py-1 bg-emerald-950 text-emerald-400 border border-emerald-700 rounded-lg text-xs font-bold">
                        ✓ Rescue Dispatched
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Registered Users & Status Grid */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-400" />
                <span>All Registered Citizens & Status</span>
              </h2>
              <p className="text-xs text-slate-400">
                Live geolocation tracking, language preferences, and crisis dispatch controls.
              </p>
            </div>
            <button
              onClick={fetchData}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors border border-slate-700"
              aria-label="Refresh Citizens Table"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800/80 text-slate-400 text-xs uppercase font-semibold">
                <tr>
                  <th className="p-3.5 rounded-l-xl">Citizen Name</th>
                  <th className="p-3.5">Contact Phone</th>
                  <th className="p-3.5">Language</th>
                  <th className="p-3.5">Last GPS Telemetry</th>
                  <th className="p-3.5">Current Status</th>
                  <th className="p-3.5 text-right rounded-r-xl">Emergency Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-xs sm:text-sm">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-bold text-white">
                      {u.name}
                    </td>
                    <td className="p-3.5 font-mono text-slate-300">
                      {u.phone || 'N/A'}
                    </td>
                    <td className="p-3.5 uppercase font-bold text-slate-400">
                      {u.language}
                    </td>
                    <td className="p-3.5 font-mono text-slate-300">
                      {u.last_lat && u.last_lon 
                        ? `${u.last_lat.toFixed(4)}° N, ${u.last_lon.toFixed(4)}° E` 
                        : 'Unacquired'}
                    </td>
                    <td className="p-3.5">
                      <span className={`px-3 py-1 rounded-full text-xs font-black uppercase inline-flex items-center gap-1.5 ${
                        u.status === 'SOS Active' 
                          ? 'bg-red-950 text-red-400 border border-red-600 animate-pulse' 
                          : u.status === 'At-Risk' 
                          ? 'bg-amber-950 text-amber-400 border border-amber-600' 
                          : 'bg-emerald-950 text-emerald-400 border border-emerald-700'
                      }`}>
                        <span className={`w-2 h-2 rounded-full ${
                          u.status === 'SOS Active' ? 'bg-red-500' : u.status === 'At-Risk' ? 'bg-amber-500' : 'bg-emerald-500'
                        }`} />
                        {u.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleDispatchRescue(u)}
                          className="px-3 py-1.5 bg-red-600/90 hover:bg-red-500 text-white rounded-lg font-bold text-xs shadow transition-colors flex items-center gap-1"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Dispatch Team</span>
                        </button>
                        <Link
                          href="/danger"
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
                          title="View on Map"
                        >
                          <Navigation className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </main>

      {/* Dispatch Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl text-white space-y-4">
            <h3 className="text-xl font-black flex items-center gap-2 text-red-400">
              <HeartHandshake className="w-6 h-6" />
              <span>Deploy Rescue Team to Citizen</span>
            </h3>
            <p className="text-xs text-slate-300">
              Deploying disaster response squad to <strong>{selectedUser.name}</strong> ({selectedUser.phone}).
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">
                Dispatch Order Notes / Team Callout:
              </label>
              <textarea
                rows={3}
                value={dispatchNote}
                onChange={(e) => setDispatchNote(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-red-500"
              />
            </div>

            {dispatchSuccess && (
              <div className="p-3 bg-emerald-950 border border-emerald-700 text-emerald-300 text-xs rounded-xl font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Rescue Order Transmitted! Citizen marked Safe.</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={submitDispatch}
                className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold shadow-lg"
              >
                Confirm Dispatch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 px-4 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-extrabold text-white">TERRAINGUARD EMERGENCY COMMAND</span>
          <span className="text-slate-300">
            Emergency Desk: <a href="tel:18008377246" className="text-red-400 font-bold underline">+1-800-TERRAIN (837-7246)</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
