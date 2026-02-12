// app/page.js
'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const videoRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    // Ensure video plays
    if (videoRef.current) {
      videoRef.current.play().catch(error => {
        console.log('Video autoplay failed:', error);
      });
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await res.json();
      
      if (data.token) {
        localStorage.setItem('adminToken', data.token);
        router.push('/admin');
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Video Background - Fixed display */}
      <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-blue-900 via-purple-900 to-black">
        {/* Video Container */}
        <div className="absolute inset-0 flex items-center justify-center">
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            className="min-w-full min-h-full w-auto h-auto"
            style={{ 
              objectFit: 'cover',
              width: '100%',
              height: '100%'
            }}
            poster="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
          >
            {/* Try multiple video sources */}
            <source src="https://cdn.dribbble.com/userupload/43887239/file/original-da49cc481555fab20e83dd61b0585c89.mov" type="video/mp4" />
            {/* Fallback video source */}
            <source src="https://assets.mixkit.co/videos/preview/mixkit-abstract-blue-and-orange-flow-119756-large.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
        
        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-black/40"></div>
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/15 to-black/30"></div>

        {/* Animated Gradient Fallback */}
        <div className="absolute inset-0 opacity-60">
          <div className="absolute top-0 left-0 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse delay-1000"></div>
          <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-cyan-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse delay-500"></div>
        </div>
      </div>

      {/* Glass Effect Login Container */}
      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="bg-white/15 backdrop-blur-2xl rounded-3xl border border-white/25 shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="p-8 border-b border-white/15">
            <div className="flex items-center justify-center space-x-3 mb-6">
              {/* Added Logo */}
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/30 overflow-hidden">
                <img 
                  src="/logo.png" 
                  alt="Virtora Solutions" 
                  className="w-10 h-10 object-contain"
                />
              </div>
              {/* Full brand name in one line with rich font */}
              <div className="text-center">
                <h1 className="text-2xl font-bold text-white font-sans tracking-tight">Virtora Solutions</h1>
              </div>
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Admin Portal</h2>
              <p className="text-white/80 text-sm">Secure access to your dashboard</p>
            </div>
          </div>

          {/* Login Form */}
          <form className="p-8 space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-white/95 mb-3">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@virtora.com"
                className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/25 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 transition-all duration-300"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-white/95 mb-3">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/25 rounded-xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-white/40 transition-all duration-300"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  className="w-4 h-4 bg-white/10 border border-white/25 rounded focus:ring-white/50 text-white/70"
                />
                <span className="text-white/80 text-sm">Remember me</span>
              </label>
              <button type="button" className="text-white/80 hover:text-white text-sm font-medium transition-colors duration-200">
                Forgot password?
              </button>
            </div>

            {/* Darker hover effect */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-6 bg-white/20 backdrop-blur-sm hover:bg-white/40 border border-white/30 text-white font-semibold rounded-xl shadow-2xl hover:shadow-3xl transform transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing In...
                </span>
              ) : (
                'Sign In'
              )}
            </button>

            {error && (
              <div className="rounded-xl bg-red-500/25 backdrop-blur-sm p-4 border border-red-400/40">
                <div className="flex items-center space-x-3">
                  <svg className="w-5 h-5 text-red-300" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span className="text-red-200 text-sm">{error}</span>
                </div>
              </div>
            )}
          </form>

          {/* Footer */}
          <div className="px-8 py-6 border-t border-white/15 bg-white/10 backdrop-blur-sm">
            <p className="text-white/70 text-center text-sm">
              Secure access powered by{' '}
              <span className="text-white font-semibold">Virtora Solutions</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}