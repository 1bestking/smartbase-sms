import React, { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';

export const AnalyticsDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [metrics, setMetrics] = useState({
    totalRevenue: 0,
    activeSchools: 0,
    totalUsers: 0,
    growth: 0,
  });

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      const schoolsSnapshot = await getDocs(collection(db, 'schools'));
      const usersSnapshot = await getDocs(collection(db, 'users'));
      
      // Mock calculations
      const activeSchools = schoolsSnapshot.docs.filter((doc) => doc.data().status === 'Active').length;
      const totalRevenue = activeSchools * 500; // Mock: $500/school
      const growth = 12.5; // Mock growth percentage

      setMetrics({
        totalRevenue,
        activeSchools,
        totalUsers: usersSnapshot.size,
        growth,
      });
    } catch (err) {
      console.error('Error fetching analytics:', err);
    }
  };

  const chartData = [
    { month: 'Jan', users: 1200, revenue: 24000 },
    { month: 'Feb', users: 1450, revenue: 29000 },
    { month: 'Mar', users: 1680, revenue: 33600 },
    { month: 'Apr', users: 1890, revenue: 37800 },
    { month: 'May', users: 2100, revenue: 42000 },
    { month: 'Jun', users: 2350, revenue: 47000 },
  ];

  const schoolPerformance = [
    { name: 'Green Valley High', users: 520, engagement: 92 },
    { name: 'Sunset Academy', users: 480, engagement: 88 },
    { name: 'Mountain View', users: 450, engagement: 85 },
    { name: 'Riverside School', users: 380, engagement: 78 },
    { name: 'Oak Hills', users: 320, engagement: 75 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Analytics Dashboard</h3>
          <p className="text-sm text-gray-600 mt-1">Comprehensive platform analytics and insights</p>
        </div>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
          <option value="1y">Last Year</option>
        </select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm opacity-90">Total Revenue</p>
            <span className="text-2xl">💰</span>
          </div>
          <p className="text-3xl font-bold">${metrics.totalRevenue.toLocaleString()}</p>
          <p className="text-xs opacity-75 mt-2">↗ +{metrics.growth}% from last month</p>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm opacity-90">Active Schools</p>
            <span className="text-2xl">🏫</span>
          </div>
          <p className="text-3xl font-bold">{metrics.activeSchools}</p>
          <p className="text-xs opacity-75 mt-2">↗ +3 new this month</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm opacity-90">Total Users</p>
            <span className="text-2xl">👥</span>
          </div>
          <p className="text-3xl font-bold">{metrics.totalUsers.toLocaleString()}</p>
          <p className="text-xs opacity-75 mt-2">↗ +156 new this month</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-700 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm opacity-90">Avg Engagement</p>
            <span className="text-2xl">📊</span>
          </div>
          <p className="text-3xl font-bold">84%</p>
          <p className="text-xs opacity-75 mt-2">↗ +2% from last month</p>
        </div>
      </div>

      {/* Growth Chart */}
      <div className="bg-white border rounded-lg p-6">
        <h4 className="text-lg font-semibold mb-4">Platform Growth</h4>
        <div className="space-y-2">
          {chartData.map((item, idx) => (
            <div key={idx} className="flex items-center gap-4">
              <span className="text-sm font-medium w-12">{item.month}</span>
              <div className="flex-1 bg-gray-100 rounded-full h-8 relative overflow-hidden">
                <div
                  className="bg-gradient-to-r from-purple-500 to-blue-500 h-full flex items-center px-3 text-white text-sm font-medium"
                  style={{ width: `${(item.users / 2500) * 100}%` }}
                >
                  {item.users} users
                </div>
              </div>
              <span className="text-sm font-medium text-green-600 w-24">
                ${item.revenue.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* School Performance */}
      <div className="bg-white border rounded-lg p-6">
        <h4 className="text-lg font-semibold mb-4">Top Performing Schools</h4>
        <div className="space-y-4">
          {schoolPerformance.map((school, idx) => (
            <div key={idx} className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                  idx === 0 ? 'bg-yellow-500' :
                  idx === 1 ? 'bg-gray-400' :
                  idx === 2 ? 'bg-orange-400' :
                  'bg-purple-500'
                }`}>
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{school.name}</p>
                  <p className="text-sm text-gray-600">{school.users} users</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{school.engagement}%</p>
                  <p className="text-xs text-gray-500">engagement</p>
                </div>
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full"
                    style={{ width: `${school.engagement}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border rounded-lg p-6">
          <h4 className="font-semibold mb-4">User Distribution</h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Students</span>
              <span className="font-semibold text-purple-600">1,845 (78%)</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-purple-600 h-2 rounded-full" style={{ width: '78%' }} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Teachers</span>
              <span className="font-semibold text-blue-600">385 (16%)</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full" style={{ width: '16%' }} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Admins</span>
              <span className="font-semibold text-green-600">120 (5%)</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-green-600 h-2 rounded-full" style={{ width: '5%' }} />
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-6">
          <h4 className="font-semibold mb-4">Subscription Plans</h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Trial</span>
              <span className="font-semibold">3 schools</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Basic</span>
              <span className="font-semibold">8 schools</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Premium</span>
              <span className="font-semibold">15 schools</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Enterprise</span>
              <span className="font-semibold">5 schools</span>
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-6">
          <h4 className="font-semibold mb-4">Platform Activity</h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Daily Active Users</span>
              <span className="font-semibold text-green-600">1,847</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Avg Session Time</span>
              <span className="font-semibold">18 min</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Support Tickets</span>
              <span className="font-semibold text-orange-600">12 open</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">System Uptime</span>
              <span className="font-semibold text-green-600">99.9%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
        <div>
          <p className="font-medium text-blue-900">Export Analytics Report</p>
          <p className="text-sm text-blue-800 mt-1">Download comprehensive analytics for the selected time period</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Export PDF
          </button>
          <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
            Export CSV
          </button>
        </div>
      </div>
    </div>
  );
};
