'use client';

import React from 'react';
import { ArrowLeft, ChevronRight, Banknote } from 'lucide-react';
import { ConditionForm } from '@/lib/valuation-engine';

interface StepConditionCheckProps {
  formData: ConditionForm;
  setFormData: React.Dispatch<React.SetStateAction<ConditionForm>>;
  valuation: { finalQuote: number; breakdown: { item: string; amount: number }[] };
  onBack: () => void;
  onNext: () => void;
}

export default function StepConditionCheck({
  formData,
  setFormData,
  valuation,
  onBack,
  onNext,
}: StepConditionCheckProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Device Condition Diagnostic</h2>
          <p className="text-xs text-slate-400">Accurate answers guarantee instant approval without counter-offers.</p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </button>
      </div>

      {/* Screen Condition */}
      <div>
        <label className="block text-xs font-bold text-slate-300 mb-2">Display / Screen Glass</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[
            { key: 'FLAWLESS', label: 'Flawless (No scratches)' },
            { key: 'MINOR_SCRATCHES', label: 'Micro-scratches in light' },
            { key: 'CRACKED', label: 'Cracked / LCD lines' },
          ].map((opt) => (
            <button
              key={opt.key}
              type="button"
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onClick={() => setFormData((prev) => ({ ...prev, screenCondition: opt.key as any }))}
              className={`rounded-xl border p-3 text-left text-xs font-semibold transition-all ${
                formData.screenCondition === opt.key
                  ? 'border-cyan-400 bg-cyan-950/40 text-cyan-300 shadow-glow-cyan'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body Condition */}
      <div>
        <label className="block text-xs font-bold text-slate-300 mb-2">Body / Edges Condition</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[
            { key: 'FLAWLESS', label: 'Like New (Mint)' },
            { key: 'MINOR_SCUFFS', label: 'Minor corner scuffs' },
            { key: 'DENTED', label: 'Heavy dents / paint peel' },
          ].map((opt) => (
            <button
              key={opt.key}
              type="button"
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onClick={() => setFormData((prev) => ({ ...prev, bodyCondition: opt.key as any }))}
              className={`rounded-xl border p-3 text-left text-xs font-semibold transition-all ${
                formData.bodyCondition === opt.key
                  ? 'border-cyan-400 bg-cyan-950/40 text-cyan-300 shadow-glow-cyan'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Battery Health */}
      <div>
        <label className="block text-xs font-bold text-slate-300 mb-2">Battery Health Status</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[
            { key: 'GOOD', label: 'Above 85% (Healthy)' },
            { key: 'NORMAL', label: '80% - 85%' },
            { key: 'DEGRADED', label: 'Below 80% / Service warning' },
          ].map((opt) => (
            <button
              key={opt.key}
              type="button"
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onClick={() => setFormData((prev) => ({ ...prev, batteryHealth: opt.key as any }))}
              className={`rounded-xl border p-3 text-left text-xs font-semibold transition-all ${
                formData.batteryHealth === opt.key
                  ? 'border-cyan-400 bg-cyan-950/40 text-cyan-300 shadow-glow-cyan'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Accessories Bonuses */}
      <div className="rounded-2xl bg-slate-950/70 p-4 border border-slate-800 space-y-3">
        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Accessories Bonus:</span>
        <div className="flex flex-col sm:flex-row gap-4">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.hasOriginalBox}
              onChange={(e) => setFormData((prev) => ({ ...prev, hasOriginalBox: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-cyan-500 focus:ring-0"
            />
            <span>Original Box Included (+₹1,000)</span>
          </label>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.hasOriginalCharger}
              onChange={(e) => setFormData((prev) => ({ ...prev, hasOriginalCharger: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-cyan-500 focus:ring-0"
            />
            <span>Original Charger Included (+₹1,200)</span>
          </label>
        </div>
      </div>

      {/* Dynamic Valuation Display */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border border-indigo-500/30 p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-cyan-300 uppercase tracking-wider">Instant Algorithmic Valuation</span>
            <div className="text-3xl font-black text-white mt-1">₹{valuation.finalQuote.toLocaleString('en-IN')}</div>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-glow-emerald">
            <Banknote className="h-6 w-6" />
          </div>
        </div>
      </div>

      <div className="pt-2 flex justify-between">
        <button
          type="button"
          onClick={onBack}
          className="rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-700 transition-colors"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-glow-cyan hover:brightness-110 active:scale-95 transition-all"
        >
          Confirm & Select Payout
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
