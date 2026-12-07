'use client';

import React from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';

export interface PickupDetails {
  fullName: string;
  phone: string;
  streetLine1: string;
  city: string;
  state: string;
  postalCode: string;
  payoutMethod: string;
  upiId: string;
}

interface StepPickupPayoutProps {
  pickupDetails: PickupDetails;
  setPickupDetails: React.Dispatch<React.SetStateAction<PickupDetails>>;
  finalQuote: number;
  submitting: boolean;
  errorMsg: string;
  onBack: () => void;
  onSubmit: () => void;
}

export default function StepPickupPayout({
  pickupDetails,
  setPickupDetails,
  finalQuote,
  submitting,
  errorMsg,
  onBack,
  onSubmit,
}: StepPickupPayoutProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Pickup Address & Direct Payout</h2>
          <p className="text-xs text-slate-400">A verification agent will collect your device and inspect it.</p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-rose-950/50 border border-rose-500/40 p-3 text-xs text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* Address Form */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
          <input
            type="text"
            value={pickupDetails.fullName}
            onChange={(e) => setPickupDetails((p) => ({ ...p, fullName: e.target.value }))}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Phone</label>
          <input
            type="text"
            value={pickupDetails.phone}
            onChange={(e) => setPickupDetails((p) => ({ ...p, phone: e.target.value }))}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-300 mb-1">Street Address</label>
          <input
            type="text"
            value={pickupDetails.streetLine1}
            onChange={(e) => setPickupDetails((p) => ({ ...p, streetLine1: e.target.value }))}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">City</label>
          <input
            type="text"
            value={pickupDetails.city}
            onChange={(e) => setPickupDetails((p) => ({ ...p, city: e.target.value }))}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">PIN Code</label>
          <input
            type="text"
            value={pickupDetails.postalCode}
            onChange={(e) => setPickupDetails((p) => ({ ...p, postalCode: e.target.value }))}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Payout Method */}
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-4 space-y-3 backdrop-blur-md">
        <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Direct Payout Method:</span>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setPickupDetails((p) => ({ ...p, payoutMethod: 'UPI' }))}
            className={`rounded-xl border p-3 text-xs font-bold transition-all ${
              pickupDetails.payoutMethod === 'UPI'
                ? 'border-emerald-400 bg-emerald-500 text-slate-950 shadow-glow-emerald'
                : 'border-slate-800 bg-slate-950/80 text-slate-300'
            }`}
          >
            Instant UPI (VPA)
          </button>
          <button
            type="button"
            onClick={() => setPickupDetails((p) => ({ ...p, payoutMethod: 'STORE_CREDIT' }))}
            className={`rounded-xl border p-3 text-xs font-bold transition-all ${
              pickupDetails.payoutMethod === 'STORE_CREDIT'
                ? 'border-emerald-400 bg-emerald-500 text-slate-950 shadow-glow-emerald'
                : 'border-slate-800 bg-slate-950/80 text-slate-300'
            }`}
          >
            Store Credit (+10% Bonus)
          </button>
        </div>

        {pickupDetails.payoutMethod === 'UPI' && (
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">UPI ID (e.g. mobile@upi)</label>
            <input
              type="text"
              value={pickupDetails.upiId}
              onChange={(e) => setPickupDetails((p) => ({ ...p, upiId: e.target.value }))}
              placeholder="e.g. yourname@okhdfcbank"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </div>
        )}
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
          disabled={submitting}
          onClick={onSubmit}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-2.5 text-xs font-bold text-slate-950 shadow-glow-emerald hover:brightness-110 active:scale-95 transition-all disabled:opacity-50"
        >
          <CheckCircle2 className="h-4 w-4" />
          {submitting ? 'Confirming Valuation...' : `Lock ₹${finalQuote.toLocaleString('en-IN')} Payout`}
        </button>
      </div>
    </div>
  );
}
