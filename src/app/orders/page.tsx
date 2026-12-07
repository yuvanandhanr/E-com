import React from 'react';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import { Package, Truck, ArrowRight, Search } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const user = await getCurrentUser();

  const orders = await prisma.order.findMany({
    where: user ? { userId: user.id } : {},
    include: {
      items: {
        include: {
          variant: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 relative z-10">
      {/* Search Header */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 text-white shadow-2xl backdrop-blur-xl">
        <div className="max-w-xl space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">Shipment Intelligence</span>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Track Your Order</h1>
          <p className="text-xs text-slate-400">
            Enter your Nexus Order Number (e.g. NX-89421) or Courier Airway Bill (AWB) to view live milestone telemetry.
          </p>

          <form action="/orders" method="GET" className="flex gap-2 pt-2">
            <div className="relative flex-1">
              <input
                type="text"
                name="lookup"
                placeholder="Enter NX-89421..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950/80 py-3 pl-10 pr-4 text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 text-xs font-bold text-white shadow-glow hover:brightness-110 transition-all"
            >
              Track Live
            </button>
          </form>
        </div>
      </div>

      {/* Orders List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">
            {user ? `Orders for ${user.firstName}` : 'Recent Shipments'}
          </h2>
          <span className="text-xs text-slate-400">{orders.length} orders found</span>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center backdrop-blur-xl">
            <Package className="mx-auto h-10 w-10 text-slate-500 mb-2" />
            <p className="text-sm font-semibold text-slate-300">No recent orders yet</p>
            <Link href="/catalog" className="mt-3 inline-block text-xs font-bold text-cyan-400 hover:underline">
              Start shopping &rarr;
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl transition-all hover:border-indigo-500/50 backdrop-blur-xl"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      <Truck className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="font-mono text-xs font-bold text-white">{ord.orderNumber}</span>
                      <span className="block text-[11px] text-slate-400">
                        Placed on {new Date(ord.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold border ${
                        ord.status === 'DELIVERED'
                          ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/40'
                          : ord.status === 'SHIPPED' || ord.status === 'OUT_FOR_DELIVERY'
                          ? 'bg-indigo-950/60 text-indigo-400 border-indigo-500/40'
                          : 'bg-amber-950/60 text-amber-400 border-amber-500/40'
                      }`}
                    >
                      {ord.status.replace(/_/g, ' ')}
                    </span>

                    <Link
                      href={`/orders/${ord.orderNumber}`}
                      className="flex items-center gap-1 rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-slate-700 transition-colors"
                    >
                      Track Stepper <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 font-medium">Items Ordered:</span>
                    <ul className="mt-1 space-y-1">
                      {ord.items.map((it) => (
                        <li key={it.id} className="text-slate-200 font-semibold">
                          • {it.quantity}x {it.variant.title} (₹{it.totalPrice.toLocaleString('en-IN')})
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="sm:text-right">
                    <span className="text-slate-400">Order Amount</span>
                    <div className="text-base font-extrabold text-white">
                      ₹{ord.totalAmount.toLocaleString('en-IN')}
                    </div>
                    {ord.trackingNumber && (
                      <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                        AWB: {ord.trackingNumber}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
