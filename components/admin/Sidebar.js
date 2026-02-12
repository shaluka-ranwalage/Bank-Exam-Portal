// components/admin/Sidebar.js
'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';

export default function Sidebar({ user }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const sidebarRef = useRef(null);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    router.push('/');
  };

  // Auto-collapse when mouse leaves sidebar
  useEffect(() => {
    const handleMouseLeave = () => {
      if (isHovered && !isCollapsed) {
        setIsCollapsed(true);
        setIsHovered(false);
      }
    };

    const sidebar = sidebarRef.current;
    if (sidebar) {
      sidebar.addEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      if (sidebar) {
        sidebar.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, [isHovered, isCollapsed]);

  // In components/admin/Sidebar.js
  const menuItems = [
    { name: 'Dashboard', href: '/admin', icon: '📊' },
    { name: 'Candidates', href: '/admin/candidates', icon: '👥' },
    { name: 'Exam Templates', href: '/admin/exam-templates', icon: '📝' },
    { name: 'Schedule Exams', href: '/admin/schedule-exams', icon: '📅' },
    { name: 'Results', href: '/admin/results', icon: '🎯' },
    { name: 'Settings', href: '/admin/settings', icon: '⚙️' }, // Make sure this exists
];

  const handleMouseEnter = () => {
    if (isCollapsed) {
      setIsHovered(true);
      setIsCollapsed(false);
    }
  };

  const handleToggleClick = () => {
    setIsCollapsed(!isCollapsed);
    setIsHovered(false);
  };

  return (
    <div 
      ref={sidebarRef}
      className={`fixed left-0 top-0 h-screen bg-white/95 backdrop-blur-2xl border-r border-gray-200/50 transition-all duration-500 z-40 ${
        isCollapsed ? 'w-20' : 'w-80' // Increased width to accommodate full brand name
      }`}
      onMouseEnter={handleMouseEnter}
    >
      
      {/* Logo Section with Brand Name */}
      <div className="p-4 border-b border-gray-200/50">
        <div className="flex items-center justify-center">
          {/* Logo Container */}
          <div className="flex items-center space-x-3 group">
            {/* Logo Image */}
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center transform transition-all duration-300 group-hover:scale-110 overflow-hidden flex-shrink-0">
              <img 
                src="/logo.png" 
                alt="Virtora Solutions"
                className="w-full h-full object-contain p-1"
                onError={(e) => {
                  e.target.style.display = 'none';
                  const fallback = document.createElement('div');
                  fallback.className = 'w-full h-full bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center';
                  fallback.innerHTML = '<span class="text-white font-bold text-sm">VS</span>';
                  e.target.parentNode.appendChild(fallback);
                }}
              />
            </div>
            
            {/* Full Brand Name - Always visible when sidebar is expanded */}
            {!isCollapsed && (
              <div className="flex flex-col animate-fadeIn">
                <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent tracking-tight">
                  Virtora Solutions
                </span>
                <span className="text-xs text-gray-500 font-medium mt-1">Bank Exam Platform</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-2 mt-4">
        {menuItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={`flex items-center p-3 rounded-2xl transition-all duration-300 group ${
              pathname === item.href
                ? 'bg-blue-50 text-blue-600 shadow-lg shadow-blue-500/20'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 hover:shadow-lg'
            } ${isCollapsed ? 'justify-center' : 'space-x-3'}`}
            title={isCollapsed ? item.name : ''}
          >
            <span className="text-lg transform transition-transform duration-300 group-hover:scale-110">
              {item.icon}
            </span>
            {!isCollapsed && (
              <span className="font-medium transition-all duration-300 animate-fadeIn">
                {item.name}
              </span>
            )}
          </Link>
        ))}
      </nav>

      {/* Expand/Collapse Button */}
      <button
        onClick={handleToggleClick}
        className={`absolute -right-3 top-20 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 ${
          isCollapsed ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-600'
        }`}
        title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <span className="text-xs font-bold">
          {isCollapsed ? '→' : '←'}
        </span>
      </button>

      {/* Logout Button */}
      <div className="absolute bottom-6 left-0 right-0 px-4">
        <button
          onClick={handleLogout}
          className={`w-full flex items-center p-3 text-red-600 hover:bg-red-50 rounded-2xl transition-all duration-300 group ${
            isCollapsed ? 'justify-center' : 'space-x-3'
          }`}
          title={isCollapsed ? 'Logout' : ''}
        >
          <span className="text-lg transform transition-transform duration-300 group-hover:scale-110">
            🚪
          </span>
          {!isCollapsed && (
            <span className="font-medium animate-fadeIn">Logout</span>
          )}
        </button>
      </div>
    </div>
  );
}