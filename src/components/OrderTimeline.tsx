'use client';

import React from 'react';
import { CheckCircle2, Clock, Truck, Package, Home, Copy } from 'lucide-react';

interface OrderTimelineProps {
  status: string;
  trackingNumber?: string | null;
  courierPartner?: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  timeline?: any[];
}

const STEPS = [
  { key: 'CONFIRMED', label: 'Order Confirmed', icon: CheckCircle2 },
  { key: 'PROCESSING', label: 'Processing & IMEI Check', icon: Package },
  { key: 'SHIPPED', label: 'Dispatched', icon: Truck },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: Clock },
  { key: 'DELIVERED', label: 'Delivered', icon: Home },
];

export default function OrderTimeline({
  status,
  trackingNumber,
  courierPartner,
  timeline = [],
}: OrderTimelineProps) {
  const [copied, setCopied] = React.useState(false);

  const getStepIndex = (st: string) => {
    switch (st) {
      case 'PENDING_PAYMENT':
        return 0;
      case 'CONFIRMED':
        return 1;
      case 'PROCESSING':
        return 2;
      case 'SHIPPED':
        return 3;
      case 'OUT_FOR_DELIVERY':
        return 4;
      case 'DELIVERED':
        return 5;
      default:
        return 1;
    }
  };

  const currentStep = getStepIndex(status);

  const handleCopyTracking = () => {
    if (trackingNumber) {
      navigator.clipboard.writeText(trackingNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl backdrop-blur-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 gap-4">
        <div>
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Live Shipment Status</span>
          <h3 className="text-lg font-bold text-white mt-0.5">
            {status === 'DELIVERED' ? 'Delivered & Handed to Customer' : 'In Transit to Your Delivery Address'}
          </h3>
        </div>

        {trackingNumber && (
          <div className="flex items-center gap-2 rounded-xl bg-slate-950/80 border border-slate-800 px-3.5 py-2 text-xs font-medium text-slate-300">
            <span>{courierPartner || 'Courier'}:</span>
            <code className="font-mono font-bold text-cyan-400">{trackingNumber}</code>
            <button
              onClick={handleCopyTracking}
              className="ml-1 text-slate-400 hover:text-white"
              title="Copy tracking code"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            {copied && <span className="text-[10px] text-emerald-400 font-bold">Copied!</span>}
          </div>
        )}
      </div>

      {/* Visual Stepper */}
      <div className="py-8">
        <div className="relative flex justify-between">
          <div className="absolute top-1/2 left-0 right-0 h-1 -translate-y-1/2 bg-slate-800 -z-0" />

          <div
            className="absolute top-1/2 left-0 h-1 -translate-y-1/2 bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500 -z-0 shadow-glow"
            style={{
              width: `${Math.min(100, Math.max(0, ((currentStep - 1) / (STEPS.length - 1)) * 100))}%`,
            }}
          />

          {STEPS.map((step, index) => {
            const stepNum = index + 1;
            const isCompleted = stepNum < currentStep;
            const isCurrent = stepNum === currentStep;
            const Icon = step.icon;

            return (
              <div key={step.key} className="flex flex-col items-center relative z-10">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all ${
                    isCompleted
                      ? 'border-indigo-500 bg-indigo-600 text-white shadow-glow'
                      : isCurrent
                      ? 'border-cyan-400 bg-slate-900 text-cyan-400 ring-4 ring-cyan-500/20 shadow-glow-cyan'
                      : 'border-slate-700 bg-slate-950 text-slate-500'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span
                  className={`mt-2 text-center text-[11px] font-semibold max-w-[80px] sm:max-w-none ${
                    isCurrent ? 'text-cyan-400' : isCompleted ? 'text-white' : 'text-slate-500'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Checkpoint Logs */}
      {timeline && timeline.length > 0 && (
        <div className="mt-4 pt-6 border-t border-slate-800">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Milestone History</h4>
          <div className="space-y-4">
            {timeline.map((event, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div className="mt-1 h-2 w-2 rounded-full bg-cyan-400 ring-4 ring-cyan-500/20 shrink-0" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-white">{event.title}</p>
                  <span className="text-[10px] text-slate-400">
                    {new Date(event.timestamp).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
