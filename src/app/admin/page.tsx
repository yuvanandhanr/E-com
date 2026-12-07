import React from 'react';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import { Package, RefreshCw, DollarSign, Shield, ArrowUpRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [orders, tradeIns, totalProducts] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      include: { items: true },
    }),
    prisma.tradeInRequest.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      include: { inspection: true },
    }),
    prisma.product.count(),
  ]);

  const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 relative z-10">
      {/* Admin Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-cyan-400" />
            <h1 className="text-2xl font-black text-white">Nexus Operations Command Center</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time telemetry for retail order fulfillment, warehouse intake, and buyback inspections.
          </p>
        </div>

        <div className="flex gap-2">
          <Link
            href="/admin/trade-ins"
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-glow-emerald hover:brightness-110 transition-all"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Inspection Queue
          </Link>
          <Link
            href="/catalog"
            className="rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-colors"
          >
            View Storefront
          </Link>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Sales GMV</span>
            <DollarSign className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </div>
          <span className="text-[10px] text-emerald-400 font-bold block mt-1">+18.4% this week</span>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Orders Processed</span>
            <Package className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">{orders.length}</div>
          <span className="text-[10px] text-slate-400 block mt-1">Fulfilled via BlueDart & Delhivery</span>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Trade-Ins Received</span>
            <RefreshCw className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">{tradeIns.length}</div>
          <span className="text-[10px] text-amber-400 font-bold block mt-1">Reverse commerce active</span>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Catalog SKUs</span>
            <Shield className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">{totalProducts} Models</div>
          <span className="text-[10px] text-slate-400 block mt-1">Mobiles, Chargers, Docks, Sleeves</span>
        </div>
      </div>

      {/* Two-column layout: Recent Orders & Trade-In Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl space-y-4 backdrop-blur-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white">Recent Customer Orders</h3>
            <Link href="/orders" className="text-xs font-bold text-cyan-400 hover:underline">
              View All
            </Link>
          </div>

          <div className="divide-y divide-slate-800">
            {orders.map((ord) => (
              <div key={ord.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <Link href={`/orders/${ord.orderNumber}`} className="font-mono font-bold text-cyan-400 hover:underline">
                    {ord.orderNumber}
                  </Link>
                  <span className="text-slate-400 block text-[10px]">
                    {new Date(ord.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </div>

                <div className="text-center">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                      ord.status === 'DELIVERED'
                        ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/40'
                        : 'bg-indigo-950/60 text-indigo-400 border-indigo-500/40'
                    }`}
                  >
                    {ord.status}
                  </span>
                </div>

                <div className="text-right">
                  <span className="font-bold text-white">₹{ord.totalAmount.toLocaleString('en-IN')}</span>
                  <Link href={`/orders/${ord.orderNumber}`} className="text-[10px] text-slate-400 hover:text-cyan-400 block">
                    Inspect &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Trade-Ins */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl space-y-4 backdrop-blur-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white">Trade-In Buyback Pipeline</h3>
            <Link href="/admin/trade-ins" className="text-xs font-bold text-emerald-400 hover:underline">
              Manage Queue &rarr;
            </Link>
          </div>

          <div className="divide-y divide-slate-800">
            {tradeIns.map((ti) => (
              <div key={ti.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <span className="font-mono font-bold text-white">{ti.requestNumber}</span>
                  <span className="text-slate-400 font-semibold block">{ti.modelName}</span>
                </div>

                <div className="text-center">
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300 border border-slate-700">
                    {ti.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="text-right">
                  <span className="font-extrabold text-emerald-400">
                    ₹{ti.initialQuotedPrice.toLocaleString('en-IN')}
                  </span>
                  <Link href={`/sell/track/${ti.requestNumber}`} className="text-[10px] text-cyan-400 hover:underline block">
                    Telemetry &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
