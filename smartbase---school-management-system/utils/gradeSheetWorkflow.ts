/**
 * Grade Sheet Workflow Management
 * 
 * Handles status tracking and transitions for the complete master grade sheet workflow:
 * 1. Template Creation → 2. Assignment → 3. Teacher Filling → 4. Admin Review → 5. Publication → 6. Archival
 */

export type WorkflowStatus = 
  | 'template_created'
  | 'assigned_to_teacher'
  | 'teacher_filling'
  | 'submitted_for_review'
  | 'admin_reviewing'
  | 'revision_requested'
  | 'approved'
  | 'rejected'
  | 'published_to_students'
  | 'archived';

export type WorkflowActor = 'admin' | 'teacher' | 'system';

export interface WorkflowTransition {
  from: WorkflowStatus;
  to: WorkflowStatus;
  actor: WorkflowActor;
  timestamp: string;
  notes?: string;
  metadata?: Record<string, any>;
}

export interface GradeSheetWorkflow {
  gradeSheetId: string;
  currentStatus: WorkflowStatus;
  history: WorkflowTransition[];
  createdAt: string;
  updatedAt: string;
  metadata?: {
    teacherId?: string;
    teacherName?: string;
    adminId?: string;
    adminName?: string;
    studentCount?: number;
    completionPercentage?: number;
  };
}

/**
 * Valid workflow transitions
 * Defines which status can transition to which other statuses
 */
const VALID_TRANSITIONS: Record<WorkflowStatus, WorkflowStatus[]> = {
  template_created: ['assigned_to_teacher'],
  assigned_to_teacher: ['teacher_filling'],
  teacher_filling: ['submitted_for_review'],
  submitted_for_review: ['admin_reviewing'],
  admin_reviewing: ['approved', 'rejected', 'revision_requested'],
  revision_requested: ['teacher_filling'],
  approved: ['published_to_students'],
  rejected: ['archived'],
  published_to_students: ['archived'],
  archived: [], // Terminal state
};

/**
 * Define which actors can perform which transitions
 */
const TRANSITION_PERMISSIONS: Record<string, WorkflowActor[]> = {
  'template_created->assigned_to_teacher': ['admin'],
  'assigned_to_teacher->teacher_filling': ['teacher', 'system'],
  'teacher_filling->submitted_for_review': ['teacher'],
  'submitted_for_review->admin_reviewing': ['admin', 'system'],
  'admin_reviewing->approved': ['admin'],
  'admin_reviewing->rejected': ['admin'],
  'admin_reviewing->revision_requested': ['admin'],
  'revision_requested->teacher_filling': ['teacher'],
  'approved->published_to_students': ['admin', 'system'],
  'rejected->archived': ['system'],
  'published_to_students->archived': ['admin', 'system'],
};

/**
 * Create a new workflow for a grade sheet
 */
export function createWorkflow(
  gradeSheetId: string,
  metadata?: GradeSheetWorkflow['metadata']
): GradeSheetWorkflow {
  const now = new Date().toISOString();
  
  return {
    gradeSheetId,
    currentStatus: 'template_created',
    history: [
      {
        from: 'template_created' as WorkflowStatus,
        to: 'template_created' as WorkflowStatus,
        actor: 'admin' as WorkflowActor,
        timestamp: now,
        notes: 'Workflow created',
      },
    ],
    createdAt: now,
    updatedAt: now,
    metadata: metadata || {},
  };
}

/**
 * Validate if a transition is allowed based on current status
 */
export function isValidTransition(
  from: WorkflowStatus,
  to: WorkflowStatus
): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) || false;
}

/**
 * Check if an actor has permission to perform a transition
 */
export function hasTransitionPermission(
  from: WorkflowStatus,
  to: WorkflowStatus,
  actor: WorkflowActor
): boolean {
  const key = `${from}->${to}`;
  const allowedActors = TRANSITION_PERMISSIONS[key];
  
  if (!allowedActors) {
    return false;
  }
  
  return allowedActors.includes(actor);
}

/**
 * Transition a grade sheet to a new status
 * 
 * @throws Error if transition is invalid or actor lacks permission
 */
