'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/lib/cart-context';
import ConditionBadge from '@/components/ConditionBadge';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, ArrowRightLeft } from 'lucide-react';

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, subtotal, tradeInCredit } = useCart();

  const shippingFee = subtotal > 1000 || subtotal === 0 ? 0 : 99;
  const discount = Math.min(subtotal, tradeInCredit);
  const total = Math.max(0, subtotal - discount + shippingFee);

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center relative z-10">
        <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-indigo-950/80 border border-indigo-500/30 text-indigo-400 mb-4 shadow-glow">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-black text-white">Your shopping cart is empty</h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-sm">
          Browse our certified refurbished mobile phones and high-performance laptop accessories.
        </p>
        <Link
          href="/catalog"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3.5 text-xs font-bold text-white hover:shadow-glow transition-all"
        >
          Explore Catalog <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 relative z-10">
      <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Shopping Bag</h1>
          <p className="text-xs text-slate-400 mt-0.5">{items.length} unique items in your bag</p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-bold text-rose-400 hover:text-rose-300 transition-colors"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Items List */}
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div
              key={item.variantId}
              className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 shadow-lg backdrop-blur-xl hover:border-slate-700 transition-all"
            >
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-950 border border-slate-800">
                <Image src={item.image} alt={item.name} fill className="object-cover" />
              </div>

              <div className="flex-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                  <ConditionBadge condition={item.condition} />
                </div>
                <h3 className="text-sm font-bold text-white">{item.name}</h3>
                <p className="text-xs text-slate-400">{item.title}</p>
                <span className="mt-1 block text-base font-extrabold text-white">
                  ₹{item.price.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Quantity Adjuster */}
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-xl border border-slate-800 bg-slate-950/80 p-1">
                  <button
                    onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                    className="p-1 rounded text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-bold text-white">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                    className="p-1 rounded text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => removeItem(item.variantId)}
                  className="rounded-xl p-2 text-slate-400 hover:bg-rose-950/60 hover:text-rose-400 transition-colors"
                  title="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}

          {/* Trade-in Promo Callout */}
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-4 flex items-center justify-between backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-glow-emerald">
                <ArrowRightLeft className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Sell your old device for instant discount</h4>
                <p className="text-[11px] text-emerald-400/90">Apply your trade-in quote directly towards this cart.</p>
              </div>
            </div>
            <Link
              href="/sell"
              className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors shadow-sm"
            >
              Get Valuation
            </Link>
          </div>
        </div>

        {/* Order Summary Card */}
        <div className="lg:col-span-4">
          <div className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 shadow-2xl space-y-4 backdrop-blur-xl">
            <h3 className="text-base font-bold text-white pb-3 border-b border-slate-800">
              Order Summary
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span className="font-semibold text-white">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-400 font-bold">
                  <span>Trade-In Credit Applied</span>
                  <span>-₹{discount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-400">
                <span>Shipping</span>
                <span className="font-semibold text-white">
                  {shippingFee === 0 ? <span className="text-emerald-400 font-bold">FREE EXPRESS</span> : `₹${shippingFee}`}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-between items-baseline">
              <span className="text-sm font-bold text-slate-300">Total Due</span>
              <span className="text-2xl font-black text-white">
                ₹{total.toLocaleString('en-IN')}
              </span>
            </div>

            <Link
              href="/checkout"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3.5 text-xs font-bold text-white hover:shadow-glow transition-all"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>

            <div className="pt-2 flex items-center justify-center gap-2 text-[11px] font-medium text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Safe &amp; Secure 256-Bit SSL Checkout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
