export interface PlatformHealth {
  id: string;
  timestamp: Date;
  
  // Server metrics
  servers: {
    id: string;
    name: string;
    status: 'healthy' | 'degraded' | 'down';
    cpu: number; // percentage
    memory: number; // percentage
    disk: number; // percentage
    uptime: number; // seconds
    activeConnections: number;
    requestsPerSecond: number;
  }[];
  
  // API metrics
  apiMetrics: {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    averageResponseTime: number; // ms
    p95ResponseTime: number; // ms
    p99ResponseTime: number; // ms
    errorRate: number; // percentage
  };
  
  // Database metrics
  databaseMetrics: {
    connectionPoolSize: number;
    activeConnections: number;
    queuedQueries: number;
    slowQueries: number; // count
    averageQueryTime: number; // ms
    replicationLag: number; // seconds
    storageUsed: number; // GB
  };
  
  // School resource usage
  topResourceConsumers: {
    schoolId: string;
    schoolName: string;
    cpuUsage: number;
    bandwidth: number; // MB
    storageUsed: number; // GB
    apiRequests: number;
  }[];
  
  // Overall status
  overallStatus: 'healthy' | 'degraded' | 'critical';
  alerts: {
    id: string;
    severity: 'info' | 'warning' | 'critical';
    message: string;
    timestamp: Date;
    resolved: boolean;
  }[];
}

export interface BackupStatus {
  id: string;
  schoolId?: string; // null for platform-wide backup
  type: 'full' | 'incremental' | 'differential';
  status: 'scheduled' | 'in_progress' | 'completed' | 'failed';
  startTime: Date;
  endTime?: Date;
  sizeGB: number;
  location: string; // storage location
  region: string; // data center region
  verified: boolean;
  retentionDays: number;
  errorMessage?: string;
  createdAt: Date;
}

export interface MaintenanceWindow {
  id: string;
  title: string;
  description: string;
  type: 'scheduled' | 'emergency';
  affectedServices: string[];
  affectedSchools?: string[]; // null = all schools
  
  // Timing
  scheduledStart: Date;
  scheduledEnd: Date;
  actualStart?: Date;
  actualEnd?: Date;
  
  // Status
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  
  // Notifications
  notificationsSent: boolean;
  notifiedAt?: Date;
  advanceNoticeHours: number;
  
  // Impact
  expectedDowntime: number; // minutes
  actualDowntime?: number; // minutes
  
  createdAt: Date;
  updatedAt: Date;
}

export interface ScalingConfig {
  id: string;
  service: 'web_servers' | 'api_servers' | 'database' | 'storage';
  
  // Auto-scaling rules
  enabled: boolean;
  minInstances: number;
  maxInstances: number;
  currentInstances: number;
  
  // Trigger thresholds
  scaleUpThreshold: number; // percentage
  scaleDownThreshold: number; // percentage
  metricType: 'cpu' | 'memory' | 'requests_per_second' | 'queue_depth';
  
  // Cooldown
  scaleUpCooldownMinutes: number;
  scaleDownCooldownMinutes: number;
  
  // Last scaling event
  lastScalingAction?: 'scale_up' | 'scale_down';
  lastScalingTime?: Date;
  
  updatedAt: Date;
}

export interface DisasterRecoveryPlan {
  id: string;
  name: string;
  description: string;
  
  // Recovery objectives
  rto: number; // Recovery Time Objective in minutes
  rpo: number; // Recovery Point Objective in minutes
  
  // Replication
  primaryRegion: string;
  secondaryRegions: string[];
  replicationEnabled: boolean;
  replicationLag: number; // seconds
  
  // Failover
  failoverType: 'automatic' | 'manual';
  failoverTriggers: string[];
  lastFailoverTest?: Date;
  lastFailoverTestResult?: 'success' | 'failed';
  
  // Recovery procedures
  procedures: {
    step: number;
    action: string;
    estimatedDuration: number; // minutes
    automatable: boolean;
  }[];
  
  // Testing
  testFrequencyDays: number;
  nextTestDate: Date;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface IncidentReport {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  
  // Classification
  category: 'performance' | 'availability' | 'security' | 'data' | 'integration';
  affectedServices: string[];
  affectedSchools: string[]; // school IDs
  
  // Timeline
  detectedAt: Date;
  acknowledgedAt?: Date;
  resolvedAt?: Date;
  closedAt?: Date;
  
  // Impact
  usersAffected: number;
  downtime: number; // minutes
  dataLoss: boolean;
  
  // Response
  status: 'detected' | 'investigating' | 'identified' | 'monitoring' | 'resolved' | 'closed';
  assignedTo?: string;
  rootCause?: string;
  resolution?: string;
  
  // Prevention
  preventiveMeasures: string[];
  followUpTasks: string[];
  
  // Communication
  publicStatusPage: boolean;
  schoolsNotified: boolean;
  postMortemRequired: boolean;
  
  createdAt: Date;
  updatedAt: Date;
}
