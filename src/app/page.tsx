import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import prisma from '@/lib/prisma';
import ProductCard from '@/components/ProductCard';
import { ArrowRight, ShieldCheck, RefreshCw, CheckCircle, Laptop, Sparkles, ChevronRight, Zap } from 'lucide-react';

export const dynamic = 'force-dynamic';

async function getHomePageData() {
  const [featuredProducts, categories] = await Promise.all([
    prisma.product.findMany({
      where: { isFeatured: true },
      include: {
        category: true,
        brand: true,
        variants: true,
      },
      take: 6,
    }),
    prisma.category.findMany(),
  ]);

  return { featuredProducts, categories };
}

export default async function HomePage() {
  const { featuredProducts, categories } = await getHomePageData();

  return (
    <div className="flex flex-col gap-16 pb-20 relative z-10">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo-950/70 border border-indigo-500/30 px-3.5 py-1 text-xs font-bold text-indigo-300 shadow-glow">
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                <span>Next-Gen Circular Tech Platform</span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.08] text-white">
                Buy Verified Tech. <br />
                <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
                  Sell Old Devices for Instant Cash.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                Shop certified refurbished flagship mobiles, 140W GaN chargers, and 4K docks backed by a 6-month warranty. Or trade in your used gear with doorstep pickup &amp; instant bank transfer.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/catalog"
                  className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-600 to-indigo-600 px-6 py-3.5 text-sm font-bold text-white hover:shadow-glow-lg transition-all"
                >
                  Explore Catalog
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/sell"
                  className="flex items-center gap-2 rounded-2xl bg-slate-900/80 border border-slate-700/80 px-6 py-3.5 text-sm font-bold text-emerald-400 hover:border-emerald-500/50 hover:shadow-glow-emerald transition-all"
                >
                  <RefreshCw className="h-4 w-4 text-emerald-400" />
                  Instant Sell Valuation
                </Link>
              </div>

              {/* Trust Micro-Metrics */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-800/80 text-xs">
                <div>
                  <span className="block text-2xl font-black text-white">32-Point</span>
                  <span className="text-slate-400">Diagnostic Inspection</span>
                </div>
                <div>
                  <span className="block text-2xl font-black text-emerald-400">₹4.2 Cr+</span>
                  <span className="text-slate-400">Instant Buyback Paid</span>
                </div>
                <div>
                  <span className="block text-2xl font-black text-cyan-400">6 Months</span>
                  <span className="text-slate-400">Standard Warranty</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Quick Valuation Box */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl space-y-5 hover:border-indigo-500/40 transition-all">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-glow-emerald">
                      <RefreshCw className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">Quick Sell Estimator</h3>
                      <p className="text-[11px] text-slate-400">Doorstep pickup &amp; instant payment</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                    Live Rates
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">Select Brand</label>
                    <div className="grid grid-cols-3 gap-2 text-xs font-bold text-center">
                      <span className="rounded-xl border border-indigo-500 bg-indigo-500/20 py-2.5 text-indigo-300 shadow-glow">
                        Apple
                      </span>
                      <span className="rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 text-slate-400">
                        Samsung
                      </span>
                      <span className="rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 text-slate-400">
                        Google
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-950/80 p-4 border border-slate-800/80 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">iPhone 13 (128GB, Flawless)</span>
                      <span className="font-extrabold text-emerald-400">Up to ₹36,000</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">MacBook Pro M2 (16GB, Flawless)</span>
                      <span className="font-extrabold text-emerald-400">Up to ₹95,000</span>
                    </div>
                  </div>

                  <Link
                    href="/sell"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition-all shadow-glow-emerald"
                  >
                    Start Device Evaluation
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Categories Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Curated Hardware</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">Shop by Category</h2>
          </div>
          <Link href="/catalog" className="text-xs font-bold text-cyan-400 hover:underline flex items-center gap-1">
            Browse All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/catalog?category=${cat.slug}`}
              className="group relative flex flex-col items-center overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 text-center backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-cyan-500/50 hover:shadow-glow-cyan"
            >
              <div className="relative mb-3 h-20 w-20 overflow-hidden rounded-xl bg-slate-950/80 border border-slate-800">
                {cat.imageUrl ? (
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-110 opacity-90 group-hover:opacity-100"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-indigo-950/60 text-cyan-400">
                    <Laptop className="h-8 w-8" />
                  </div>
                )}
              </div>
              <h3 className="text-xs font-bold text-slate-200 group-hover:text-cyan-400 transition-colors">
                {cat.name}
              </h3>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured & Certified Deals */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Handpicked Quality</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">Trending Certified Devices</h2>
          </div>
          <Link href="/catalog" className="text-xs font-bold text-cyan-400 hover:underline flex items-center gap-1">
            View All ({featuredProducts.length}) <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      </section>

      {/* 4. The Circular Tech Guarantee */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-900/60 p-8 sm:p-12 backdrop-blur-xl relative shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Circular Electronics Standard
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                Every Device Meets 32 Strict Diagnostic Checkpoints.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Before any smartphone or accessory is listed on NexusGadgets, our certified technicians run exhaustive battery health tests, component stress checks, display uniformity tests, and ultrasonic sanitization.
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Min 85% Battery Health</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>NIST 800-88 Data Sanitized</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Original OEM Parts Tested</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>6-Month Replacement Warranty</span>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-6 backdrop-blur-xl space-y-4 max-w-sm w-full shadow-glow">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Quality Certificate</h4>
                    <p className="text-[11px] text-slate-400">Included with every device</p>
                  </div>
                </div>

                <p className="text-xs text-slate-300 border-t border-slate-800 pt-3 leading-relaxed">
                  &ldquo;Nexus certified gear looks and performs like new, saving you up to 40% off retail MSRP.&rdquo;
                </p>

                <Link
                  href="/catalog"
                  className="block text-center rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 py-2.5 text-xs font-bold text-white hover:shadow-glow transition-all"
                >
                  Shop Certified Refurbished
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
