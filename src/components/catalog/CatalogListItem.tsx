'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ConditionBadge from '../ConditionBadge';
import { ProductItem } from './types';

interface CatalogListItemProps {
  product: ProductItem;
  onAddToCart: (p: ProductItem, e: React.MouseEvent) => void;
  isAdded: boolean;
}

export default function CatalogListItem({
  product,
  onAddToCart,
  isAdded,
}: CatalogListItemProps) {
  const v = product.variants[0];
  const img = v?.images[0] || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80';

  return (
    <div className="group flex flex-col sm:flex-row items-center gap-5 rounded-2xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-xl p-4 shadow-lg transition-all hover:border-indigo-500/50 hover:shadow-glow">
      <Link href={`/catalog/${product.slug}`} className="relative h-36 w-full sm:w-44 shrink-0 rounded-xl overflow-hidden bg-slate-950">
        <Image src={img} alt={product.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
        <div className="absolute left-2 top-2">
          <ConditionBadge condition={v?.condition || ''} />
        </div>
      </Link>
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2 text-xs text-indigo-400 font-bold uppercase">
          <span>{product.brand?.name}</span>
          <span>•</span>
          <span className="text-slate-400">{product.category?.name}</span>
        </div>
        <Link href={`/catalog/${product.slug}`}>
          <h3 className="text-base font-bold text-white group-hover:text-indigo-400 transition-colors">{product.name}</h3>
        </Link>
        <p className="line-clamp-2 text-xs text-slate-400">{product.description}</p>
      </div>
      <div className="sm:text-right shrink-0 flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-800">
        <div>
          <div className="text-xl font-black text-white">₹{v?.price.toLocaleString('en-IN')}</div>
          {v?.compareAtPrice && <div className="text-xs text-slate-500 line-through">₹{v.compareAtPrice.toLocaleString('en-IN')}</div>}
        </div>
        <button
          onClick={(e) => onAddToCart(product, e)}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
            isAdded
              ? 'bg-emerald-500 text-white shadow-glow-emerald'
              : 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:shadow-glow'
          }`}
        >
          {isAdded ? 'Added!' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
