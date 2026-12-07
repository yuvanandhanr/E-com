import React from 'react';

interface ConditionBadgeProps {
  condition: string;
  className?: string;
}

export default function ConditionBadge({ condition, className = '' }: ConditionBadgeProps) {
  switch (condition) {
    case 'BRAND_NEW':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-950/80 backdrop-blur-md px-2.5 py-0.5 text-xs font-semibold text-emerald-400 border border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.25)] ${className}`}>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Brand New Sealed
        </span>
      );
    case 'OPEN_BOX':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-cyan-950/80 backdrop-blur-md px-2.5 py-0.5 text-xs font-semibold text-cyan-400 border border-cyan-500/30 shadow-[0_0_12px_rgba(6,182,212,0.25)] ${className}`}>
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
          Open Box (Like New)
        </span>
      );
    case 'REFURBISHED_EXCELLENT':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-indigo-950/80 backdrop-blur-md px-2.5 py-0.5 text-xs font-semibold text-indigo-400 border border-indigo-500/30 shadow-[0_0_12px_rgba(99,102,241,0.25)] ${className}`}>
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
          Certified Refurbished (Grade A)
        </span>
      );
    case 'REFURBISHED_GOOD':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-amber-950/80 backdrop-blur-md px-2.5 py-0.5 text-xs font-semibold text-amber-400 border border-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.25)] ${className}`}>
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          Refurbished (Grade B)
        </span>
      );
    case 'REFURBISHED_FAIR':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-slate-900/80 backdrop-blur-md px-2.5 py-0.5 text-xs font-semibold text-slate-300 border border-slate-700/50 ${className}`}>
          Refurbished (Fair / Budget)
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center rounded-full bg-slate-800/80 px-2.5 py-0.5 text-xs font-medium text-slate-300 border border-slate-700/50 ${className}`}>
          {condition.replace(/_/g, ' ')}
        </span>
      );
  }
}
