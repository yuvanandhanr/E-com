'use client';

import React from 'react';
import { Smartphone, Laptop, Zap, ChevronRight } from 'lucide-react';
import { SUPPORTED_DEVICES } from '@/lib/valuation-engine';

interface StepDeviceSelectProps {
  deviceType: 'SMARTPHONE' | 'LAPTOP' | 'ACCESSORY';
  setDeviceType: (type: 'SMARTPHONE' | 'LAPTOP' | 'ACCESSORY') => void;
  selectedDeviceId: string;
  onDeviceChange: (devId: string) => void;
  storage: string;
  onStorageChange: (storage: string) => void;
  onNext: () => void;
}

export default function StepDeviceSelect({
  deviceType,
  setDeviceType,
  selectedDeviceId,
  onDeviceChange,
  storage,
  onStorageChange,
  onNext,
}: StepDeviceSelectProps) {
  const filteredDevices = SUPPORTED_DEVICES.filter((d) => d.type === deviceType);
  const selectedDevice = SUPPORTED_DEVICES.find((d) => d.id === selectedDeviceId) || SUPPORTED_DEVICES[0];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Which device are you trading in?</h2>
        <p className="text-xs text-slate-400 mt-1">
          Select category and model for an instant algorithmic cash valuation.
        </p>
      </div>

      {/* Category selector */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { type: 'SMARTPHONE' as const, label: 'Mobiles', icon: Smartphone },
          { type: 'LAPTOP' as const, label: 'Laptops', icon: Laptop },
          { type: 'ACCESSORY' as const, label: 'Accessories', icon: Zap },
        ].map(({ type, label, icon: Icon }) => {
          const isSelected = deviceType === type;
          return (
            <button
              key={type}
              type="button"
              onClick={() => setDeviceType(type)}
              className={`flex flex-col items-center justify-center rounded-2xl border p-4 text-center transition-all ${isSelected
                ? 'border-cyan-400 bg-cyan-950/40 text-cyan-300 shadow-glow-cyan ring-1 ring-cyan-400/40'
                : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
            >
              <Icon className={`h-6 w-6 mb-1.5 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
              <span className="text-xs font-bold">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Device Model Selector */}
      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-2">Select Model</label>
        <select
          value={selectedDeviceId}
          onChange={(e) => onDeviceChange(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-3 text-sm font-semibold text-white focus:border-cyan-400 focus:outline-none"
        >
          {filteredDevices.map((d) => (
            <option key={d.id} value={d.id} className="bg-slate-950 text-white">
              {d.brand} {d.name}
            </option>
          ))}
        </select>
      </div>

      {/* Storage selector */}
      {selectedDevice.supportedStorages.length > 1 && (
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">Storage Capacity</label>
          <div className="flex gap-2">
            {selectedDevice.supportedStorages.map((cap) => {
              const isSelected = storage === cap;
              return (
                <button
                  key={cap}
                  type="button"
                  onClick={() => onStorageChange(cap)}
                  className={`flex-1 rounded-xl border py-2.5 text-xs font-bold transition-all ${isSelected
                    ? 'border-cyan-400 bg-cyan-500 text-slate-950 shadow-glow-cyan'
                    : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                    }`}
                >
                  {cap}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="pt-4 flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-glow-cyan hover:brightness-110 active:scale-95 transition-all"
        >
          Continue to Condition Check
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
