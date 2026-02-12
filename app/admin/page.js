// app/admin/page.js
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/');
      return;
    }
    fetchStats();
  }, [router]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      
      const res = await fetch('/api/admin/dashboard', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem('adminToken');
          router.push('/');
          return;
        }
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 sm:h-96">
        <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50/80 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-red-200">
        <div className="text-red-800 font-medium">Error loading dashboard</div>
        <div className="text-red-600 text-sm mt-1">{error}</div>
        <button 
          onClick={fetchStats}
          className="mt-3 bg-red-600 text-white px-3 py-2 sm:px-4 sm:py-2 rounded-xl text-sm hover:bg-red-700 transition-colors duration-300"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 animate-fadeIn">
      {/* Welcome Section */}
      <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white shadow-2xl">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Welcome back! 👋</h1>
        <p className="text-blue-100 text-base sm:text-lg">
          Here's what's happening with your exams today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        <StatCard 
          title="Total Candidates" 
          value={stats?.candidates || 0} 
          change="+12%"
          icon="👥"
          color="blue"
        />
        <StatCard 
          title="Scheduled Exams" 
          value={stats?.exams || 0} 
          change="+5%"
          icon="📅"
          color="green"
        />
        <StatCard 
          title="Exam Templates" 
          value={stats?.templates || 0} 
          change="+2"
          icon="📝"
          color="purple"
        />
        <StatCard 
          title="Pass Rate" 
          value={`${stats?.passRate || 0}%`} 
          change="+8%"
          icon="🎯"
          color="orange"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Performance Chart */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-lg border border-gray-200/50">
          <div className="flex justify-between items-center mb-4 sm:mb-6">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Exam Performance</h3>
            <button className="text-xs sm:text-sm text-blue-600 hover:text-blue-700 transition-colors duration-300">
              View Report →
            </button>
          </div>
          <div className="h-48 sm:h-64 bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl flex items-center justify-center border border-gray-200/50">
            <div className="text-center">
              <div className="text-3xl sm:text-4xl mb-2">📈</div>
              <div className="text-gray-500 text-sm sm:text-base">Performance Chart</div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-lg border border-gray-200/50">
          <div className="flex justify-between items-center mb-4 sm:mb-6">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Recent Activity</h3>
            <button className="text-xs sm:text-sm text-blue-600 hover:text-blue-700 transition-colors duration-300">
              See All →
            </button>
          </div>
          <div className="space-y-3 sm:space-y-4">
            {[
              { action: 'New exam scheduled', time: '2 min ago', icon: '📅' },
              { action: 'Candidate registered', time: '5 min ago', icon: '👤' },
              { action: 'Exam completed', time: '1 hour ago', icon: '✅' },
              { action: 'Results published', time: '2 hours ago', icon: '🎯' },
            ].map((activity, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 rounded-2xl hover:bg-gray-50/80 transition-all duration-300 group">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <span className="text-sm sm:text-lg">{activity.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">{activity.action}</div>
                  <div className="text-xs text-gray-500">{activity.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-lg border border-gray-200/50">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4 sm:mb-6">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <QuickActionCard 
            title="Schedule Exam"
            description="Create new exam schedule"
            icon="📅"
            color="blue"
          />
          <QuickActionCard 
            title="Add Candidate"
            description="Register new candidate"
            icon="👤"
            color="green"
          />
          <QuickActionCard 
            title="Create Template"
            description="Design exam template"
            icon="📝"
            color="purple"
          />
          <QuickActionCard 
            title="View Reports"
            description="Analytics & insights"
            icon="📊"
            color="orange"
          />
        </div>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({ title, value, change, icon, color }) {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600'
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-lg border border-gray-200/50 hover:shadow-xl transition-all duration-500 group hover:scale-[1.02]">
      <div className="flex justify-between items-start mb-3 sm:mb-4">
        <div className={`w-8 h-8 sm:w-12 sm:h-12 bg-gradient-to-br ${colorClasses[color]} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          <span className="text-white text-sm sm:text-lg">{icon}</span>
        </div>
        <span className="text-xs sm:text-sm font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
          {change}
        </span>
      </div>
      <div className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-xs sm:text-sm text-gray-600">{title}</div>
    </div>
  );
}

// Quick Action Card Component
function QuickActionCard({ title, description, icon, color }) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 hover:bg-blue-100',
    green: 'bg-green-50 text-green-600 hover:bg-green-100',
    purple: 'bg-purple-50 text-purple-600 hover:bg-purple-100',
    orange: 'bg-orange-50 text-orange-600 hover:bg-orange-100'
  };

  return (
    <button className={`p-3 sm:p-4 rounded-2xl transition-all duration-300 text-left group hover:scale-105 ${colorClasses[color]}`}>
      <div className="text-xl sm:text-2xl mb-2 transform group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <div className="font-semibold text-xs sm:text-sm mb-1">{title}</div>
      <div className="text-xs opacity-70 leading-tight">{description}</div>
    </button>
  );
}