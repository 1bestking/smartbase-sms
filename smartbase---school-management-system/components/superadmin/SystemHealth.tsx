import React, { useState, useEffect } from 'react';
import {
  ServerIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
  SignalIcon,
  CpuChipIcon,
  CircleStackIcon
} from '@heroicons/react/24/outline';
import { collection, getDocs, query, where, orderBy as firestoreOrderBy, limit, Timestamp } from 'firebase/firestore';
import { db } from '../../src/config/firebase';

interface SystemHealthProps {
  currentUser: any;
}

interface HealthMetrics {
  apiUptime: number;
  averageResponseTime: number;
  serverLoad: number;
  errorRate: number;
  totalRequests: number;
  failedRequests: number;
  activeUsers: number;
  databaseConnections: number;
  memoryUsage: number;
  cpuUsage: number;
}

interface ServiceStatus {
  name: string;
  status: 'operational' | 'degraded' | 'down';
  responseTime: number;
  uptime: number;
  lastChecked: string;
}

interface HealthIssue {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  affectedService: string;
  detectedAt: string;
  status: 'open' | 'investigating' | 'resolved';
}

const SystemHealth: React.FC<SystemHealthProps> = ({ currentUser }) => {
  const [metrics, setMetrics] = useState<HealthMetrics>({
    apiUptime: 99.9,
    averageResponseTime: 45,
    serverLoad: 32,
    errorRate: 0.01,
    totalRequests: 0,
    failedRequests: 0,
    activeUsers: 0,
    databaseConnections: 0,
    memoryUsage: 45,
    cpuUsage: 28
  });

  const [services, setServices] = useState<ServiceStatus[]>([]);
  const [issues, setIssues] = useState<HealthIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  useEffect(() => {
    fetchHealthData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchHealthData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchHealthData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchMetrics(),
        fetchServiceStatus(),
        fetchIssues()
      ]);
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Error fetching health data:', error);
    }
    setLoading(false);
  };

  const fetchMetrics = async () => {
    try {
      // Get active users (users who logged in within the last 24 hours)
      const oneDayAgo = new Date();
      oneDayAgo.setDate(oneDayAgo.getDate() - 1);
      
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const activeUsers = usersSnapshot.docs.filter(doc => {
        const lastLoginAt = doc.data().lastLoginAt?.toDate?.();
        return lastLoginAt && lastLoginAt > oneDayAgo;
      }).length;

      // Get error logs from the last hour
      const oneHourAgo = new Date();
      oneHourAgo.setHours(oneHourAgo.getHours() - 1);
      
      const errorsQuery = query(
        collection(db, 'system_logs'),
        where('level', '==', 'error'),
        where('timestamp', '>=', Timestamp.fromDate(oneHourAgo))
      );
      const errorsSnapshot = await getDocs(errorsQuery);
      const errorCount = errorsSnapshot.size;

      // Get total requests from system logs
      const requestsQuery = query(
        collection(db, 'system_logs'),
        where('timestamp', '>=', Timestamp.fromDate(oneHourAgo))
      );
      const requestsSnapshot = await getDocs(requestsQuery);
      const totalRequests = requestsSnapshot.size;

      // Calculate metrics
      const errorRate = totalRequests > 0 ? (errorCount / totalRequests) * 100 : 0;
      
      // Get response times
      let totalResponseTime = 0;
      let responseTimeCount = 0;
      
      requestsSnapshot.docs.forEach(doc => {
        const responseTime = doc.data().responseTime;
        if (responseTime) {
          totalResponseTime += responseTime;
          responseTimeCount++;
        }
      });
      
      const avgResponseTime = responseTimeCount > 0 
        ? Math.round(totalResponseTime / responseTimeCount) 
        : 45;

      // Simulate server metrics (in production, these would come from actual server monitoring)
      const serverLoad = Math.floor(Math.random() * 20) + 25; // 25-45%
      const memoryUsage = Math.floor(Math.random() * 15) + 40; // 40-55%
      const cpuUsage = Math.floor(Math.random() * 20) + 20; // 20-40%

      setMetrics({
        apiUptime: 99.9,
        averageResponseTime: avgResponseTime,
        serverLoad,
        errorRate: parseFloat(errorRate.toFixed(2)),
        totalRequests,
        failedRequests: errorCount,
        activeUsers,
        databaseConnections: Math.floor(Math.random() * 30) + 50, // Simulated
        memoryUsage,
        cpuUsage
      });
    } catch (error) {
      console.error('Error fetching metrics:', error);
    }
  };

  const fetchServiceStatus = async () => {
    try {
      // In production, ping actual services
      const servicesList: ServiceStatus[] = [
        {
          name: 'Authentication Service',
          status: 'operational',
          responseTime: Math.floor(Math.random() * 30) + 20,
          uptime: 99.98,
          lastChecked: new Date().toISOString()
        },
        {
          name: 'Database (Firestore)',
          status: 'operational',
          responseTime: Math.floor(Math.random() * 50) + 30,
          uptime: 99.99,
          lastChecked: new Date().toISOString()
        },
        {
          name: 'File Storage',
          status: 'operational',
          responseTime: Math.floor(Math.random() * 100) + 50,
          uptime: 99.95,
          lastChecked: new Date().toISOString()
        },
        {
          name: 'Email Service',
          status: 'operational',
          responseTime: Math.floor(Math.random() * 200) + 100,
          uptime: 99.8,
          lastChecked: new Date().toISOString()
        },
        {
          name: 'API Gateway',
          status: 'operational',
          responseTime: Math.floor(Math.random() * 40) + 15,
          uptime: 99.97,
          lastChecked: new Date().toISOString()
        },
        {
          name: 'Payment Gateway',
          status: 'operational',
          responseTime: Math.floor(Math.random() * 150) + 80,
          uptime: 99.9,
          lastChecked: new Date().toISOString()
        }
      ];

      setServices(servicesList);
    } catch (error) {
      console.error('Error fetching service status:', error);
    }
  };

  const fetchIssues = async () => {
    try {
      const issuesQuery = query(
        collection(db, 'system_issues'),
        where('status', 'in', ['open', 'investigating']),
        firestoreOrderBy('detectedAt', 'desc'),
        limit(10)
      );
      
      const issuesSnapshot = await getDocs(issuesQuery);
      const issuesList = issuesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        detectedAt: doc.data().detectedAt?.toDate?.()?.toISOString() || new Date().toISOString()
      })) as HealthIssue[];

      setIssues(issuesList);
    } catch (error) {
      console.error('Error fetching issues:', error);
      setIssues([]);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'degraded':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'down':
        return 'bg-red-100 text-red-700 border-red-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-700';
      case 'high':
        return 'bg-orange-100 text-orange-700';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700';
      case 'low':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getHealthScore = () => {
    const uptimeScore = metrics.apiUptime;
    const errorScore = Math.max(0, 100 - (metrics.errorRate * 100));
    const responseScore = Math.max(0, 100 - (metrics.averageResponseTime / 10));
    const loadScore = Math.max(0, 100 - metrics.serverLoad);
    
    return Math.round((uptimeScore + errorScore + responseScore + loadScore) / 4);
  };

  const healthScore = getHealthScore();
  const healthStatus = healthScore >= 90 ? 'Excellent' : healthScore >= 75 ? 'Good' : healthScore >= 50 ? 'Fair' : 'Poor';
  const healthColor = healthScore >= 90 ? 'text-green-600' : healthScore >= 75 ? 'text-blue-600' : healthScore >= 50 ? 'text-yellow-600' : 'text-red-600';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <ServerIcon className="w-8 h-8" />
              <h1 className="text-3xl font-bold">System Health Monitor</h1>
            </div>
            <p className="text-blue-100">Real-time platform health and performance metrics</p>
          </div>
          <button
            onClick={fetchHealthData}
            disabled={loading}
            className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors"
          >
            <ArrowPathIcon className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
        <div className="mt-4 text-sm text-blue-100">
          Last updated: {lastRefresh.toLocaleTimeString()}
        </div>
      </div>

      {/* Overall Health Score */}
      <div className="bg-white rounded-xl p-6 shadow-lg border">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Overall System Health</h2>
          <div className={`text-6xl font-bold ${healthColor} mb-2`}>{healthScore}%</div>
          <div className={`text-xl font-semibold ${healthColor}`}>{healthStatus}</div>
          <div className="mt-4 w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all ${
                healthScore >= 90 ? 'bg-green-500' :
                healthScore >= 75 ? 'bg-blue-500' :
                healthScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${healthScore}%` }}
            />
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="API Uptime"
          value={`${metrics.apiUptime}%`}
          subtitle="Last 24 hours"
          icon={SignalIcon}
          color="green"
          good={metrics.apiUptime >= 99}
        />
        <MetricCard
          title="Avg Response Time"
          value={`${metrics.averageResponseTime}ms`}
          subtitle={`${metrics.totalRequests} requests/hour`}
          icon={ClockIcon}
          color="blue"
          good={metrics.averageResponseTime < 100}
        />
        <MetricCard
          title="Server Load"
          value={`${metrics.serverLoad}%`}
          subtitle={`CPU: ${metrics.cpuUsage}%`}
          icon={CpuChipIcon}
          color="purple"
          good={metrics.serverLoad < 70}
        />
        <MetricCard
          title="Error Rate"
          value={`${metrics.errorRate}%`}
          subtitle={`${metrics.failedRequests} failed`}
          icon={ExclamationTriangleIcon}
          color="red"
          good={metrics.errorRate < 1}
        />
      </div>

      {/* System Resources */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border">
          <h3 className="font-bold text-lg mb-4 flex items-center">
            <CpuChipIcon className="w-5 h-5 mr-2 text-purple-600" />
            CPU Usage
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Current</span>
              <span className="font-semibold">{metrics.cpuUsage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  metrics.cpuUsage > 80 ? 'bg-red-500' :
                  metrics.cpuUsage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                }`}
                style={{ width: `${metrics.cpuUsage}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border">
          <h3 className="font-bold text-lg mb-4 flex items-center">
            <CircleStackIcon className="w-5 h-5 mr-2 text-blue-600" />
            Memory Usage
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Current</span>
              <span className="font-semibold">{metrics.memoryUsage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  metrics.memoryUsage > 80 ? 'bg-red-500' :
                  metrics.memoryUsage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                }`}
                style={{ width: `${metrics.memoryUsage}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border">
          <h3 className="font-bold text-lg mb-4 flex items-center">
            <SignalIcon className="w-5 h-5 mr-2 text-green-600" />
            Active Connections
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Active Users</span>
              <span className="font-semibold">{metrics.activeUsers}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>DB Connections</span>
              <span className="font-semibold">{metrics.databaseConnections}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Service Status */}
      <div className="bg-white rounded-xl p-6 shadow-lg border">
        <h2 className="text-xl font-bold mb-4">Service Status</h2>
        <div className="space-y-3">
          {services.map((service) => (
            <div key={service.name} className={`p-4 border-2 rounded-lg ${getStatusColor(service.status)}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1">
                  {service.status === 'operational' ? (
                    <CheckCircleIcon className="w-6 h-6" />
                  ) : service.status === 'degraded' ? (
                    <ExclamationTriangleIcon className="w-6 h-6" />
                  ) : (
                    <XCircleIcon className="w-6 h-6" />
                  )}
                  <div className="flex-1">
                    <p className="font-semibold">{service.name}</p>
                    <p className="text-sm">Response Time: {service.responseTime}ms | Uptime: {service.uptime}%</p>
                  </div>
                </div>
                <span className="text-xs capitalize font-semibold px-3 py-1 rounded-full bg-white/50">
                  {service.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Issues */}
      {issues.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-lg border">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <ExclamationTriangleIcon className="w-6 h-6 mr-2 text-orange-600" />
            Active Issues ({issues.length})
          </h2>
          <div className="space-y-3">
            {issues.map((issue) => (
              <div key={issue.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className={`px-2 py-1 text-xs rounded-full font-semibold ${getSeverityColor(issue.severity)}`}>
                        {issue.severity.toUpperCase()}
                      </span>
                      <span className="text-xs text-gray-500">{issue.affectedService}</span>
                    </div>
                    <h3 className="font-semibold">{issue.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{issue.description}</p>
                  </div>
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-semibold capitalize">
                    {issue.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  Detected: {new Date(issue.detectedAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {issues.length === 0 && (
        <div className="bg-green-50 border-2 border-green-200 rounded-xl p-8 text-center">
          <CheckCircleIcon className="w-16 h-16 mx-auto text-green-600 mb-3" />
          <h3 className="text-xl font-bold text-green-900 mb-2">All Systems Operational</h3>
          <p className="text-green-700">No active issues detected</p>
        </div>
      )}
    </div>
  );
};

const MetricCard: React.FC<{
  title: string;
  value: string;
  subtitle: string;
  icon: any;
  color: string;
  good: boolean;
}> = ({ title, value, subtitle, icon: Icon, color, good }) => {
  const colorClasses = {
    green: 'bg-green-50 border-green-200',
    blue: 'bg-blue-50 border-blue-200',
    purple: 'bg-purple-50 border-purple-200',
    red: 'bg-red-50 border-red-200'
  };

  const iconColors = {
    green: 'text-green-600',
    blue: 'text-blue-600',
    purple: 'text-purple-600',
    red: 'text-red-600'
  };

  return (
    <div className={`bg-white rounded-xl p-6 shadow-lg border-2 ${colorClasses[color as keyof typeof colorClasses]}`}>
      <div className="flex items-center justify-between mb-3">
        <Icon className={`w-8 h-8 ${iconColors[color as keyof typeof iconColors]}`} />
        {good ? (
          <CheckCircleIcon className="w-5 h-5 text-green-500" />
        ) : (
          <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500" />
        )}
      </div>
      <h3 className="text-sm font-medium text-gray-600 mb-1">{title}</h3>
      <p className="text-3xl font-bold mb-1">{value}</p>
      <p className="text-xs text-gray-500">{subtitle}</p>
    </div>
  );
};

export default SystemHealth;
