'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { X, ShoppingCart, Check, ShieldCheck } from 'lucide-react';
import ConditionBadge from '../ConditionBadge';
import { ProductItem } from './types';

interface CatalogQuickViewModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToCart: (p: ProductItem, e: React.MouseEvent) => void;
  isAdded: boolean;
}

export default function CatalogQuickViewModal({
  product,
  onClose,
  onAddToCart,
  isAdded,
}: CatalogQuickViewModalProps) {
  if (!product) return null;
  const v = product.variants[0];
  const img = v?.images[0] || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-3xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-2xl space-y-6">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800/80 hover:bg-slate-700 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
          <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
            <Image src={img} alt={product.name} fill className="object-cover" />
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <ConditionBadge condition={v?.condition || ''} />
              <span className="text-xs text-indigo-400 font-bold">{product.brand?.name}</span>
            </div>

            <h3 className="text-lg sm:text-xl font-black text-white">{product.name}</h3>
            <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">{product.description}</p>

            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
              <ShieldCheck className="h-4 w-4" />
              <span>32-Point Inspected • 6-Month Warranty</span>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-black text-white">₹{v?.price.toLocaleString('en-IN')}</span>
              {v?.compareAtPrice && (
                <span className="text-xs text-slate-500 line-through">₹{v.compareAtPrice.toLocaleString('en-IN')}</span>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <Link
                href={`/catalog/${product.slug}`}
                className="flex-1 text-center rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 text-xs font-bold text-white hover:bg-slate-700 transition-colors"
              >
                Full Specs
              </Link>
              <button
                onClick={(e) => onAddToCart(product, e)}
                className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-all ${
                  isAdded
                    ? 'bg-emerald-500 text-white shadow-glow-emerald'
                    : 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:shadow-glow'
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="h-4 w-4 stroke-[2.5]" /> Added
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" /> Add to Cart
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
