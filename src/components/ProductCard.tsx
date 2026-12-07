'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Check, ShieldCheck, Zap } from 'lucide-react';
import ConditionBadge from './ConditionBadge';
import { useCart } from '@/lib/cart-context';
import WishlistButton from './WishlistButton';

export interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    description: string;
    compatibility?: string[];
    brand?: { name: string };
    category?: { name: string };
    variants: Array<{
      id: string;
      title: string;
      condition: string;
      price: number;
      compareAtPrice?: number | null;
      images: string[];
      stock: number;
    }>;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [added, setAdded] = React.useState(false);

  const mainVariant = product.variants[0];
  if (!mainVariant) return null;

  const displayImage = mainVariant.images[0] || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80';
  const discountPercent = mainVariant.compareAtPrice
    ? Math.round(((mainVariant.compareAtPrice - mainVariant.price) / mainVariant.compareAtPrice) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      variantId: mainVariant.id,
      productId: product.id,
      name: product.name,
      title: mainVariant.title,
      price: mainVariant.price,
      compareAtPrice: mainVariant.compareAtPrice || undefined,
      condition: mainVariant.condition,
      image: displayImage,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-xl shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-500/50 hover:shadow-[0_12px_35px_-5px_rgba(99,102,241,0.25)]">
      {/* Top Media Container */}
      <Link href={`/catalog/${product.slug}`} className="relative block h-56 w-full overflow-hidden bg-slate-950/80">
        <Image
          src={displayImage}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 opacity-90 group-hover:opacity-100"
        />

        {/* Ambient Overlay for dark theme contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent pointer-events-none" />

        {/* Condition Badge on Top-Left */}
        <div className="absolute left-3 top-3 z-10">
          <ConditionBadge condition={mainVariant.condition} />
        </div>

        {/* Wishlist Button on Top-Right */}
        <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
          {discountPercent > 0 && (
            <span className="rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-2 py-0.5 text-[11px] font-bold text-white shadow-md animate-pulse">
              -{discountPercent}%
            </span>
          )}
          <div className="p-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-slate-700/60 shadow-md">
            <WishlistButton productId={product.id} />
          </div>
        </div>
      </Link>

      {/* Product Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <span className="text-indigo-400 font-bold">{product.brand?.name || 'Nexus'}</span>
          <span className="text-slate-500">{product.category?.name}</span>
        </div>

        <Link href={`/catalog/${product.slug}`}>
          <h3 className="line-clamp-1 text-base font-bold text-white group-hover:text-indigo-400 transition-colors">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 line-clamp-1 text-xs text-slate-400">{mainVariant.title}</p>

        {/* Compatibility Pills */}
        {product.compatibility && product.compatibility.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {product.compatibility.slice(0, 2).map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-1 rounded-md bg-slate-800/80 border border-slate-700/50 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                <Zap className="h-2.5 w-2.5 text-cyan-400" />
                {item}
              </span>
            ))}
          </div>
        )}

        {/* Warranty & In-Stock Indicator */}
        <div className="mt-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
            <ShieldCheck className="h-4 w-4" />
            <span>6-Mo Warranty</span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            In Stock
          </span>
        </div>

        {/* Price & Action */}
        <div className="mt-auto pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold text-white tracking-tight">
                ₹{mainVariant.price.toLocaleString('en-IN')}
              </span>
              {mainVariant.compareAtPrice && (
                <span className="text-xs text-slate-500 line-through">
                  ₹{mainVariant.compareAtPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={mainVariant.stock <= 0}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold shadow-md transition-all duration-200 ${added
              ? 'bg-emerald-500 text-white shadow-glow-emerald scale-95'
              : 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:from-indigo-400 hover:to-violet-500 hover:shadow-glow active:scale-95'
              }`}
          >
            {added ? (
              <>
                <Check className="h-4 w-4 stroke-[2.5]" />
                Added
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
