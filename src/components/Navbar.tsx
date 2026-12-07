'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShoppingBag, LogOut, Shield, ArrowRightLeft, Menu, X, Package, Heart } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { GlobalSearchModal } from './GlobalSearchModal';

interface CurrentUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'CUSTOMER' | 'ADMIN' | 'INSPECTION_AGENT';
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems } = useCart();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      })
      .catch(() => {});
  }, [pathname]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/login');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
      {/* Top Cyber Announcement Bar */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-950 to-purple-950 border-b border-slate-800/50 px-4 py-1.5 text-center text-xs font-medium text-slate-300 flex items-center justify-center gap-3">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          🚀 <strong>Launch Offer:</strong> Code <span className="text-emerald-400 font-bold">WELCOME10</span> for 10% off &amp; <span className="text-cyan-400 font-bold">NEXUS500</span> on orders over ₹4,000!
        </span>
        <Link href="/sell" className="text-indigo-400 hover:text-indigo-300 underline font-semibold transition-colors">
          Instant Trade-In Payout &rarr;
        </Link>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8 gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-cyan-400 text-white font-black text-xl shadow-glow group-hover:scale-105 transition-transform duration-300">
              N
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-white group-hover:text-indigo-300 transition-colors">Nexus</span>
              <span className="text-xl font-light text-cyan-400">Gadgets</span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold text-slate-300">
            <Link
              href="/catalog"
              className={`transition-colors hover:text-cyan-400 ${pathname === '/catalog' ? 'text-cyan-400 font-bold' : ''}`}
            >
              All Products
            </Link>
            <Link
              href="/catalog?category=smartphones"
              className="transition-colors hover:text-cyan-400"
            >
              Smartphones
            </Link>
            <Link
              href="/catalog?category=chargers-power"
              className="transition-colors hover:text-cyan-400"
            >
              GaN Chargers
            </Link>
            <Link
              href="/catalog?category=docks-hubs"
              className="transition-colors hover:text-cyan-400"
            >
              Docks & Hubs
            </Link>
            <Link
              href="/orders"
              className={`transition-colors hover:text-cyan-400 ${pathname.startsWith('/orders') ? 'text-cyan-400 font-bold' : ''}`}
            >
              Track Order
            </Link>
          </nav>
        </div>

        {/* Global Instant Search Autocomplete */}
        <div className="hidden md:flex flex-1 max-w-sm justify-center">
          <GlobalSearchModal />
        </div>

        {/* Right CTA / Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Sell / Trade-in Highlighted Button */}
          <Link
            href="/sell"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-950/60 border border-emerald-500/40 px-3.5 py-1.5 text-xs font-bold text-emerald-400 hover:bg-emerald-900/60 hover:shadow-glow-emerald transition-all duration-300 shadow-sm"
          >
            <ArrowRightLeft className="h-3.5 w-3.5 text-emerald-400" />
            Sell Device
          </Link>

          {/* Wishlist Button */}
          <Link
            href="/wishlist"
            className="rounded-xl p-2 text-slate-300 hover:bg-slate-800/80 hover:text-rose-400 transition-colors border border-transparent hover:border-slate-700"
            title="Saved Wishlist"
          >
            <Heart className="h-5 w-5" />
          </Link>

          {/* User Account / Profile */}
          {user ? (
            <div className="flex items-center gap-1.5">
              <Link
                href="/profile"
                className="flex items-center gap-1.5 rounded-xl p-1.5 text-slate-200 hover:bg-slate-800/80 transition-colors border border-slate-800"
                title="My Profile"
              >
                <div className="w-7 h-7 rounded-lg bg-indigo-600/30 text-indigo-400 font-bold text-xs flex items-center justify-center border border-indigo-500/40 shadow-glow">
                  {user.firstName[0]}
                </div>
                <span className="hidden xl:inline text-xs font-bold text-slate-200">{user.firstName}</span>
              </Link>

              {user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="rounded-xl p-2 text-slate-300 hover:bg-slate-800 hover:text-cyan-400 transition-colors"
                  title="Admin Dashboard"
                >
                  <Shield className="h-5 w-5" />
                </Link>
              )}

              <Link
                href="/orders"
                className="rounded-xl p-2 text-slate-300 hover:bg-slate-800 hover:text-cyan-400 transition-colors"
                title="My Orders"
              >
                <Package className="h-5 w-5" />
              </Link>

              <button
                onClick={handleLogout}
                className="rounded-xl p-2 text-slate-400 hover:bg-rose-950/60 hover:text-rose-400 transition-colors"
                title="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="hidden sm:inline-block rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-3.5 py-1.5 text-xs font-bold text-white hover:from-indigo-400 hover:to-purple-500 hover:shadow-glow transition-all"
              >
                Sign Up
              </Link>
            </div>
          )}

          {/* Shopping Cart Button with pulse glow */}
          <Link
            href="/cart"
            className="relative flex items-center justify-center rounded-xl bg-indigo-950/70 border border-indigo-500/40 p-2.5 text-indigo-400 hover:bg-indigo-900/80 hover:text-white hover:shadow-glow transition-all duration-300"
            title="Cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-[10px] font-extrabold text-white shadow-md animate-bounce">
                {totalItems}
              </span>
            )}
          </Link>

          {/* Mobile hamburger toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden rounded-lg p-2 text-slate-300 hover:bg-slate-800"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950/95 backdrop-blur-xl px-4 py-4 space-y-3">
          <div className="mb-3">
            <GlobalSearchModal />
          </div>

          <Link
            href="/catalog"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-semibold text-slate-300 hover:text-cyan-400"
          >
            Catalog (All Items)
          </Link>
          <Link
            href="/wishlist"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-semibold text-rose-400 hover:underline"
          >
            My Saved Wishlist
          </Link>
          <Link
            href="/profile"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-semibold text-slate-300 hover:text-cyan-400"
          >
            My Account Profile
          </Link>
          <Link
            href="/sell"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-semibold text-emerald-400 hover:underline"
          >
            Sell Your Device (Trade-in)
          </Link>
          <Link
            href="/orders"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-semibold text-slate-300 hover:text-cyan-400"
          >
            Track Order
          </Link>
        </div>
      )}
    </header>
  );
}