export function transitionWorkflow(
  workflow: GradeSheetWorkflow,
  newStatus: WorkflowStatus,
  actor: WorkflowActor,
  notes?: string,
  metadata?: Record<string, any>
): GradeSheetWorkflow {
  const currentStatus = workflow.currentStatus;
  
  // Validate transition
  if (!isValidTransition(currentStatus, newStatus)) {
    throw new Error(
      `Invalid transition from ${currentStatus} to ${newStatus}. ` +
      `Allowed transitions: ${VALID_TRANSITIONS[currentStatus]?.join(', ') || 'none'}`
    );
  }
  
  // Validate permission
  if (!hasTransitionPermission(currentStatus, newStatus, actor)) {
    throw new Error(
      `Actor ${actor} does not have permission to transition from ${currentStatus} to ${newStatus}`
    );
  }

  const transition: WorkflowTransition = {
    from: currentStatus,
    to: newStatus,
    actor,
    timestamp: new Date().toISOString(),
    notes,
    metadata,
  };

  return {
    ...workflow,
    currentStatus: newStatus,
    history: [...workflow.history, transition],
    updatedAt: new Date().toISOString(),
    metadata: metadata ? { ...workflow.metadata, ...metadata } : workflow.metadata,
  };
}

/**
 * Get user-friendly status labels
 */
export function getStatusLabel(status: WorkflowStatus): string {
  const labels: Record<WorkflowStatus, string> = {
    template_created: 'Template Created',
    assigned_to_teacher: 'Assigned to Teacher',
    teacher_filling: 'Teacher Filling Grades',
    submitted_for_review: 'Submitted for Review',
    admin_reviewing: 'Under Admin Review',
    revision_requested: 'Revision Requested',
    approved: 'Approved',
    rejected: 'Rejected',
    published_to_students: 'Published to Students',
    archived: 'Archived',
  };
  return labels[status] || status;
}

/**
 * Get status descriptions for user display
 */
export function getStatusDescription(status: WorkflowStatus): string {
  const descriptions: Record<WorkflowStatus, string> = {
    template_created: 'Template has been created and is ready to be assigned',
    assigned_to_teacher: 'Template has been assigned to a teacher',
    teacher_filling: 'Teacher is currently filling in student grades',
    submitted_for_review: 'Teacher has submitted the grade sheet for admin review',
    admin_reviewing: 'Admin is reviewing the submitted grade sheet',
    revision_requested: 'Admin has requested revisions to the grade sheet',
    approved: 'Grade sheet has been approved by admin',
    rejected: 'Grade sheet has been rejected',
    published_to_students: 'Grades have been published to student accounts',
    archived: 'Grade sheet has been archived',
  };
  return descriptions[status] || '';
}

/**
 * Get status color for UI representation
 */
export function getStatusColor(status: WorkflowStatus): string {
  const colors: Record<WorkflowStatus, string> = {
    template_created: 'gray',
    assigned_to_teacher: 'blue',
    teacher_filling: 'yellow',
    submitted_for_review: 'orange',
    admin_reviewing: 'purple',
    revision_requested: 'amber',
    approved: 'emerald',
    rejected: 'red',
    published_to_students: 'green',
    archived: 'gray',
  };
  return colors[status] || 'gray';
}

/**
 * Get CSS classes for status badges
 */
export function getStatusBadgeClasses(status: WorkflowStatus): string {
  const baseClasses = 'px-2 py-1 text-xs font-semibold rounded-full';
  const color = getStatusColor(status);
  
  const colorClasses: Record<string, string> = {
    gray: 'bg-gray-100 text-gray-700',
    blue: 'bg-blue-100 text-blue-700',
    yellow: 'bg-yellow-100 text-yellow-700',
    orange: 'bg-orange-100 text-orange-700',
    purple: 'bg-purple-100 text-purple-700',
    amber: 'bg-amber-100 text-amber-700',
    emerald: 'bg-emerald-100 text-emerald-700',
    red: 'bg-red-100 text-red-700',
    green: 'bg-green-100 text-green-700',
  };
  
  return `${baseClasses} ${colorClasses[color] || colorClasses.gray}`;
}

/**
 * Get the next possible statuses for a given current status
 */
export function getNextPossibleStatuses(currentStatus: WorkflowStatus): WorkflowStatus[] {
  return VALID_TRANSITIONS[currentStatus] || [];
}

/**
 * Get actions available to an actor for a given status
 */
export function getAvailableActions(
  currentStatus: WorkflowStatus,
  actor: WorkflowActor
): Array<{ status: WorkflowStatus; label: string }> {
  const possibleStatuses = getNextPossibleStatuses(currentStatus);
  
  return possibleStatuses
    .filter(status => hasTransitionPermission(currentStatus, status, actor))
    .map(status => ({
      status,
      label: getActionLabel(currentStatus, status),
    }));
}

/**
 * Get action label for transitions
 */
