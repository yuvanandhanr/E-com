'use client';

import React from 'react';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';

interface CatalogSidebarProps {
  categories: Array<{ id: string; name: string; slug: string }>;
  brands: Array<{ id: string; name: string; slug: string }>;
  totalProductsCount: number;
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
  activeBrand: string;
  setActiveBrand: (brand: string) => void;
  activeCondition: string;
  setActiveCondition: (cond: string) => void;
  maxPrice: number;
  setMaxPrice: (price: number) => void;
  onlyInStock: boolean;
  setOnlyInStock: (inStock: boolean) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

export default function CatalogSidebar({
  categories,
  brands,
  totalProductsCount,
  activeCategory,
  setActiveCategory,
  activeBrand,
  setActiveBrand,
  activeCondition,
  setActiveCondition,
  maxPrice,
  setMaxPrice,
  onlyInStock,
  setOnlyInStock,
  onReset,
  hasActiveFilters,
}: CatalogSidebarProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-xl p-5 shadow-xl space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-200">
            <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-400" />
            Refine Selection
          </span>
          {hasActiveFilters && (
            <button
              onClick={onReset}
              className="flex items-center gap-1 text-[11px] font-bold text-rose-400 hover:text-rose-300 transition-colors"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          )}
        </div>

        {/* Categories */}
        <div>
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Category</h4>
          <div className="space-y-1">
            <button
              onClick={() => setActiveCategory('')}
              className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                !activeCategory
                  ? 'bg-indigo-600/20 text-indigo-400 font-bold border border-indigo-500/30'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              All Categories ({totalProductsCount})
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.slug)}
                className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                  activeCategory === c.slug
                    ? 'bg-indigo-600/20 text-indigo-400 font-bold border border-indigo-500/30'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Condition */}
        <div>
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Device Condition</h4>
          <div className="space-y-1">
            {[
              { key: '', label: 'All Conditions' },
              { key: 'BRAND_NEW', label: 'Brand New (Sealed)' },
              { key: 'OPEN_BOX', label: 'Open Box (Like New)' },
              { key: 'REFURBISHED_EXCELLENT', label: 'Refurbished (Grade A)' },
              { key: 'REFURBISHED_GOOD', label: 'Refurbished (Grade B)' },
            ].map((cond) => (
              <button
                key={cond.key}
                onClick={() => setActiveCondition(cond.key)}
                className={`w-full text-left rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                  activeCondition === cond.key
                    ? 'bg-indigo-600/20 text-indigo-400 font-bold border border-indigo-500/30'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                {cond.label}
              </button>
            ))}
          </div>
        </div>

        {/* Brands Chips */}
        <div>
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Brand</h4>
          <div className="flex flex-wrap gap-1.5">
            {brands.map((b) => (
              <button
                key={b.id}
                onClick={() => setActiveBrand(activeBrand === b.slug ? '' : b.slug)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  activeBrand === b.slug
                    ? 'border-indigo-500 bg-indigo-600 text-white shadow-glow'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-white'
                }`}
              >
                {b.name}
              </button>
            ))}
          </div>
        </div>

        {/* Price Slider */}
        <div>
          <div className="flex items-center justify-between text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
            <span>Max Price</span>
            <span className="text-indigo-400 font-extrabold">₹{maxPrice.toLocaleString('en-IN')}</span>
          </div>
          <input
            type="range"
            min="500"
            max="200000"
            step="500"
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-indigo-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
          />
        </div>

        {/* In Stock Toggle */}
        <label className="flex items-center gap-2 cursor-pointer pt-2 border-t border-slate-800 text-xs font-medium text-slate-300">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => setOnlyInStock(e.target.checked)}
            className="rounded border-slate-800 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
          />
          <span>In-Stock Items Only</span>
        </label>
      </div>
    </div>
  );
}
