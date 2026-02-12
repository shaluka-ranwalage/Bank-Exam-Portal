// app/admin/layout.js
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/admin/Sidebar';
import TopbarAdmin from '@/components/admin/TopbarAdmin';

export default function AdminLayout({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    
    if (!token) {
      router.push('/');
      return;
    }

    // Fetch user data
    fetchUserData(token);
  }, [router]);

  const fetchUserData = async (token) => {
    try {
      const response = await fetch('/api/admin/user-profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUser({
          name: userData.full_name || userData.name || 'Admin User',
          email: userData.email,
          role: userData.role || 'Administrator',
          profile_picture_url: userData.profile_picture_url
        });
        setIsAuthenticated(true);
      } else {
        // If API fails, set default user data
        setUser({
          name: 'Admin User',
          email: 'admin@virtora.com',
          role: 'Administrator',
          profile_picture_url: null
        });
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      // Set default user data on error
      setUser({
        name: 'Admin User',
        email: 'admin@virtora.com',
        role: 'Administrator',
        profile_picture_url: null
      });
      setIsAuthenticated(true);
    } finally {
      setLoading(false);
    }
  };

  // Function to handle sidebar state changes
  const handleSidebarStateChange = (isCollapsed) => {
    setSidebarCollapsed(isCollapsed);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-gray-600">Loading...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Sidebar 
        user={user} 
        onStateChange={handleSidebarStateChange}
      />
      
      {/* Responsive main content area */}
      <div className={`transition-all duration-500 ${
        sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'
      }`}>
        <TopbarAdmin 
          user={user} 
          sidebarCollapsed={sidebarCollapsed}
        />
        <main className={`p-6 mt-16 transition-all duration-300 ${
          sidebarCollapsed ? 'lg:ml-0' : 'lg:ml-0'
        }`}>
          {children}
        </main>
      </div>
    </div>
  );
}