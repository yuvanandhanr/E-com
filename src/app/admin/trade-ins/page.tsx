'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw, ArrowLeft, ShieldCheck, Banknote } from 'lucide-react';

interface TradeInItem {
  id: string;
  requestNumber: string;
  deviceType: string;
  brand: string;
  modelName: string;
  initialQuotedPrice: number;
  finalOfferedPrice?: number | null;
  status: string;
  createdAt: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  declaredSpecs: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  conditionAnswers: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  inspection?: any;
}

export default function AdminTradeInsPage() {
  const [tradeIns, setTradeIns] = useState<TradeInItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<TradeInItem | null>(null);

  const [serialOrImei, setSerialOrImei] = useState('');
  const [batteryHealth, setBatteryHealth] = useState(88);
  const [screenPassed, setScreenPassed] = useState(true);
  const [bodyPassed, setBodyPassed] = useState(true);
  const [assignedGrade, setAssignedGrade] = useState('REFURBISHED_EXCELLENT');
  const [notes, setNotes] = useState('Inspected and certified. Screen and sensors tested.');
  const [updating, setUpdating] = useState(false);

  const fetchTradeIns = () => {
    setLoading(true);
    fetch('/api/trade-in')
      .then((res) => res.json())
      .then((data) => {
        if (data.tradeIns) setTradeIns(data.tradeIns);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTradeIns();
  }, []);

  const handleOpenInspect = (item: TradeInItem) => {
    setSelectedItem(item);
    setSerialOrImei(item.inspection?.serialOrImei || `354892019${Math.floor(100000 + Math.random() * 900000)}`);
    setBatteryHealth(item.inspection?.batteryHealth || 88);
    setScreenPassed(item.inspection?.screenPassed ?? true);
    setBodyPassed(item.inspection?.bodyPassed ?? true);
    setAssignedGrade(item.inspection?.assignedGrade || 'REFURBISHED_EXCELLENT');
    setNotes(item.inspection?.notes || 'Clean unit, genuine OEM parts, battery meets standards.');
  };

  const handleSaveInspection = async (approvePayout = false) => {
    if (!selectedItem) return;
    setUpdating(true);

    try {
      const payload = {
        status: approvePayout ? 'PAYOUT_PROCESSED' : 'INSPECTING',
        finalOfferedPrice: selectedItem.initialQuotedPrice,
        inspectionData: {
          serialOrImei,
          batteryHealth,
          screenPassed,
          bodyPassed,
          assignedGrade,
          notes,
        },
      };

      const res = await fetch(`/api/trade-in/${selectedItem.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to update inspection');

      setSelectedItem(null);
      fetchTradeIns();
    } catch (err) {
      console.error(err);
      alert('Error updating inspection');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 relative z-10">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-cyan-400 mb-2 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Operations Dashboard
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-white">Trade-In Diagnostic & Intake Queue</h1>
            <p className="text-xs text-slate-400 mt-1">
              Test incoming phones & accessories, verify IMEI, assign condition grades, and release customer payouts.
            </p>
          </div>
          <button
            onClick={fetchTradeIns}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3.5 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh List
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl backdrop-blur-xl">
          <h3 className="text-sm font-bold text-white pb-4 border-b border-slate-800">
            Intake Queue ({tradeIns.length})
          </h3>

          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading incoming shipments...</div>
          ) : (
            <div className="divide-y divide-slate-800">
              {tradeIns.map((item) => (
                <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-cyan-400">{item.requestNumber}</span>
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300 border border-slate-700">
                        {item.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white">{item.brand} {item.modelName}</h4>
                    <span className="text-[11px] text-slate-400">
                      Booked on {new Date(item.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-xs font-bold text-white block">
                        ₹{item.initialQuotedPrice.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] text-emerald-400 font-semibold">Locked Quote</span>
                    </div>

                    <button
                      onClick={() => handleOpenInspect(item)}
                      className="rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-3.5 py-2 text-xs font-bold text-white hover:brightness-110 transition-all shadow-glow"
                    >
                      {item.inspection ? 'Edit Grading' : 'Run Diagnostics'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4">
          {selectedItem ? (
            <div className="rounded-3xl border border-indigo-500/30 bg-indigo-950/30 p-6 shadow-xl space-y-5 backdrop-blur-xl">
              <div className="flex items-center justify-between pb-3 border-b border-indigo-500/20">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-indigo-400" />
                  <h3 className="text-sm font-bold text-white">Technician Diagnostic</h3>
                </div>
                <span className="font-mono text-xs font-bold text-cyan-400">{selectedItem.requestNumber}</span>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">IMEI / Serial Number</label>
                  <input
                    type="text"
                    value={serialOrImei}
                    onChange={(e) => setSerialOrImei(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 font-mono text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Battery Health (%)</label>
                  <input
                    type="number"
                    value={batteryHealth}
                    onChange={(e) => setBatteryHealth(Number(e.target.value))}
                    min={50}
                    max={100}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={screenPassed}
                      onChange={(e) => setScreenPassed(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-cyan-500"
                    />
                    <span className="font-semibold text-slate-300">Display Glass & Digitizer Passed</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bodyPassed}
                      onChange={(e) => setBodyPassed(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-cyan-500"
                    />
                    <span className="font-semibold text-slate-300">Chassis & Housing Passed</span>
                  </label>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Assigned Refurb Grade</label>
                  <select
                    value={assignedGrade}
                    onChange={(e) => setAssignedGrade(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 text-xs font-semibold text-white focus:outline-none"
                  >
                    <option value="REFURBISHED_EXCELLENT" className="bg-slate-950">Grade A (Refurbished Excellent)</option>
                    <option value="REFURBISHED_GOOD" className="bg-slate-950">Grade B (Refurbished Good)</option>
                    <option value="REFURBISHED_FAIR" className="bg-slate-950">Grade C (Refurbished Fair)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Technician Notes</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => handleSaveInspection(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-3 text-xs font-bold text-slate-950 shadow-glow-emerald hover:brightness-110 disabled:opacity-50 transition-all"
                  >
                    <Banknote className="h-4 w-4" />
                    Approve Diagnostic & Release Payout
                  </button>

                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => handleSaveInspection(false)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900/80 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
                  >
                    Save Draft Inspection
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-8 text-center text-xs text-slate-400 backdrop-blur-xl">
              Select an item from the queue to start diagnostics & verify hardware sensors.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
