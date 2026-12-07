'use client';

import React from 'react';
import { Tag, ShieldCheck, ArrowRight } from 'lucide-react';
import { CartItem } from '@/lib/cart-context';

interface CheckoutSummaryProps {
  items: CartItem[];
  subtotal: number;
  tradeInDiscount: number;
  couponDiscount: number;
  total: number;
  couponCode: string;
  setCouponCode: (val: string) => void;
  couponLoading: boolean;
  couponMessage: string | null;
  onApplyCoupon: () => void;
  loading: boolean;
}

export default function CheckoutSummary({
  items,
  subtotal,
  tradeInDiscount,
  couponDiscount,
  total,
  couponCode,
  setCouponCode,
  couponLoading,
  couponMessage,
  onApplyCoupon,
  loading,
}: CheckoutSummaryProps) {
  return (
    <div className="space-y-4">
      {/* Coupon box */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl backdrop-blur-xl space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 uppercase tracking-wider">
          <Tag className="h-4 w-4 text-indigo-400" />
          <span>Promo Voucher</span>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            placeholder="e.g. WELCOME10"
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs font-mono uppercase text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="button"
            onClick={onApplyCoupon}
            disabled={couponLoading || !couponCode.trim()}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500 transition-colors disabled:opacity-50"
          >
            {couponLoading ? '...' : 'Apply'}
          </button>
        </div>
        {couponMessage && (
          <p className={`text-[11px] font-medium ${couponDiscount > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {couponMessage}
          </p>
        )}
      </div>

      {/* Summary card */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl backdrop-blur-xl space-y-4">
        <h3 className="text-sm font-bold text-white pb-2 border-b border-slate-800">Order Summary</h3>
        <div className="divide-y divide-slate-800 text-xs">
          {items.map((i) => (
            <div key={i.variantId} className="py-2.5 flex justify-between">
              <span className="font-medium text-slate-300 line-clamp-1">{i.name} (x{i.quantity})</span>
              <span className="font-bold text-white">₹{(i.price * i.quantity).toLocaleString('en-IN')}</span>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-slate-800 space-y-2 text-xs">
          <div className="flex justify-between text-slate-400">
            <span>Subtotal</span>
            <span className="font-semibold text-white">₹{subtotal.toLocaleString('en-IN')}</span>
          </div>
          {tradeInDiscount > 0 && (
            <div className="flex justify-between text-emerald-400 font-semibold">
              <span>Trade-In Credit</span>
              <span>-₹{tradeInDiscount.toLocaleString('en-IN')}</span>
            </div>
          )}
          {couponDiscount > 0 && (
            <div className="flex justify-between text-indigo-400 font-semibold">
              <span>Promo Discount</span>
              <span>-₹{couponDiscount.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-400">
            <span>Express Shipping</span>
            <span className="font-bold text-emerald-400">FREE</span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800 flex justify-between items-baseline">
          <span className="text-sm font-bold text-slate-300">Total</span>
          <span className="text-2xl font-black text-white">₹{total.toLocaleString('en-IN')}</span>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3.5 text-xs font-bold text-white shadow-glow hover:brightness-110 active:scale-95 transition-all disabled:opacity-50"
        >
          {loading ? 'Processing Order...' : `Pay ₹${total.toLocaleString('en-IN')} & Confirm`}
          <ArrowRight className="h-4 w-4" />
        </button>
        <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          <span>256-Bit Encrypted Nexus Checkout</span>
        </div>
      </div>
    </div>
  );
}
