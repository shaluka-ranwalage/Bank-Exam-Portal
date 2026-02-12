// components/admin/TopbarAdmin.js
'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function TopbarAdmin({ user: initialUser, sidebarCollapsed = true }) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [user, setUser] = useState(initialUser);
  const router = useRouter();
  const profileMenuRef = useRef(null);
  const profileButtonRef = useRef(null);

  // Fetch updated user data if not provided
  useEffect(() => {
    if (!initialUser || !initialUser.profile_picture_url) {
      fetchUserData();
    }
  }, [initialUser]);

  // Auto-close profile menu when mouse leaves the entire profile section
  useEffect(() => {
    const handleMouseLeave = (e) => {
      if (showProfileMenu) {
        // Check if mouse is leaving the entire profile section (button + menu)
        const relatedTarget = e.relatedTarget;
        const isLeavingProfileSection = 
          !profileButtonRef.current?.contains(relatedTarget) && 
          !profileMenuRef.current?.contains(relatedTarget);
        
        if (isLeavingProfileSection) {
          setShowProfileMenu(false);
        }
      }
    };

    const handleClickOutside = (e) => {
      if (showProfileMenu && 
          !profileButtonRef.current?.contains(e.target) && 
          !profileMenuRef.current?.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };

    // Add event listeners to the entire profile container
    const profileContainer = profileButtonRef.current?.parentElement;
    if (profileContainer) {
      profileContainer.addEventListener('mouseleave', handleMouseLeave);
    }
    
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      if (profileContainer) {
        profileContainer.removeEventListener('mouseleave', handleMouseLeave);
      }
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showProfileMenu]);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) return;

      const response = await fetch('/api/admin/user-profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    router.push('/');
  };

  const handleProfileButtonClick = () => {
    setShowProfileMenu(!showProfileMenu);
  };

  const handleProfileButtonMouseEnter = () => {
    if (!showProfileMenu) {
      setShowProfileMenu(true);
    }
  };

  // Safe contains check function
  const safeContains = (element, target) => {
    if (!element || !target || !(target instanceof Node)) {
      return false;
    }
    return element.contains(target);
  };

  const handleProfileMenuMouseLeave = (e) => {
    // Check if mouse is moving to the profile button
    const relatedTarget = e.relatedTarget;
    if (safeContains(profileButtonRef.current, relatedTarget)) {
      return; // Don't close if moving to button
    }
    // Close immediately if moving away from both button and menu
    setShowProfileMenu(false);
  };

  const handleProfileButtonMouseLeave = (e) => {
    // Check if mouse is moving to the profile menu
    const relatedTarget = e.relatedTarget;
    if (safeContains(profileMenuRef.current, relatedTarget)) {
      return; // Don't close if moving to menu
    }
    // Close immediately if moving away from both button and menu
    setShowProfileMenu(false);
  };

  // Get profile picture with cache busting
  const getProfilePicture = () => {
    if (user?.profile_picture_url) {
      return user.profile_picture_url + '?t=' + Date.now();
    }
    return null;
  };

  // Get user initials for fallback avatar
  const getUserInitials = () => {
    if (user?.name) {
      return user.name.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    if (user?.full_name) {
      return user.full_name.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    return 'A';
  };

  // Get display name
  const getDisplayName = () => {
    return user?.name || user?.full_name || 'Admin User';
  };

  // Get display email
  const getDisplayEmail = () => {
    return user?.email || 'admin@virtora.com';
  };

  // Get display role
  const getDisplayRole = () => {
    return user?.role || 'Administrator';
  };

  return (
    <header className={`fixed top-0 bg-white/80 backdrop-blur-2xl border-b border-gray-200/50 z-30 transition-all duration-500 ${
      sidebarCollapsed ? 'left-20 right-0' : 'left-80 right-0'
    }`}>
      <div className="flex justify-between items-center px-6 py-4">
        {/* Search Bar */}
        <div className={`transition-all duration-500 ${
          sidebarCollapsed ? 'flex-1 max-w-4xl' : 'flex-1 max-w-3xl'
        }`}>
          <div className="relative">
            <input
              type="text"
              placeholder="Search candidates, exams, templates..."
              className="w-full pl-10 pr-4 py-3 bg-gray-50/80 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300"
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <span className="text-gray-400">🔍</span>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-4 ml-4">
          {/* Notifications */}
          <button className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors duration-300">
            <span className="text-xl">🔔</span>
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>
          </button>

          {/* User Profile with Picture and Name */}
          <div className="relative">
            <button
              ref={profileButtonRef}
              onClick={handleProfileButtonClick}
              onMouseEnter={handleProfileButtonMouseEnter}
              onMouseLeave={handleProfileButtonMouseLeave}
              className="flex items-center space-x-3 p-2 rounded-2xl hover:bg-gray-50 transition-all duration-300 group"
            >
              {/* Profile Picture Container - Fixed Size */}
              <div className="relative flex-shrink-0">
                {getProfilePicture() ? (
                  <div className="w-10 h-10 rounded-2xl overflow-hidden shadow-lg group-hover:shadow-xl transition-all duration-300 border-2 border-white">
                    <img 
                      src={getProfilePicture()} 
                      alt={getDisplayName()}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                    <span className="text-white font-semibold text-sm">
                      {getUserInitials()}
                    </span>
                  </div>
                )}
                {/* Online Status Indicator */}
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
              </div>
              
              {/* User Name and Role */}
              <div className="text-left">
                <div className="text-sm font-semibold text-gray-900">
                  {getDisplayName()}
                </div>
                <div className="text-xs text-gray-500">
                  {getDisplayRole()}
                </div>
              </div>
              
              {/* Dropdown Arrow */}
              <span className={`text-gray-400 transform transition-transform duration-300 ${
                showProfileMenu ? 'rotate-180' : ''
              }`}>
                ▼
              </span>
            </button>

            {/* Profile Dropdown Menu */}
            {showProfileMenu && (
              <div 
                ref={profileMenuRef}
                onMouseLeave={handleProfileMenuMouseLeave}
                className="absolute right-0 top-full mt-2 w-64 bg-white/95 backdrop-blur-2xl rounded-2xl shadow-2xl border border-gray-200/50 py-2 animate-fadeIn z-50"
              >
                {/* Profile Header */}
                <div className="px-4 py-3 border-b border-gray-200/50">
                  <div className="flex items-center space-x-3">
                    {getProfilePicture() ? (
                      <div className="w-12 h-12 rounded-2xl overflow-hidden flex-shrink-0">
                        <img 
                          src={getProfilePicture()} 
                          alt={getDisplayName()}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            const parent = e.target.parentNode;
                            const fallback = document.createElement('div');
                            fallback.className = 'w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center';
                            fallback.innerHTML = `<span class="text-white font-semibold text-base">${getUserInitials()}</span>`;
                            parent.appendChild(fallback);
                          }}
                        />
                      </div>
                    ) : (
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                        <span className="text-white font-semibold text-base">
                          {getUserInitials()}
                        </span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-gray-900 truncate">
                        {getDisplayName()}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {getDisplayEmail()}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Menu Items */}
                <div className="py-1">
                  <button 
                    onClick={() => {
                      router.push('/admin/settings');
                      setShowProfileMenu(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200 flex items-center space-x-2 group"
                  >
                    <span className="text-lg transform transition-transform duration-300 group-hover:scale-110">👤</span>
                    <span>My Profile</span>
                  </button>
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200 flex items-center space-x-2 group">
                    <span className="text-lg transform transition-transform duration-300 group-hover:scale-110">⚙️</span>
                    <span>Account Settings</span>
                  </button>
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200 flex items-center space-x-2 group">
                    <span className="text-lg transform transition-transform duration-300 group-hover:scale-110">🛡️</span>
                    <span>Privacy & Security</span>
                  </button>
                </div>
                
                {/* Logout Section */}
                <div className="border-t border-gray-200/50 pt-1">
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200 flex items-center space-x-2 group"
                  >
                    <span className="text-lg transform transition-transform duration-300 group-hover:scale-110">🚪</span>
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}