function getActionLabel(from: WorkflowStatus, to: WorkflowStatus): string {
  const key = `${from}->${to}`;
  const labels: Record<string, string> = {
    'template_created->assigned_to_teacher': 'Assign to Teacher',
    'assigned_to_teacher->teacher_filling': 'Start Filling Grades',
    'teacher_filling->submitted_for_review': 'Submit for Review',
    'submitted_for_review->admin_reviewing': 'Start Review',
    'admin_reviewing->approved': 'Approve',
    'admin_reviewing->rejected': 'Reject',
    'admin_reviewing->revision_requested': 'Request Revision',
    'revision_requested->teacher_filling': 'Resume Editing',
    'approved->published_to_students': 'Publish to Students',
    'rejected->archived': 'Archive',
    'published_to_students->archived': 'Archive',
  };
  
  return labels[key] || `Move to ${getStatusLabel(to)}`;
}

/**
 * Calculate workflow duration
 */
export function getWorkflowDuration(workflow: GradeSheetWorkflow): {
  total: number;
  byStatus: Record<WorkflowStatus, number>;
} {
  const byStatus: Record<string, number> = {};
  
  for (let i = 0; i < workflow.history.length - 1; i++) {
    const current = workflow.history[i];
    const next = workflow.history[i + 1];
    
    const duration =
      new Date(next.timestamp).getTime() - new Date(current.timestamp).getTime();
    
    byStatus[current.to] = (byStatus[current.to] || 0) + duration;
  }
  
  // Add current status duration
  if (workflow.history.length > 0) {
    const lastTransition = workflow.history[workflow.history.length - 1];
    const currentDuration =
      Date.now() - new Date(lastTransition.timestamp).getTime();
    byStatus[workflow.currentStatus] =
      (byStatus[workflow.currentStatus] || 0) + currentDuration;
  }
  
  const total = Object.values(byStatus).reduce((sum, d) => sum + d, 0);
  
  return {
    total,
    byStatus: byStatus as Record<WorkflowStatus, number>,
  };
}

/**
 * Format duration in human-readable form
 */
export function formatDuration(milliseconds: number): string {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) {
    return `${days} day${days > 1 ? 's' : ''}`;
  } else if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''}`;
  } else if (minutes > 0) {
    return `${minutes} minute${minutes > 1 ? 's' : ''}`;
  } else {
    return `${seconds} second${seconds > 1 ? 's' : ''}`;
  }
}

/**
 * Check if workflow is in a terminal state
 */
export function isTerminalState(status: WorkflowStatus): boolean {
  return status === 'archived' || status === 'rejected';
}

/**
 * Check if workflow is awaiting action from a specific actor
 */
export function isAwaitingAction(
  workflow: GradeSheetWorkflow,
  actor: WorkflowActor
): boolean {
  const availableActions = getAvailableActions(workflow.currentStatus, actor);
  return availableActions.length > 0;
}

/**
 * Get workflow progress percentage (0-100)
 */
export function getWorkflowProgress(status: WorkflowStatus): number {
  const progressMap: Record<WorkflowStatus, number> = {
    template_created: 10,
    assigned_to_teacher: 20,
    teacher_filling: 40,
    submitted_for_review: 60,
    admin_reviewing: 70,
    revision_requested: 50, // Back to middle
    approved: 80,
    rejected: 100, // Completed (but rejected)
    published_to_students: 100,
    archived: 100,
  };
  
  return progressMap[status] || 0;
}

/**
 * Export workflow history to CSV format
 */
export function exportWorkflowHistory(workflow: GradeSheetWorkflow): string {
  const headers = ['Timestamp', 'From Status', 'To Status', 'Actor', 'Notes'];
  const rows = workflow.history.map(transition => [
    new Date(transition.timestamp).toLocaleString(),
    getStatusLabel(transition.from),
    getStatusLabel(transition.to),
    transition.actor,
    transition.notes || '',
  ]);
  
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n');
  
  return csvContent;
}

/**
 * Get statistics for multiple workflows
 */
export function getWorkflowStatistics(workflows: GradeSheetWorkflow[]): {
  byStatus: Record<WorkflowStatus, number>;
  averageDuration: number;
  totalWorkflows: number;
  completedWorkflows: number;
  rejectedWorkflows: number;
} {
  const byStatus: Record<string, number> = {};
  let totalDuration = 0;
  let completed = 0;
  let rejected = 0;
  
  workflows.forEach(workflow => {
    byStatus[workflow.currentStatus] = (byStatus[workflow.currentStatus] || 0) + 1;
    
    const duration = getWorkflowDuration(workflow);
    totalDuration += duration.total;
    
    if (workflow.currentStatus === 'published_to_students' || workflow.currentStatus === 'archived') {
      completed++;
    }
    if (workflow.currentStatus === 'rejected') {
      rejected++;
    }
  });
  
  return {
    byStatus: byStatus as Record<WorkflowStatus, number>,
    averageDuration: workflows.length > 0 ? totalDuration / workflows.length : 0,
    totalWorkflows: workflows.length,
    completedWorkflows: completed,
    rejectedWorkflows: rejected,
  };
}
