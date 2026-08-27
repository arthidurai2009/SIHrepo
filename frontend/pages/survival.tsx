import React from 'react';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import { SURVIVAL_PROTOCOLS } from './knowledge';
import { HeartHandshake, AlertOctagon } from 'lucide-react';
import Link from 'next/link';

export default function SurvivalPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-red-500 selection:text-white">
      <Head>
        <title>Immediate Landslide Survival Protocols – TerrainGuard</title>
      </Head>

      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Emergency Response Field Manual</span>
            <h1 className="text-3xl font-black text-white mt-1">Immediate Survival Protocols ("If Caught")</h1>
          </div>
          <Link href="/knowledge" className="text-xs text-slate-400 hover:text-white underline">
            View Full Knowledge Center →
          </Link>
        </div>

        <div className="space-y-4">
          {SURVIVAL_PROTOCOLS.map((p, idx) => (
            <div key={idx} className="bg-slate-900 border border-red-900/60 rounded-2xl p-5 shadow-lg">
              <div className="flex items-start gap-4">
                <span className="text-3xl">{p.icon}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black text-white">{p.title}</h2>
                    <span className="px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-700 text-[10px] font-black uppercase">
                      {p.priority}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 font-medium mt-1 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
