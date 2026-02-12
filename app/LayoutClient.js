// app/LayoutClient.js
'use client';
import { usePathname } from 'next/navigation';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function LayoutClient({ children }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col">
      {/* Only show public header on non-admin pages */}
      {!isAdminRoute && <Header />}
      <main className="flex-1 w-full">
        {children}
      </main>
      {/* Only show public footer on non-admin pages */}
      {!isAdminRoute && <Footer />}
    </div>
  );
}