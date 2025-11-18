import React from 'react';
import { getAnalytics, logEvent, setUserProperties, setUserId } from 'firebase/analytics';
import { app } from '../config/firebase';

// Initialize Analytics
let analytics: ReturnType<typeof getAnalytics> | null = null;

try {
  if (typeof window !== 'undefined') {
    analytics = getAnalytics(app);
  }
} catch (error) {
  console.warn('Analytics not available:', error);
}

/**
 * Analytics Event Tracking Utility
 * 
 * Provides easy-to-use functions for tracking user behavior and app events
 */

// ============================================
// USER EVENTS
// ============================================

export const trackLogin = (method: string, userId: string, role: string) => {
  if (!analytics) return;
  
  logEvent(analytics, 'login', {
    method,
    user_role: role
  });
  
  setUserId(analytics, userId);
  setUserProperties(analytics, {
    role,
    login_method: method
  });
};

export const trackLogout = () => {
  if (!analytics) return;
  logEvent(analytics, 'logout');
};

export const trackSignUp = (method: string, role: string) => {
  if (!analytics) return;
  logEvent(analytics, 'sign_up', {
    method,
    user_role: role
  });
};

// ============================================
// ACADEMIC EVENTS
// ============================================

export const trackGradeView = (subject: string, grade: number) => {
  if (!analytics) return;
  logEvent(analytics, 'view_grade', {
    subject,
    grade_value: grade
  });
};

export const trackAssignmentSubmit = (assignmentId: string, subject: string) => {
  if (!analytics) return;
  logEvent(analytics, 'submit_assignment', {
    assignment_id: assignmentId,
    subject
  });
};

export const trackAssignmentCreate = (subject: string, dueDate: string) => {
  if (!analytics) return;
  logEvent(analytics, 'create_assignment', {
    subject,
    due_date: dueDate
  });
};

export const trackAttendanceMark = (status: string, classId: string) => {
  if (!analytics) return;
  logEvent(analytics, 'mark_attendance', {
    status,
    class_id: classId
  });
};

// ============================================
// NAVIGATION EVENTS
// ============================================

export const trackPageView = (pageName: string, pageTitle: string) => {
  if (!analytics) return;
  logEvent(analytics, 'page_view', {
    page_name: pageName,
    page_title: pageTitle
  });
};

export const trackNavigation = (from: string, to: string) => {
  if (!analytics) return;
  logEvent(analytics, 'navigate', {
    from_page: from,
    to_page: to
  });
};

// ============================================
// USER INTERACTION EVENTS
// ============================================

export const trackButtonClick = (buttonName: string, page: string) => {
  if (!analytics) return;
  logEvent(analytics, 'button_click', {
    button_name: buttonName,
    page
  });
};

export const trackSearch = (searchTerm: string, category?: string) => {
  if (!analytics) return;
  logEvent(analytics, 'search', {
    search_term: searchTerm,
    category: category || 'general'
  });
};

export const trackDownload = (fileName: string, fileType: string) => {
  if (!analytics) return;
  logEvent(analytics, 'file_download', {
    file_name: fileName,
    file_type: fileType
  });
};

export const trackUpload = (fileName: string, fileType: string, size: number) => {
  if (!analytics) return;
  logEvent(analytics, 'file_upload', {
    file_name: fileName,
    file_type: fileType,
    file_size: size
  });
};

// ============================================
// NOTIFICATION EVENTS
// ============================================

export const trackNotificationReceived = (notificationType: string) => {
  if (!analytics) return;
  logEvent(analytics, 'notification_received', {
    notification_type: notificationType
  });
};

export const trackNotificationClick = (notificationType: string) => {
  if (!analytics) return;
  logEvent(analytics, 'notification_click', {
    notification_type: notificationType
  });
};

// ============================================
// ERROR TRACKING
// ============================================

