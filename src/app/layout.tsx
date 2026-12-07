import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { CartProvider } from '@/lib/cart-context';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'NexusGadgets | Buy & Sell Certified Mobiles & Laptop Accessories',
  description:
    'Premier circular marketplace for certified refurbished mobiles, GaN fast chargers, docking stations, and mechanical keyboards with instant trade-in payouts.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-dark-950 text-slate-100 min-h-screen selection:bg-indigo-500 selection:text-white flex flex-col relative`}>
        {/* Background ambient lighting */}
        <div className="fixed inset-0 cyber-grid pointer-events-none z-0 opacity-60" />
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] radial-glow pointer-events-none z-0" />
        <CartProvider>
          <div className="relative z-10 flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </CartProvider>
      </body>
    </html>
  );
}
