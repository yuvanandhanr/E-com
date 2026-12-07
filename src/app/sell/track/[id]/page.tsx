import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import { ArrowLeft, CheckCircle2, Clock, ShieldCheck, Banknote } from 'lucide-react';
import ConditionBadge from '@/components/ConditionBadge';

export const dynamic = 'force-dynamic';

interface Props {
  params: { id: string };
}

export default async function TradeInTrackPage({ params }: Props) {
  const { id } = params;

  const tradeIn = await prisma.tradeInRequest.findFirst({
    where: {
      OR: [
        { id },
        { requestNumber: id },
      ],
    },
    include: {
      inspection: true,
    },
  });

  if (!tradeIn) {
    notFound();
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const addr = (tradeIn.pickupAddress as any) || {};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const payout = (tradeIn.payoutDetails as any) || {};

  const getStatusStage = (st: string) => {
    switch (st) {
      case 'VALUATION_QUOTED':
        return 1;
      case 'PICKUP_SCHEDULED':
        return 2;
      case 'RECEIVED_AT_FACILITY':
        return 3;
      case 'INSPECTING':
        return 4;
      case 'OFFER_ACCEPTED':
      case 'PAYOUT_PROCESSED':
        return 5;
      default:
        return 2;
    }
  };

  const currentStage = getStatusStage(tradeIn.status);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 relative z-10">
      {/* Top Header */}
      <div>
        <Link
          href="/sell"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-cyan-400 mb-2 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Sell Dashboard
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black text-white">Trade-In #{tradeIn.requestNumber}</h1>
              <span className="rounded-full bg-emerald-950/60 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/40">
                {tradeIn.status.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Device: <strong className="text-white">{tradeIn.brand} {tradeIn.modelName}</strong>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 px-5 py-3 text-white text-right shadow-xl">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Locked Payout Value</span>
            <span className="text-xl font-extrabold text-emerald-400 shadow-glow-emerald">
              ₹{(tradeIn.finalOfferedPrice || tradeIn.initialQuotedPrice).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* Visual Status Progress */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl backdrop-blur-xl">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">
          Lifecycle Tracking
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative">
          {[
            { num: 1, title: 'Quote Generated', desc: 'Price locked' },
            { num: 2, title: 'Pickup Booked', desc: 'Courier dispatch' },
            { num: 3, title: 'At Warehouse', desc: 'Sanitization & intake' },
            { num: 4, title: 'Diagnostic Check', desc: '32-point inspection' },
            { num: 5, title: 'Payout Transferred', desc: 'Direct UPI deposit' },
          ].map((st) => {
            const isCompleted = st.num < currentStage;
            const isCurrent = st.num === currentStage;

            return (
              <div
                key={st.num}
                className={`rounded-2xl border p-4 text-center transition-all ${
                  isCurrent
                    ? 'border-emerald-500/80 bg-emerald-950/40 ring-2 ring-emerald-500/30 shadow-glow-emerald'
                    : isCompleted
                    ? 'border-slate-800 bg-slate-950/60'
                    : 'border-slate-800/40 bg-slate-950/20 opacity-40'
                }`}
              >
                <div
                  className={`mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                    isCompleted || isCurrent
                      ? 'bg-emerald-500 text-slate-950 shadow-glow-emerald'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : st.num}
                </div>
                <h4 className="text-xs font-bold text-white">{st.title}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">{st.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Warehouse Diagnostic & Inspection Report */}
      {tradeIn.inspection ? (
        <div className="rounded-3xl border border-indigo-500/30 bg-indigo-950/30 p-6 shadow-xl space-y-4 backdrop-blur-xl">
          <div className="flex items-center justify-between pb-3 border-b border-indigo-500/20">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">Certified Inspection Results</h3>
            </div>
            <ConditionBadge condition={tradeIn.inspection.assignedGrade} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="rounded-xl bg-slate-900/80 p-3 border border-indigo-500/20">
              <span className="text-slate-400 block text-[10px] font-bold">VERIFIED IMEI</span>
              <span className="font-mono font-bold text-white">
                {tradeIn.inspection.serialOrImei || 'Verified'}
              </span>
            </div>

            <div className="rounded-xl bg-slate-900/80 p-3 border border-indigo-500/20">
              <span className="text-slate-400 block text-[10px] font-bold">BATTERY HEALTH</span>
              <span className="font-bold text-emerald-400">
                {tradeIn.inspection.batteryHealth ? `${tradeIn.inspection.batteryHealth}% Tested` : 'Passed'}
              </span>
            </div>

            <div className="rounded-xl bg-slate-900/80 p-3 border border-indigo-500/20">
              <span className="text-slate-400 block text-[10px] font-bold">DISPLAY PANEL</span>
              <span className="font-bold text-white">
                {tradeIn.inspection.screenPassed ? 'Flawless (Passed)' : 'Defective'}
              </span>
            </div>

            <div className="rounded-xl bg-slate-900/80 p-3 border border-indigo-500/20">
              <span className="text-slate-400 block text-[10px] font-bold">CHASSIS / BODY</span>
              <span className="font-bold text-white">
                {tradeIn.inspection.bodyPassed ? 'Certified Grade A' : 'Scuffed'}
              </span>
            </div>
          </div>

          {tradeIn.inspection.notes && (
            <div className="rounded-xl bg-slate-900/80 p-3.5 border border-indigo-500/20 text-xs text-slate-300">
              <strong className="text-white">Technician Remarks:</strong> {tradeIn.inspection.notes}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 text-xs text-slate-400 flex items-center gap-3 backdrop-blur-xl">
          <Clock className="h-5 w-5 text-cyan-400 shrink-0" />
          <span>
            Diagnostic testing scheduled upon device arrival at our Bengaluru central testing hub.
          </span>
        </div>
      )}

      {/* Pickup & Payout Destination Block */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl space-y-2 text-xs backdrop-blur-xl">
          <h4 className="font-bold text-white pb-2 border-b border-slate-800 uppercase tracking-wider">
            Doorstep Collection Details
          </h4>
          <p className="font-semibold text-white">{addr.fullName}</p>
          <p className="text-slate-400">{addr.streetLine1}</p>
          <p className="text-slate-400">{addr.city}, {addr.state} - {addr.postalCode}</p>
          <p className="font-mono text-cyan-400 pt-1">{addr.phone}</p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl space-y-2 text-xs backdrop-blur-xl">
          <h4 className="font-bold text-white pb-2 border-b border-slate-800 uppercase tracking-wider">
            Payout Destination
          </h4>
          <div className="flex items-center gap-2 pt-1">
            <Banknote className="h-5 w-5 text-emerald-400" />
            <div>
              <span className="font-bold text-white">{tradeIn.payoutMethod}</span>
              {payout.upiId && (
                <span className="block font-mono text-emerald-400">{payout.upiId}</span>
              )}
            </div>
          </div>
          <p className="text-[11px] text-slate-400 pt-2">
            Payout is triggered automatically within 120 minutes of diagnostic approval.
          </p>
        </div>
      </div>
    </div>
  );
}