export const trackError = (errorType: string, errorMessage: string, page?: string) => {
  if (!analytics) return;
  logEvent(analytics, 'error', {
    error_type: errorType,
    error_message: errorMessage,
    page: page || 'unknown'
  });
};

export const trackApiError = (endpoint: string, statusCode: number, errorMessage: string) => {
  if (!analytics) return;
  logEvent(analytics, 'api_error', {
    endpoint,
    status_code: statusCode,
    error_message: errorMessage
  });
};

// ============================================
// FEATURE USAGE TRACKING
// ============================================

export const trackFeatureUsage = (featureName: string, action: string) => {
  if (!analytics) return;
  logEvent(analytics, 'feature_usage', {
    feature_name: featureName,
    action
  });
};

export const trackAIFeatureUsage = (feature: 'tutor' | 'career' | 'assistant' | 'story_weaver', duration?: number) => {
  if (!analytics) return;
  logEvent(analytics, 'ai_feature_usage', {
    ai_feature: feature,
    duration_seconds: duration
  });
};

// ============================================
// PAYMENT EVENTS
// ============================================

export const trackPaymentInitiated = (amount: number, paymentMethod: string) => {
  if (!analytics) return;
  logEvent(analytics, 'payment_initiated', {
    value: amount,
    currency: 'USD',
    payment_method: paymentMethod
  });
};

export const trackPaymentCompleted = (amount: number, paymentId: string) => {
  if (!analytics) return;
  logEvent(analytics, 'purchase', {
    value: amount,
    currency: 'USD',
    transaction_id: paymentId
  });
};

// ============================================
// ENGAGEMENT METRICS
// ============================================

export const trackSessionDuration = (durationSeconds: number) => {
  if (!analytics) return;
  logEvent(analytics, 'session_duration', {
    duration_seconds: durationSeconds
  });
};

export const trackTimeOnPage = (pageName: string, durationSeconds: number) => {
  if (!analytics) return;
  logEvent(analytics, 'time_on_page', {
    page_name: pageName,
    duration_seconds: durationSeconds
  });
};

// ============================================
// CUSTOM EVENT TRACKER
// ============================================

export const trackCustomEvent = (eventName: string, params?: Record<string, any>) => {
  if (!analytics) return;
  logEvent(analytics, eventName, params);
};

// ============================================
// USER PROPERTIES
// ============================================

export const setUserProperty = (propertyName: string, value: string) => {
  if (!analytics) return;
  setUserProperties(analytics, {
    [propertyName]: value
  });
};

export const setUserRole = (role: string) => {
  if (!analytics) return;
  setUserProperties(analytics, { user_role: role });
};

export const setUserSchool = (schoolId: string, schoolName: string) => {
  if (!analytics) return;
  setUserProperties(analytics, {
    school_id: schoolId,
    school_name: schoolName
  });
};

// ============================================
// PERFORMANCE TRACKING
// ============================================

export const trackPerformance = (metricName: string, value: number, unit: string = 'ms') => {
  if (!analytics) return;
  logEvent(analytics, 'performance_metric', {
    metric_name: metricName,
    value,
    unit
  });
};

export const trackLoadTime = (pageName: string, loadTimeMs: number) => {
  if (!analytics) return;
  logEvent(analytics, 'page_load_time', {
    page_name: pageName,
    load_time_ms: loadTimeMs
  });
};

/**
 * React Hook for automatic page view tracking
 */
export const usePageTracking = (pageName: string) => {
  const [startTime] = React.useState(Date.now());

  React.useEffect(() => {
    trackPageView(pageName, document.title);

    return () => {
      const duration = Math.floor((Date.now() - startTime) / 1000);
      trackTimeOnPage(pageName, duration);
    };
  }, [pageName, startTime]);
};

/**
 * Analytics Debug Mode Toggle
 */
export const setAnalyticsDebugMode = (enabled: boolean) => {
  if (typeof window !== 'undefined') {
    (window as any).GA_DEBUG_MODE = enabled;
  }
};
