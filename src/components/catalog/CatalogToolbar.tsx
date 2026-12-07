'use client';

import React from 'react';
import { LayoutGrid, List, Search, X } from 'lucide-react';

interface CatalogToolbarProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'discount';
  setSortBy: (s: 'featured' | 'price-asc' | 'price-desc' | 'discount') => void;
  viewMode: 'grid' | 'list';
  setViewMode: (v: 'grid' | 'list') => void;
}

export default function CatalogToolbar({
  searchQuery,
  setSearchQuery,
  sortBy,
  setSortBy,
  viewMode,
  setViewMode,
}: CatalogToolbarProps) {
  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-xl p-4 sm:p-5 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
      {/* Live Search Input */}
      <div className="relative w-full md:w-80">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search within catalog..."
          className="w-full rounded-xl border border-slate-800 bg-slate-950/80 py-2 pl-9 pr-4 text-xs font-medium text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 shadow-inner"
        />
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-slate-400 hover:text-white">
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* View Switcher & Sorting */}
      <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
          <span>Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs font-semibold text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="featured">Featured / Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="discount">Biggest Discount</option>
          </select>
        </div>

        <div className="flex items-center rounded-xl border border-slate-800 bg-slate-950/80 p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`rounded-lg p-1.5 transition-all ${viewMode === 'grid' ? 'bg-indigo-600 text-white shadow-glow' : 'text-slate-400 hover:text-white'}`}
            title="Grid View"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`rounded-lg p-1.5 transition-all ${viewMode === 'list' ? 'bg-indigo-600 text-white shadow-glow' : 'text-slate-400 hover:text-white'}`}
            title="List View"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
