"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  analyzeHeartRate,
  HeartRateZoneAnalysis,
} from "../../lib/api";

const ZONE_COLORS: Record<string, { bg: string; text: string; border: string; bar: string }> = {
  "Zone 1": {
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    border: "border-blue-500/30",
    bar: "bg-blue-500",
  },
  "Zone 2": {
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    border: "border-emerald-500/30",
    bar: "bg-emerald-500",
  },
  "Zone 3": {
    bg: "bg-yellow-500/10",
    text: "text-yellow-400",
    border: "border-yellow-500/30",
    bar: "bg-yellow-500",
  },
  "Zone 4": {
    bg: "bg-orange-500/10",
    text: "text-orange-400",
    border: "border-orange-500/30",
    bar: "bg-orange-500",
  },
  "Zone 5": {
    bg: "bg-rose-500/10",
    text: "text-rose-400",
    border: "border-rose-500/30",
    bar: "bg-rose-500",
  },
};

export default function WearablesWidget() {
  const [bpm, setBpm] = useState<number>(142);
  const [zoneData, setZoneData] = useState<HeartRateZoneAnalysis | null>(null);
  const [isLiveStreaming, setIsLiveStreaming] = useState<boolean>(true);

  // Sync heart rate analysis
  useEffect(() => {
    let isMounted = true;
    async function fetchAnalysis() {
      try {
        const res = await analyzeHeartRate({
          athlete_age: 26,
          resting_heart_rate: 54,
          current_heart_rate: bpm,
        });
        if (isMounted) {
          setZoneData(res);
        }
      } catch (err) {
        console.error("Heart rate analysis error:", err);
      }
    }
    fetchAnalysis();
    return () => {
      isMounted = false;
    };
  }, [bpm]);

  // Simulated live biometric streaming
  useEffect(() => {
    if (!isLiveStreaming) return;
    const interval = setInterval(() => {
      setBpm((prev) => {
        const delta = Math.floor(Math.random() * 7) - 3;
        return Math.max(90, Math.min(185, prev + delta));
      });
    }, 2800);
    return () => clearInterval(interval);
  }, [isLiveStreaming]);

  const zoneKey = zoneData ? zoneData.current_zone.split(" ")[0] + " " + zoneData.current_zone.split(" ")[1] : "Zone 2";
  const colors = ZONE_COLORS[zoneKey] || ZONE_COLORS["Zone 2"];

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/90 backdrop-blur-md p-6 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  isLiveStreaming ? "bg-rose-400" : "bg-slate-500"
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-3 w-3 ${
                  isLiveStreaming ? "bg-rose-500" : "bg-slate-600"
                }`}
              />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-white">
              Heart Rate Zones (Demo)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            The heart rate is simulated for a 26-year-old. No watch or chest strap is connected.
          </p>
        </div>

        {/* Simulation control */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsLiveStreaming(!isLiveStreaming)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              isLiveStreaming
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30"
                : "bg-slate-800 text-slate-400 border border-slate-700 hover:text-white"
            }`}
          >
            {isLiveStreaming ? "Pause Simulation" : "Resume Simulation"}
          </button>
        </div>
      </div>

      {/* Primary HR Telemetry & Zone Monitor */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Big BPM Gauge */}
        <div className="flex flex-col items-center justify-center p-6 rounded-xl bg-slate-950/60 border border-slate-800 text-center relative overflow-hidden">
          <div
            className={`absolute -right-8 -top-8 w-32 h-32 rounded-full blur-3xl opacity-20 pointer-events-none ${colors.bar}`}
          />
          <motion.div
            key={bpm}
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.2 }}
            className="flex items-baseline gap-2"
          >
            <span className="text-5xl font-black tracking-tight text-white font-mono">
              {bpm}
            </span>
            <span className="text-sm font-semibold uppercase text-rose-500">BPM</span>
          </motion.div>
          <span className="text-xs text-slate-400 mt-2">
            Resting: 54 BPM | Max: {zoneData?.max_heart_rate ?? 190} BPM
          </span>

          {/* Interactive slider for manual verification */}
          <div className="w-full mt-4 space-y-1">
            <div className="flex justify-between text-[11px] text-slate-400 font-mono">
              <span>90 BPM</span>
              <span>Manual Override</span>
              <span>185 BPM</span>
            </div>
            <input
              type="range"
              aria-label="Heart rate in beats per minute"
              min={90}
              max={185}
              value={bpm}
              onChange={(e) => {
                setIsLiveStreaming(false);
                setBpm(Number(e.target.value));
              }}
              className="w-full accent-rose-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Metabolic Zone Card */}
        <div className="md:col-span-2 flex flex-col justify-between p-6 rounded-xl bg-slate-950/60 border border-slate-800 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-slate-400">
                Active Training State
              </span>
              <h3 className={`text-xl font-bold mt-1 ${colors.text}`}>
                {zoneData?.current_zone || "Calculating..."}
              </h3>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold border ${colors.bg} ${colors.text} ${colors.border}`}
            >
              {zoneData?.heart_rate_reserve_pct ?? 0}% HRR
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {zoneData?.zone_description || "Calculating..."}
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800/80 text-xs">
            <div>
              <span className="text-slate-400 block">Target Range:</span>
              <span className="font-semibold text-slate-200">
                {zoneData?.target_bpm_range || "Calculating..."}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Physiological Adaptation:</span>
              <span className="font-semibold text-emerald-400">
                {zoneData?.training_effect || "Aerobic Conditioning"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Zone Progression Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-slate-400 font-medium">
          <span>Current Zone</span>
          <span className="text-slate-400">Zone 1 → Zone 5 (VO2 Max)</span>
        </div>
        <div className="grid grid-cols-5 gap-1.5 h-2.5 rounded-full overflow-hidden bg-slate-950 p-0.5 border border-slate-800">
          <div
            className={`rounded-sm transition-all duration-500 ${
              zoneKey.startsWith("Zone 1") ? "bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" : "bg-blue-950/60"
            }`}
          />
          <div
            className={`rounded-sm transition-all duration-500 ${
              zoneKey.startsWith("Zone 2") ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" : "bg-emerald-950/60"
            }`}
          />
          <div
            className={`rounded-sm transition-all duration-500 ${
              zoneKey.startsWith("Zone 3") ? "bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.8)]" : "bg-yellow-950/60"
            }`}
          />
          <div
            className={`rounded-sm transition-all duration-500 ${
              zoneKey.startsWith("Zone 4") ? "bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.8)]" : "bg-orange-950/60"
            }`}
          />
          <div
            className={`rounded-sm transition-all duration-500 ${
              zoneKey.startsWith("Zone 5") ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]" : "bg-rose-950/60"
            }`}
          />
        </div>
      </div>

    </div>
  );
}
