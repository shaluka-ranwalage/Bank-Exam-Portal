// components/Header.js
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogin = () => {
    router.push('/');
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      isScrolled 
        ? 'bg-white/10 backdrop-blur-2xl shadow-2xl border-b border-white/10' 
        : 'bg-transparent'
    }`}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-6">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/30 group-hover:border-white/50 transition-all duration-300">
              <span className="text-white font-bold text-lg">VS</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-white">Virtora</span>
              <span className="text-white/70 text-xs">Solutions</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              href="/"
              className="text-white/80 hover:text-white font-medium transition-colors duration-300"
            >
              Home
            </Link>
            <Link
              href="#features"
              className="text-white/80 hover:text-white font-medium transition-colors duration-300"
            >
              Features
            </Link>
            <Link
              href="#solutions"
              className="text-white/80 hover:text-white font-medium transition-colors duration-300"
            >
              Solutions
            </Link>
            <button
              onClick={handleLogin}
              className="px-6 py-3 bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-2xl font-medium hover:bg-white/20 hover:border-white/30 transition-all duration-300 transform hover:scale-105"
            >
              Admin Login
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl transition-all duration-300"
          >
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-white/10 backdrop-blur-2xl border-t border-white/10 rounded-b-3xl shadow-2xl py-6 px-6 animate-fadeIn">
            <div className="flex flex-col space-y-4">
              <Link
                href="/"
                className="text-white/80 hover:text-white font-medium py-3 px-4 rounded-2xl hover:bg-white/10 transition-all duration-300 text-center"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                href="#features"
                className="text-white/80 hover:text-white font-medium py-3 px-4 rounded-2xl hover:bg-white/10 transition-all duration-300 text-center"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Features
              </Link>
              <Link
                href="#solutions"
                className="text-white/80 hover:text-white font-medium py-3 px-4 rounded-2xl hover:bg-white/10 transition-all duration-300 text-center"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Solutions
              </Link>
              <button
                onClick={() => {
                  handleLogin();
                  setIsMobileMenuOpen(false);
                }}
                className="text-white/80 hover:text-white font-medium py-3 px-4 rounded-2xl hover:bg-white/10 transition-all duration-300 text-center border border-white/20"
              >
                Admin Login
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}