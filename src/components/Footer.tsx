import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Truck, RefreshCw, Award, MapPin, Phone, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950 text-slate-300 relative z-10">
      {/* Trust Value Propositions */}
      <div className="border-b border-slate-800/60 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-center gap-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 p-4 backdrop-blur-md hover:border-indigo-500/40 transition-colors">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 shadow-glow">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">32-Point Quality Certified</h4>
                <p className="text-xs text-slate-400 mt-0.5">All refurbished gear backed by 6-month warranty.</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 p-4 backdrop-blur-md hover:border-emerald-500/40 transition-colors">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-glow-emerald">
                <RefreshCw className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Instant Buyback Payout</h4>
                <p className="text-xs text-slate-400 mt-0.5">Doorstep pickup & direct UPI / Bank transfer.</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 p-4 backdrop-blur-md hover:border-cyan-500/40 transition-colors">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-glow-cyan">
                <Truck className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Express Air Dispatch</h4>
                <p className="text-xs text-slate-400 mt-0.5">Free expedited shipping on orders over ₹1,000.</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 p-4 backdrop-blur-md hover:border-purple-500/40 transition-colors">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/30 shadow-glow-violet">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Guaranteed Compatibility</h4>
                <p className="text-xs text-slate-400 mt-0.5">Verified for MacBook, Dell XPS & flagship phones.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white font-black text-sm shadow-glow">
                N
              </div>
              <span className="text-lg font-black text-white tracking-tight">Nexus<span className="text-cyan-400 font-light">Gadgets</span></span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              India&apos;s premier circular marketplace for buying verified mobile phones and high-performance laptop accessories, and selling old devices with guaranteed instant payouts.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <Sparkles className="h-4 w-4" />
              <span>100% Carbon Neutral Re-Commerce</span>
            </div>
          </div>

          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200">Shop Catalog</h5>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
              <li><Link href="/catalog?category=smartphones" className="hover:text-cyan-400 transition-colors">Smartphones (New & Refurbished)</Link></li>
              <li><Link href="/catalog?category=chargers-power" className="hover:text-cyan-400 transition-colors">GaN Fast Chargers (65W - 140W)</Link></li>
              <li><Link href="/catalog?category=docks-hubs" className="hover:text-cyan-400 transition-colors">Thunderbolt & USB-C Docks</Link></li>
              <li><Link href="/catalog?category=keyboards-mice" className="hover:text-cyan-400 transition-colors">Wireless Mechanical Keyboards</Link></li>
              <li><Link href="/catalog?category=sleeves-protection" className="hover:text-cyan-400 transition-colors">Laptop Sleeves & Rugged Bags</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200">Sell & Trade-In</h5>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
              <li><Link href="/sell" className="hover:text-emerald-400 transition-colors">Sell Old Phone</Link></li>
              <li><Link href="/sell" className="hover:text-emerald-400 transition-colors">Sell Laptop & MacBook</Link></li>
              <li><Link href="/sell" className="hover:text-emerald-400 transition-colors">Instant Valuation Calculator</Link></li>
              <li><Link href="/orders" className="hover:text-cyan-400 transition-colors">Track Order Status</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200">Contact & Support</h5>
            <ul className="mt-4 space-y-3 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-indigo-400 shrink-0" />
                <span>Tech Park Phase 2, Bengaluru, 560100</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-cyan-400 shrink-0" />
                <span>+91 1800-NEXUS-TECH (Mon - Sat)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} NexusGadgets Inc. All rights reserved.</p>
          <div className="flex items-center gap-4 text-[11px]">
            <Link href="/catalog" className="hover:text-slate-400">Terms of Service</Link>
            <Link href="/catalog" className="hover:text-slate-400">Privacy Policy</Link>
            <Link href="/health" className="hover:text-emerald-400">System Status: Operational</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
