// app/admin/settings/page.js
'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ProfileSettings() {
  const [user, setUser] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef(null);
  const router = useRouter();

  // Fetch user data on component mount
  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        router.push('/');
        return;
      }

      const response = await fetch('/api/admin/user-profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        // Set default user data
        setUser({
          name: 'Admin User',
          full_name: 'Admin User',
          email: 'admin@virtora.com',
          role: 'Administrator',
          profile_picture_url: null
        });
      }
    } catch (error) {
      // Set default user data on error
      setUser({
        name: 'Admin User',
        full_name: 'Admin User',
        email: 'admin@virtora.com',
        role: 'Administrator',
        profile_picture_url: null
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setMessage('Please select a JPEG, PNG, or WebP image');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setMessage('Image must be smaller than 5MB');
      return;
    }

    await uploadProfilePicture(file);
  };

  const uploadProfilePicture = async (file) => {
    try {
      setUploading(true);
      setMessage('');

      const token = localStorage.getItem('adminToken');
      const formData = new FormData();
      formData.append('profilePicture', file);

      const response = await fetch('/api/admin/upload-profile-picture', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        // Update local state with new profile picture
        setUser(prev => ({
          ...prev,
          profile_picture_url: data.profile_picture_url + '?t=' + Date.now()
        }));
        setMessage('Profile picture updated successfully!');
        
        // Refresh user data to ensure consistency
        setTimeout(() => {
          fetchUserData();
        }, 1000);
      } else {
        setMessage(data.error || 'Failed to upload image');
      }
    } catch (error) {
      setMessage('Failed to upload profile picture');
    } finally {
      setUploading(false);
      // Clear file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect({ target: { files: [file] } });
    }
  };

  // Get user initials
  const getUserInitials = () => {
    if (user?.name) {
      return user.name.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    if (user?.full_name) {
      return user.full_name.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    return 'A';
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-lg border border-gray-200/50">
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-lg border border-gray-200/50">
          <div className="text-center text-red-500">
            Failed to load user data. Please refresh the page.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header Section */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-lg border border-gray-200/50">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Profile Settings</h1>
        <p className="text-gray-600">Manage your account information and profile picture</p>
      </div>

      {/* Profile Picture Section */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-lg border border-gray-200/50">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Profile Picture</h2>
        
        <div className="flex flex-col lg:flex-row items-center lg:items-start space-y-6 lg:space-y-0 lg:space-x-8">
          {/* Current Profile Picture */}
          <div className="flex-shrink-0">
            <div className="relative">
              {user.profile_picture_url ? (
                <div className="w-32 h-32 rounded-2xl overflow-hidden shadow-lg">
                  <img 
                    src={user.profile_picture_url} 
                    alt="Profile"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // If image fails to load, show fallback
                      e.target.style.display = 'none';
                      const parent = e.target.parentNode;
                      const fallback = document.createElement('div');
                      fallback.className = 'w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg';
                      fallback.innerHTML = `<span class="text-white font-bold text-2xl">${getUserInitials()}</span>`;
                      parent.appendChild(fallback);
                    }}
                  />
                </div>
              ) : (
                <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-2xl">
                    {getUserInitials()}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Upload Area */}
          <div className="flex-1 w-full">
            <div 
              className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-blue-500 transition-colors duration-300 cursor-pointer bg-gray-50/50"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept="image/jpeg,image/jpg,image/png,image/webp"
                className="hidden"
                disabled={uploading}
              />
              
              <div className="space-y-4">
                <div className="text-4xl">📸</div>
                <div>
                  <p className="text-lg font-medium text-gray-900 mb-2">
                    {uploading ? 'Uploading...' : 'Click to upload or drag and drop'}
                  </p>
                  <p className="text-sm text-gray-500">
                    PNG, JPG, WebP up to 5MB
                  </p>
                </div>
                <button 
                  type="button"
                  disabled={uploading}
                  className="px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? (
                    <span className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Uploading...
                    </span>
                  ) : (
                    'Choose File'
                  )}
                </button>
              </div>
            </div>

            {message && (
              <div className={`mt-4 p-4 rounded-xl text-sm ${
                message.includes('success') 
                  ? 'bg-green-50 text-green-800 border border-green-200' 
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
                <div className="flex items-center">
                  {message.includes('success') ? (
                    <span className="text-green-500 mr-2">✅</span>
                  ) : (
                    <span className="text-red-500 mr-2">❌</span>
                  )}
                  {message}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Profile Information */}
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-lg border border-gray-200/50">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Profile Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Full Name
            </label>
            <div className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900">
              {user.full_name || user.name || 'Not set'}
            </div>
            {!(user.full_name || user.name) && (
              <p className="text-xs text-orange-600 mt-2">
                Full name not set in database
              </p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Email Address
            </label>
            <div className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900">
              {user.email || 'Not set'}
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Role
            </label>
            <div className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900">
              {user.role || 'Administrator'}
            </div>
          </div>
          
          <div className="md:col-span-2">
            <div className="text-sm text-gray-500 bg-blue-50/50 p-4 rounded-xl border border-blue-200">
              <p className="font-medium text-blue-800 mb-1">Profile Information</p>
              <p>Your profile information is managed through the admin system. Contact system administrator if you need to update your details.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}