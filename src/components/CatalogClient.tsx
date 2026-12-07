'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, Eye, ShoppingCart, Check } from 'lucide-react';
import ConditionBadge from './ConditionBadge';
import WishlistButton from './WishlistButton';
import { useCart } from '@/lib/cart-context';
import { ProductItem } from './catalog/types';
import CatalogToolbar from './catalog/CatalogToolbar';
import CatalogSidebar from './catalog/CatalogSidebar';
import CatalogQuickViewModal from './catalog/CatalogQuickViewModal';
import CatalogListItem from './catalog/CatalogListItem';

interface CatalogClientProps {
  initialProducts: ProductItem[];
  categories: Array<{ id: string; name: string; slug: string }>;
  brands: Array<{ id: string; name: string; slug: string }>;
  selectedCategory?: string;
  selectedBrand?: string;
  selectedCondition?: string;
}

export default function CatalogClient({
  initialProducts,
  categories,
  brands,
  selectedCategory = '',
  selectedBrand = '',
  selectedCondition = '',
}: CatalogClientProps) {
  const { addItem } = useCart();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(selectedCategory);
  const [activeBrand, setActiveBrand] = useState(selectedBrand);
  const [activeCondition, setActiveCondition] = useState(selectedCondition);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'discount'>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(200000);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductItem | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    return initialProducts
      .filter((p) => {
        const v = p.variants[0];
        if (!v) return false;
        if (activeCategory && p.category?.slug !== activeCategory) return false;
        if (activeBrand && p.brand?.slug !== activeBrand) return false;
        if (activeCondition && v.condition !== activeCondition) return false;
        if (onlyInStock && v.stock <= 0) return false;
        if (v.price > maxPrice) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchDesc = p.description.toLowerCase().includes(q);
          const matchBrand = p.brand?.name.toLowerCase().includes(q);
          if (!matchName && !matchDesc && !matchBrand) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const va = a.variants[0]?.price || 0;
        const vb = b.variants[0]?.price || 0;
        if (sortBy === 'price-asc') return va - vb;
        if (sortBy === 'price-desc') return vb - va;
        if (sortBy === 'discount') {
          const da = (a.variants[0]?.compareAtPrice || va) - va;
          const db = (b.variants[0]?.compareAtPrice || vb) - vb;
          return db - da;
        }
        return 0;
      });
  }, [initialProducts, activeCategory, activeBrand, activeCondition, maxPrice, onlyInStock, searchQuery, sortBy]);

  const handleAddToCart = (product: ProductItem, e: React.MouseEvent) => {
    e.preventDefault();
    const v = product.variants[0];
    if (!v) return;
    addItem({
      variantId: v.id,
      productId: product.id,
      name: product.name,
      title: v.title,
      price: v.price,
      compareAtPrice: v.compareAtPrice || undefined,
      condition: v.condition,
      image: v.images[0] || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80',
      quantity: 1,
    });
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1800);
  };

  const resetFilters = () => {
    setActiveCategory('');
    setActiveBrand('');
    setActiveCondition('');
    setSearchQuery('');
    setMaxPrice(200000);
    setOnlyInStock(false);
  };

  const hasActiveFilters = Boolean(
    activeCategory || activeBrand || activeCondition || searchQuery || onlyInStock || maxPrice < 200000
  );

  return (
    <div className="space-y-8">
      <CatalogToolbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        sortBy={sortBy}
        setSortBy={setSortBy}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <CatalogSidebar
          categories={categories}
          brands={brands}
          totalProductsCount={initialProducts.length}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          activeBrand={activeBrand}
          setActiveBrand={setActiveBrand}
          activeCondition={activeCondition}
          setActiveCondition={setActiveCondition}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          onlyInStock={onlyInStock}
          setOnlyInStock={setOnlyInStock}
          onReset={resetFilters}
          hasActiveFilters={hasActiveFilters}
        />

        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Showing <strong className="text-white font-bold">{filteredProducts.length}</strong> certified products</span>
            <span className="text-emerald-400 flex items-center gap-1 font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Pricing Active
            </span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-3xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-xl p-12 text-center shadow-xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-950/80 border border-indigo-500/30 text-indigo-400 mb-4 shadow-glow">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">No products found</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No items match your active filters. Try lowering your price or clearing filters.
              </p>
              <button
                onClick={resetFilters}
                className="mt-5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-5 py-2.5 text-xs font-bold text-white hover:shadow-glow transition-all"
              >
                Reset All Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((p) => {
                const v = p.variants[0];
                const img = v?.images[0] || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80';
                const discount = v?.compareAtPrice ? Math.round(((v.compareAtPrice - v.price) / v.compareAtPrice) * 100) : 0;
                return (
                  <div
                    key={p.id}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-xl shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-500/50 hover:shadow-[0_12px_35px_-5px_rgba(99,102,241,0.25)]"
                  >
                    <Link href={`/catalog/${p.slug}`} className="relative block h-52 w-full overflow-hidden bg-slate-950">
                      <Image
                        src={img}
                        alt={p.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent pointer-events-none" />
                      <div className="absolute left-3 top-3 z-10">
                        <ConditionBadge condition={v.condition} />
                      </div>
                      <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
                        {discount > 0 && (
                          <span className="rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
                            -{discount}%
                          </span>
                        )}
                        <div className="p-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-slate-700/60">
                          <WishlistButton productId={p.id} />
                        </div>
                      </div>
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="mb-1 flex items-center justify-between text-[11px] font-semibold uppercase text-slate-400">
                        <span className="text-indigo-400">{p.brand?.name || 'Nexus'}</span>
                        <span className="text-slate-500">{p.category?.name}</span>
                      </div>
                      <Link href={`/catalog/${p.slug}`}>
                        <h3 className="line-clamp-1 text-base font-bold text-white group-hover:text-indigo-400 transition-colors">
                          {p.name}
                        </h3>
                      </Link>
                      <p className="mt-1 line-clamp-1 text-xs text-slate-400">{v.title}</p>

                      <div className="mt-auto pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-xl font-extrabold text-white">₹{v.price.toLocaleString('en-IN')}</span>
                          {v.compareAtPrice && (
                            <span className="ml-2 text-xs text-slate-500 line-through">₹{v.compareAtPrice.toLocaleString('en-IN')}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setQuickViewProduct(p)}
                            className="p-2 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700 transition-all"
                            title="Quick View"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={(e) => handleAddToCart(p, e)}
                            className={`flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                              addedId === p.id
                                ? 'bg-emerald-500 text-white shadow-glow-emerald'
                                : 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:shadow-glow active:scale-95'
                            }`}
                          >
                            {addedId === p.id ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProducts.map((p) => (
                <CatalogListItem
                  key={p.id}
                  product={p}
                  onAddToCart={handleAddToCart}
                  isAdded={addedId === p.id}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <CatalogQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
        isAdded={Boolean(quickViewProduct && addedId === quickViewProduct.id)}
      />
    </div>
  );
}
