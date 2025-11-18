export interface PlatformAnalytics {
  id: string;
  period: 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: Date;
  endDate: Date;
  
  // User metrics (anonymized)
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
  dailyActiveUsers: number;
  monthlyActiveUsers: number;
  
  // Breakdown by role
  usersByRole: {
    role: 'student' | 'teacher' | 'parent' | 'admin' | 'operator';
    count: number;
    active: number;
  }[];
  
  // School metrics
  totalSchools: number;
  activeSchools: number;
  newSchools: number;
  suspendedSchools: number;
  
  // Geographic distribution
  schoolsByCountry: {
    country: string;
    schoolCount: number;
    userCount: number;
  }[];
  
  schoolsByRegion: {
    region: string;
    schoolCount: number;
    growthRate: number;
  }[];
  
  // Engagement metrics
  avgSessionDuration: number; // minutes
  avgSessionsPerUser: number;
  pageViewsPerSession: number;
  bounceRate: number; // percentage
  
  // Feature adoption
  featureUsage: {
    featureName: string;
    activeUsers: number;
    adoptionRate: number; // percentage
    avgUsagePerUser: number;
  }[];
  
  // Performance metrics
  avgPageLoadTime: number; // ms
  avgApiResponseTime: number; // ms
  errorRate: number; // percentage
  
  calculatedAt: Date;
}

export interface SchoolComparisonMetrics {
  id: string;
  schoolId: string;
  schoolName: string;
  
  // Opt-in status
  optedInToComparison: boolean;
  optedInAt?: Date;
  
  // Anonymized rankings
  overallRank?: number; // percentile
  categoryRanks: {
    category: 'engagement' | 'academic' | 'attendance' | 'communication' | 'adoption';
    rank: number; // percentile
    score: number;
  }[];
  
  // Benchmarks (anonymized)
  avgStudentEngagement: number; // percentage
  avgParentEngagement: number; // percentage
  avgTeacherActivityScore: number;
  avgAttendanceRate: number; // percentage
  
  // Feature usage comparison
  featureUsageScore: number; // 0-100
  advancedFeaturesUsed: number;
  totalFeaturesAvailable: number;
  
  // Peer group (similar size schools)
  peerGroupAvgEngagement: number;
  peerGroupAvgAttendance: number;
  comparisonToPeers: 'below_average' | 'average' | 'above_average' | 'top_performer';
  
  // Insights
  strengths: string[];
  improvementAreas: string[];
  
  calculatedAt: Date;
}

export interface PredictiveAnalytics {
  id: string;
  type: 'churn_prediction' | 'upsell_opportunity' | 'engagement_risk' | 'growth_forecast';
  
  // Churn prediction
  schoolId?: string;
  schoolName?: string;
  churnRisk: 'low' | 'medium' | 'high';
  churnProbability: number; // percentage
  churnIndicators: string[];
  recommendedActions: string[];
  
  // Upsell opportunity
  upsellLikelihood?: number; // percentage
  suggestedTier?: 'basic' | 'premium' | 'enterprise';
  upsellReasons?: string[];
  
  // Engagement risk
  engagementScore?: number; // 0-100
  engagementTrend: 'increasing' | 'stable' | 'declining';
  disengagementIndicators?: string[];
  
  // Growth forecast
  forecastedGrowth?: number; // percentage
  forecastConfidence?: number; // percentage
  growthDrivers?: string[];
  
  // Model details
  modelVersion: string;
  confidence: number; // percentage
  lastTrainedAt: Date;
  
  calculatedAt: Date;
  validUntil: Date;
}

export interface UsageMetrics {
  id: string;
  schoolId: string;
  period: 'daily' | 'weekly' | 'monthly';
  startDate: Date;
  endDate: Date;
  
  // Login metrics
  totalLogins: number;
  uniqueUsersLoggedIn: number;
  avgLoginsPerUser: number;
  loginsByRole: {
    role: string;
    count: number;
  }[];
  
  // Feature usage
  featuresUsed: {
    feature: string;
    usageCount: number;
    uniqueUsers: number;
    avgTimeSpent: number; // minutes
  }[];
  
  // API usage
  apiRequestsCount: number;
  apiRequestsByEndpoint: {
    endpoint: string;
    count: number;
    avgResponseTime: number;
  }[];
  
  // Storage usage
  storageUsedGB: number;
  storageGrowthGB: number;
  filesUploaded: number;
  avgFileSizeMB: number;
  
  // Bandwidth
  bandwidthUsedGB: number;
  bandwidthByAction: {
    action: string;
    bandwidth: number;
  }[];
  
  calculatedAt: Date;
}

export interface AcademicBenchmarks {
  id: string;
  period: 'semester' | 'year';
  startDate: Date;
  endDate: Date;
  
  // Anonymized aggregate data
  avgGradeAcrossPlatform: number;
  avgAttendanceRate: number; // percentage
  
  // Grade distribution (anonymized)
  gradeDistribution: {
    grade: string;
    percentage: number;
  }[];
  
  // Subject performance (anonymized)
  subjectPerformance: {
    subject: string;
    avgGrade: number;
    stdDeviation: number;
  }[];
  
  // Attendance patterns (anonymized)
  attendanceByDayOfWeek: {
    day: string;
    avgAttendance: number;
  }[];
  
  // Assignment metrics (anonymized)
  avgAssignmentSubmissionRate: number;
  avgAssignmentScore: number;
  avgTimeToSubmission: number; // days
  
  calculatedAt: Date;
}

export interface RevenueForecasting {
  id: string;
  forecastPeriod: 'quarter' | 'year';
  startDate: Date;
  endDate: Date;
  
  // Revenue projections
  forecastedRevenue: number;
  confidenceInterval: {
    low: number;
    medium: number;
    high: number;
  };
  
  // Breakdown
  forecastByTier: {
    tier: 'free' | 'basic' | 'premium' | 'enterprise';
    revenue: number;
    schoolCount: number;
  }[];
  
  // Growth assumptions
  assumedChurnRate: number; // percentage
  assumedGrowthRate: number; // percentage
  assumedUpgradeRate: number; // percentage
  
  // Scenarios
  scenarios: {
    name: 'pessimistic' | 'realistic' | 'optimistic';
    revenue: number;
    assumptions: string[];
  }[];
  
  // Historical accuracy
  previousForecast?: number;
  actualRevenue?: number;
  forecastAccuracy?: number; // percentage
  
  calculatedAt: Date;
}
