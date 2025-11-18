export interface APIKey {
  id: string;
  schoolId: string;
  schoolName: string;
  
  // Key details
  name: string;
  key: string; // hashed
  keyPreview: string; // first/last chars for display
  
  // Permissions
  permissions: string[];
  scopes: ('read' | 'write' | 'delete')[];
  
  // Rate limiting
  rateLimit: number; // requests per hour
  rateLimitPeriod: 'hour' | 'day';
  
  // Usage tracking
  lastUsedAt?: Date;
  totalRequests: number;
  requestsThisMonth: number;
  
  // Security
  ipWhitelist?: string[];
  allowedOrigins?: string[];
  
  // Status
  active: boolean;
  expiresAt?: Date;
  revokedAt?: Date;
  revokedBy?: string;
  revokedReason?: string;
  
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface APIUsageLog {
  id: string;
  apiKeyId: string;
  schoolId: string;
  
  // Request details
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  queryParams?: Record<string, any>;
  
  // Response
  statusCode: number;
  responseTime: number; // ms
  
  // Client
  ipAddress: string;
  userAgent: string;
  origin?: string;
  
  // Rate limiting
  rateLimitRemaining: number;
  rateLimitReset: Date;
  
  // Error tracking
  error?: string;
  errorMessage?: string;
  
  timestamp: Date;
}

export interface Webhook {
  id: string;
  schoolId: string;
  
  // Webhook details
  name: string;
  url: string;
  secret: string; // for HMAC signature
  
  // Events
  events: string[]; // event types to subscribe to
  
  // Status
  active: boolean;
  verified: boolean;
  verifiedAt?: Date;
  
  // Delivery
  retryAttempts: number;
  maxRetries: number;
  retryBackoffSeconds: number;
  
  // Stats
  totalDeliveries: number;
  successfulDeliveries: number;
  failedDeliveries: number;
  lastDeliveryAt?: Date;
  lastDeliveryStatus?: 'success' | 'failed';
  
  // Security
  ipWhitelist?: string[];
  
  createdAt: Date;
  updatedAt: Date;
}

export interface WebhookDelivery {
  id: string;
  webhookId: string;
  schoolId: string;
  
  // Event
  event: string;
  eventId: string;
  payload: Record<string, any>;
  
  // Delivery
  url: string;
  method: 'POST';
  headers: Record<string, string>;
  
  // Response
  statusCode?: number;
  responseBody?: string;
  responseTime?: number; // ms
  
  // Status
  status: 'pending' | 'delivered' | 'failed' | 'retrying';
  attempt: number;
  maxAttempts: number;
  
  // Retry
  nextRetryAt?: Date;
  lastAttemptAt?: Date;
  errorMessage?: string;
  
  // Security
  signature: string; // HMAC signature
  
  createdAt: Date;
  deliveredAt?: Date;
}

export interface ThirdPartyIntegration {
  id: string;
  name: string;
  slug: string;
  description: string;
  
  // Provider
  provider: string;
  category: 'lms' | 'payment' | 'communication' | 'hr' | 'analytics' | 'storage' | 'other';
  
  // Status
  status: 'approved' | 'pending' | 'deprecated';
  preApproved: boolean;
  
  // Configuration
  authType: 'oauth' | 'api_key' | 'basic' | 'custom';
  configSchema: Record<string, any>; // JSON schema for config
  
  // Permissions required
  requiredPermissions: string[];
  requiredScopes: string[];
  
  // Documentation
  documentationUrl: string;
  setupGuide: string;
  logoUrl: string;
  
  // Support
  supportEmail: string;
  supportUrl?: string;
  
  // Usage
  installedBySchools: number;
  averageRating?: number;
  reviewCount?: number;
  
  // Lifecycle
  deprecated: boolean;
  deprecationDate?: Date;
  replacedBy?: string; // integration ID
  
  createdAt: Date;
  updatedAt: Date;
}

export interface IntegrationInstallation {
  id: string;
  schoolId: string;
  integrationId: string;
  integrationName: string;
  
  // Configuration
  config: Record<string, any>;
  credentials?: Record<string, string>; // encrypted
  
  // OAuth (if applicable)
  oauthAccessToken?: string;
  oauthRefreshToken?: string;
  oauthExpiresAt?: Date;
  
  // Status
  active: boolean;
  installedBy: string;
  installedAt: Date;
  lastSyncAt?: Date;
  
  // Health
  healthStatus: 'healthy' | 'warning' | 'error';
  lastError?: string;
  lastErrorAt?: Date;
  
  // Usage
  totalSyncCount: number;
  successfulSyncs: number;
  failedSyncs: number;
  
  // Logs
  syncLogs: {
    id: string;
    startedAt: Date;
    completedAt?: Date;
    status: 'success' | 'failed' | 'partial';
    recordsSynced: number;
    errors?: string[];
  }[];
  
  updatedAt: Date;
  uninstalledAt?: Date;
}

export interface OAuthApp {
  id: string;
  name: string;
  description: string;
  
  // OAuth credentials
  clientId: string;
  clientSecret: string; // hashed
  
  // URLs
  redirectUris: string[];
  webhookUrl?: string;
  
  // Permissions
  scopes: string[];
  allowedGrants: ('authorization_code' | 'refresh_token' | 'client_credentials')[];
  
  // School association
  createdBySchoolId?: string; // if school-created
  installedBySchools: string[]; // school IDs
  
  // Status
  active: boolean;
  verified: boolean;
  
  // Platform approval
  platformApproved: boolean;
  approvedAt?: Date;
  approvedBy?: string;
  
  // Usage
  totalAuthorizations: number;
  activeAuthorizations: number;
  
  // Security
  requirePKCE: boolean;
  allowedOrigins?: string[];
  
  createdAt: Date;
  updatedAt: Date;
}

export interface DeveloperPortalUser {
  id: string;
  email: string;
  name: string;
  
  // Organization
  organizationName?: string;
  schoolId?: string;
  
  // Status
  active: boolean;
  verified: boolean;
  verifiedAt?: Date;
  
  // Access
  roles: ('developer' | 'partner' | 'admin')[];
  
  // API keys managed
  apiKeys: string[]; // API key IDs
  oauthApps: string[]; // OAuth app IDs
  
  // Activity
  lastLoginAt?: Date;
  lastActivityAt?: Date;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface IntegrationMarketplaceListing {
  id: string;
  integrationId: string;
  
  // Listing details
  title: string;
  shortDescription: string;
  longDescription: string;
  
  // Media
  screenshots: string[];
  videoUrl?: string;
  demoUrl?: string;
  
  // Pricing
  pricingModel: 'free' | 'freemium' | 'paid' | 'contact';
  price?: number;
  pricingDetails?: string;
  
  // Categories & tags
  categories: string[];
  tags: string[];
  
  // Requirements
  minimumTier?: 'free' | 'basic' | 'premium' | 'enterprise';
  compatibleRegions?: string[];
  
  // Ratings & reviews
  averageRating: number;
  ratingCount: number;
  reviews: {
    id: string;
    schoolId: string;
    rating: number;
    comment: string;
    createdAt: Date;
  }[];
  
  // Metrics
  views: number;
  installs: number;
  activeInstalls: number;
  
  // Status
  featured: boolean;
  verified: boolean;
  published: boolean;
  publishedAt?: Date;
  
  createdAt: Date;
  updatedAt: Date;
}
