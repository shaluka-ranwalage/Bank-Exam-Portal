// components/Footer.js
'use client';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12">
            {/* Product Column */}
            <div className="col-span-2 lg:col-span-1">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center">
                  <span className="text-white font-bold text-sm">VS</span>
                </div>
                <span className="text-xl font-bold text-gray-900">Virtora</span>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed mb-6">
                Enterprise-grade examination platform with AI-powered proctoring and advanced analytics.
              </p>
              <div className="flex space-x-4">
                {['Twitter', 'Facebook', 'LinkedIn', 'GitHub'].map((social) => (
                  <button
                    key={social}
                    className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center transition-colors duration-200"
                  >
                    <span className="text-gray-600 text-xs font-bold">{social[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Solutions Column */}
            <div>
              <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-6">Solutions</h4>
              <div className="space-y-4">
                {['Enterprise', 'Education', 'Government', 'Healthcare'].map((item) => (
                  <Link
                    key={item}
                    href="#"
                    className="block text-gray-600 hover:text-gray-900 text-sm transition-colors duration-200"
                  >
                    {item}
                  </Link>
                ))}
              </div>
            </div>

            {/* Company Column */}
            <div>
              <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-6">Company</h4>
              <div className="space-y-4">
                {['About', 'Blog', 'Careers', 'Press'].map((item) => (
                  <Link
                    key={item}
                    href="#"
                    className="block text-gray-600 hover:text-gray-900 text-sm transition-colors duration-200"
                  >
                    {item}
                  </Link>
                ))}
              </div>
            </div>

            {/* Resources Column */}
            <div>
              <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-6">Resources</h4>
              <div className="space-y-4">
                {['Help Center', 'Community', 'Guides', 'API Docs'].map((item) => (
                  <Link
                    key={item}
                    href="#"
                    className="block text-gray-600 hover:text-gray-900 text-sm transition-colors duration-200"
                  >
                    {item}
                  </Link>
                ))}
              </div>
            </div>

            {/* Legal Column */}
            <div>
              <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-6">Legal</h4>
              <div className="space-y-4">
                {['Privacy', 'Terms', 'Security', 'Compliance'].map((item) => (
                  <Link
                    key={item}
                    href="#"
                    className="block text-gray-600 hover:text-gray-900 text-sm transition-colors duration-200"
                  >
                    {item}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-8 border-t border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-gray-500 text-sm">
              © 2024 Virtora Solutions. All rights reserved.
            </div>
            <div className="flex space-x-6">
              {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((item) => (
                <Link
                  key={item}
                  href="#"
                  className="text-gray-500 hover:text-gray-700 text-sm transition-colors duration-200"
                >
                  {item}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}