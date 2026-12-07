'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Check, Zap, Truck, ArrowRightLeft, ShieldCheck } from 'lucide-react';
import ConditionBadge from '@/components/ConditionBadge';
import { useCart } from '@/lib/cart-context';
import WishlistButton from '@/components/WishlistButton';
import { ProductReviews } from '@/components/ProductReviews';

export interface ProductDetailProps {
  product: {
    id: string;
    name: string;
    slug: string;
    description: string;
    compatibility: string[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    baseSpecs: any;
    brand: { name: string };
    category: { name: string; slug: string };
    variants: Array<{
      id: string;
      sku: string;
      title: string;
      condition: string;
      price: number;
      compareAtPrice?: number | null;
      stock: number;
      images: string[];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      attributes: any;
    }>;
  };
}

export default function ProductDetailClient({ product }: ProductDetailProps) {
  const { addItem } = useCart();
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [added, setAdded] = useState(false);

  const currentVariant = product.variants[selectedVariantIndex] || product.variants[0];
  const [selectedImage, setSelectedImage] = useState(
    currentVariant.images[0] || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80'
  );

  const discountPercent = currentVariant.compareAtPrice
    ? Math.round(((currentVariant.compareAtPrice - currentVariant.price) / currentVariant.compareAtPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    addItem({
      variantId: currentVariant.id,
      productId: product.id,
      name: product.name,
      title: currentVariant.title,
      price: currentVariant.price,
      compareAtPrice: currentVariant.compareAtPrice || undefined,
      condition: currentVariant.condition,
      image: currentVariant.images[0] || selectedImage,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 relative z-10">
      {/* Breadcrumb & Wishlist Action */}
      <div className="mb-6 flex items-center justify-between">
        <nav className="flex items-center gap-2 text-xs font-medium text-slate-400">
          <Link href="/" className="hover:text-cyan-400 transition-colors">Home</Link>
          <span>/</span>
          <Link href="/catalog" className="hover:text-cyan-400 transition-colors">Catalog</Link>
          <span>/</span>
          <Link href={`/catalog?category=${product.category.slug}`} className="hover:text-cyan-400 transition-colors">
            {product.category.name}
          </Link>
          <span>/</span>
          <span className="text-white font-bold">{product.name}</span>
        </nav>
        <div className="p-1.5 rounded-full bg-slate-900/80 border border-slate-800 shadow-md">
          <WishlistButton productId={product.id} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Gallery & Compatibility */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative h-96 sm:h-[460px] w-full overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-950 shadow-2xl">
            <Image src={selectedImage} alt={product.name} fill className="object-cover" priority />
            <div className="absolute top-4 left-4 z-10">
              <ConditionBadge condition={currentVariant.condition} />
            </div>
            {discountPercent > 0 && (
              <div className="absolute top-4 right-4 z-10 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-3.5 py-1 text-xs font-extrabold text-white shadow-glow">
                Save {discountPercent}% OFF
              </div>
            )}
          </div>

          {currentVariant.images.length > 1 && (
            <div className="flex gap-3">
              {currentVariant.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`relative h-20 w-20 overflow-hidden rounded-2xl border-2 transition-all ${
                    selectedImage === img
                      ? 'border-indigo-500 shadow-glow opacity-100 scale-105'
                      : 'border-slate-800 bg-slate-950 opacity-60 hover:opacity-100'
                  }`}
                >
                  <Image src={img} alt={`Thumb ${idx}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}

          {product.compatibility && product.compatibility.length > 0 && (
            <div className="rounded-2xl border border-cyan-500/30 bg-cyan-950/30 p-4 space-y-2 backdrop-blur-md">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
                <Zap className="h-4 w-4 text-cyan-400" />
                <span>Verified Hardware Compatibility</span>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {product.compatibility.map((c, i) => (
                  <span key={i} className="rounded-lg bg-slate-900/80 border border-cyan-500/30 px-2.5 py-1 text-[11px] font-semibold text-cyan-200">
                    ⚡ {c}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Buying Actions & Variants */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">{product.brand.name}</span>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">{product.name}</h1>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">{product.description}</p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Choose Variant / Condition</label>
            <div className="space-y-2">
              {product.variants.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setSelectedVariantIndex(idx);
                    if (v.images[0]) setSelectedImage(v.images[0]);
                  }}
                  className={`w-full rounded-2xl border p-3.5 text-left transition-all ${
                    selectedVariantIndex === idx
                      ? 'border-indigo-500 bg-indigo-950/40 shadow-glow ring-1 ring-indigo-500/50'
                      : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-white">{v.title}</span>
                      <div className="mt-1 flex items-center gap-2">
                        <ConditionBadge condition={v.condition} />
                      </div>
                    </div>
                    <span className="text-sm font-extrabold text-white">₹{v.price.toLocaleString('en-IN')}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Pricing Box */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 text-white shadow-2xl backdrop-blur-xl space-y-4">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-xs text-slate-400 font-medium">Final Price (Incl. GST)</span>
                <div className="text-3xl font-black text-white tracking-tight">₹{currentVariant.price.toLocaleString('en-IN')}</div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-500/30">
                <Truck className="h-4 w-4" />
                <span>Free Express Shipping</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={currentVariant.stock <= 0}
                className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold shadow-md transition-all ${
                  added
                    ? 'bg-emerald-500 text-white shadow-glow-emerald'
                    : 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:shadow-glow active:scale-95'
                }`}
              >
                {added ? <><Check className="h-4 w-4" /> Added to Cart</> : <><ShoppingCart className="h-4 w-4" /> Add to Cart</>}
              </button>
              <Link
                href="/cart"
                onClick={handleAddToCart}
                className="flex items-center justify-center rounded-xl bg-white px-5 py-3 text-xs font-extrabold text-slate-950 hover:bg-slate-200 transition-colors shadow-md"
              >
                Buy Now
              </Link>
            </div>
          </div>

          {/* Trade-in Exchange CTA */}
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-4 flex items-center justify-between backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-glow-emerald">
                <ArrowRightLeft className="h-4 w-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Exchange Old Device</h4>
                <p className="text-[11px] text-emerald-400/90">Get up to ₹88,000 instant buyback quote.</p>
              </div>
            </div>
            <Link href="/sell" className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors shadow-sm">
              Value &rarr;
            </Link>
          </div>

          {/* Specs */}
          {product.baseSpecs && Object.keys(product.baseSpecs).length > 0 && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-xl space-y-3 backdrop-blur-xl">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Specifications</h3>
              <dl className="divide-y divide-slate-800 text-xs">
                {Object.entries(product.baseSpecs).map(([key, val]) => (
                  <div key={key} className="py-2 flex justify-between">
                    <dt className="text-slate-400 capitalize">{key.replace(/([A-Z])/g, ' $1')}</dt>
                    <dd className="font-semibold text-white">{String(val)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Customer Reviews Section */}
      <ProductReviews productId={product.id} productTitle={product.name} />
    </div>
  );
}
