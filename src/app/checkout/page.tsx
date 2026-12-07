'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/lib/cart-context';
import { CreditCard, Banknote, QrCode, Lock } from 'lucide-react';
import Link from 'next/link';
import CheckoutSummary from '@/components/checkout/CheckoutSummary';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, tradeInCredit, clearCart } = useCart();

  const [address, setAddress] = useState({
    fullName: 'John Doe',
    phone: '+91 9812345678',
    streetLine1: '42 Cyber City, Tech Park Phase 2',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560100',
  });

  const [paymentMethod, setPaymentMethod] = useState<'CARD' | 'UPI' | 'COD'>('UPI');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const shippingFee = subtotal > 1000 ? 0 : 99;
  const tradeInDiscount = Math.min(subtotal, tradeInCredit);
  const totalDiscount = tradeInDiscount + couponDiscount;
  const total = Math.max(0, subtotal - totalDiscount + shippingFee);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponMessage(null);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode, subtotal, shippingFee }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setCouponDiscount(data.discountAmount);
        setCouponMessage(data.message);
      } else {
        setCouponDiscount(0);
        setCouponMessage(data.message || 'Invalid coupon code');
      }
    } catch {
      setCouponMessage('Error applying promo code');
    } finally {
      setCouponLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center text-center p-6">
        <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-4 shadow-glow">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-white">Your cart is empty</h2>
        <p className="text-xs text-slate-400 mt-1">Please add items before proceeding to checkout.</p>
        <Link
          href="/catalog"
          className="mt-5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-2.5 text-xs font-bold text-white shadow-glow hover:brightness-110 transition-all"
        >
          Browse Refurbished Gear
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const payload = {
        items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        shippingAddress: address,
        paymentMethod,
        discountAmount: totalDiscount,
      };
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to place order');
      clearCart();
      router.push(`/orders/${data.order.orderNumber}`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 relative z-10 transition-all duration-300"
    >
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Checkout & Instant Dispatch</h1>
        <p className="text-xs text-slate-400 mt-1">
          Fast express courier with complimentary 6-month certified hardware warranty.
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 rounded-2xl bg-rose-950/50 border border-rose-500/40 p-4 text-xs font-semibold text-rose-300">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-5">
          {/* Address Section */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl backdrop-blur-xl space-y-4">
            <h3 className="text-sm font-bold text-white pb-2 border-b border-slate-800 flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400 text-xs">1</span>
              <span>Delivery Address</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Mobile Phone</label>
                <input
                  type="tel"
                  required
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-300 mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  value={address.streetLine1}
                  onChange={(e) => setAddress({ ...address, streetLine1: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">City</label>
                <input
                  type="text"
                  required
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">PIN Code</label>
                <input
                  type="text"
                  required
                  value={address.postalCode}
                  onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Section */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl backdrop-blur-xl space-y-4">
            <h3 className="text-sm font-bold text-white pb-2 border-b border-slate-800 flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400 text-xs">2</span>
              <span>Payment Mode</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'UPI', label: 'UPI / QR (Instant)', icon: QrCode },
                { id: 'CARD', label: 'Credit / Debit Card', icon: CreditCard },
                { id: 'COD', label: 'Cash on Delivery', icon: Banknote },
              ].map((m) => {
                const Icon = m.icon;
                const isSelected = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as any)}
                    className={`flex flex-col items-center justify-center rounded-2xl border p-4 text-center transition-all ${isSelected
                      ? 'border-indigo-500 bg-indigo-950/50 text-indigo-300 shadow-glow ring-1 ring-indigo-500/40'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                  >
                    <Icon className={`h-6 w-6 mb-1.5 ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`} />
                    <span className="text-xs font-bold">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar Summary */}
        <div className="lg:col-span-4">
          <CheckoutSummary
            items={items}
            subtotal={subtotal}
            tradeInDiscount={tradeInDiscount}
            couponDiscount={couponDiscount}
            total={total}
            couponCode={couponCode}
            setCouponCode={setCouponCode}
            couponLoading={couponLoading}
            couponMessage={couponMessage}
            onApplyCoupon={handleApplyCoupon}
            loading={loading}
          />
        </div>
      </form>
    </div>
  );
}
