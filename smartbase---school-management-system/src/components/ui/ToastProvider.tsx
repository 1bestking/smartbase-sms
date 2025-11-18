import { Toaster, toast as hotToast } from 'react-hot-toast';

/**
 * PHASE 2: SUPERIOR UX - Toast Notification System
 * 
 * Provides consistent, accessible toast notifications throughout the app.
 * Built on react-hot-toast with custom styling and utilities.
 * 
 * BENEFITS:
 * - Consistent user feedback
 * - Accessible (ARIA compliant)
 * - Mobile-friendly positioning
 * - Customizable styling
 */

interface ToastProviderProps {
  children: React.ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  return (
    <>
      {children}
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        containerClassName=""
        containerStyle={{}}
        toastOptions={{
          // Default options for all toasts
          duration: 4000,
          style: {
            background: '#fff',
            color: '#363636',
            padding: '16px',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            fontSize: '14px',
            maxWidth: '500px',
          },
          // Success toasts
          success: {
            duration: 3000,
            style: {
              background: '#10b981',
              color: '#fff',
            },
            iconTheme: {
              primary: '#fff',
              secondary: '#10b981',
            },
          },
          // Error toasts
          error: {
            duration: 5000,
            style: {
              background: '#ef4444',
              color: '#fff',
            },
            iconTheme: {
              primary: '#fff',
              secondary: '#ef4444',
            },
          },
          // Loading toasts
          loading: {
            style: {
              background: '#3b82f6',
              color: '#fff',
            },
          },
        }}
      />
    </>
  );
}

/**
 * TOAST UTILITIES
 * Convenience functions for common toast patterns
 */

export const toast = {
  // Basic toasts
  success: (message: string) => hotToast.success(message),
  error: (message: string) => hotToast.error(message),
  loading: (message: string) => hotToast.loading(message),
  
  // Promise-based toast (shows loading, then success/error)
  promise: <T,>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: any) => string);
    }
  ) => hotToast.promise(promise, messages),
  
  // Custom toast with action button
  withAction: (
    message: string,
    actionLabel: string,
    onAction: () => void,
    options?: { duration?: number }
  ) => {
    return hotToast(
      (t) => (
        <div className="flex items-center gap-3">
          <span className="flex-1">{message}</span>
          <button
            onClick={() => {
              onAction();
              hotToast.dismiss(t.id);
            }}
            className="px-3 py-1 bg-white text-blue-600 rounded font-medium hover:bg-blue-50 transition-colors"
          >
            {actionLabel}
          </button>
        </div>
      ),
      {
        duration: options?.duration || 6000,
        style: {
          background: '#3b82f6',
          color: '#fff',
          minWidth: '300px',
        },
      }
    );
  },
  
  // Undo toast (common pattern for deletions)
  undo: (
    message: string,
    onUndo: () => void,
    options?: { duration?: number }
  ) => {
    return toast.withAction(message, 'Undo', onUndo, {
      duration: options?.duration || 5000,
    });
  },
  
  // Dismiss a specific toast
  dismiss: (toastId?: string) => hotToast.dismiss(toastId),
  
  // Dismiss all toasts
  dismissAll: () => hotToast.dismiss(),
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. SETUP (Add to App.tsx or main layout):
 * 
 * import { ToastProvider } from './components/ui/ToastProvider';
 * 
 * function App() {
 *   return (
 *     <ToastProvider>
 *       <YourApp />
 *     </ToastProvider>
 *   );
 * }
 * 
 * 
 * 2. BASIC TOASTS:
 * 
 * import { toast } from './components/ui/ToastProvider';
 * 
 * // Success
 * toast.success('Student added successfully');
 * 
 * // Error
 * toast.error('Failed to delete student');
 * 
 * // Loading
 * const loadingToast = toast.loading('Saving changes...');
 * // Later: toast.dismiss(loadingToast);
 * 
 * 
 * 3. PROMISE TOAST (Automatic loading → success/error):
 * 
 * toast.promise(
 *   updateStudentInFirebase(studentId, data),
 *   {
 *     loading: 'Updating student...',
 *     success: 'Student updated successfully',
 *     error: (err) => `Error: ${err.message}`,
 *   }
 * );
 * 
 * 
 * 4. UNDO TOAST (For deletions):
 * 
 * const handleDelete = (studentId: string) => {
 *   // Delete immediately
 *   deleteStudentLocally(studentId);
 *   
 *   // Show undo option
 *   toast.undo(
 *     'Student deleted',
 *     () => {
 *       // Restore if user clicks undo
 *       restoreStudent(studentId);
 *     },
 *     { duration: 5000 }
 *   );
 *   
 *   // Actually delete from server after timeout
 *   setTimeout(() => {
 *     deleteStudentFromFirebase(studentId);
 *   }, 5000);
 * };
 * 
 * 
 * 5. CUSTOM ACTION TOAST:
 * 
 * toast.withAction(
 *   'New update available',
 *   'Refresh',
 *   () => window.location.reload(),
 *   { duration: 10000 }
 * );
 * 
 * 
 * 6. COMBINE WITH OPTIMISTIC MUTATION:
 * 
 * const updateStudent = useOptimisticMutation({
 *   mutationFn: async (data) => {
 *     // Show loading toast
 *     const toastId = toast.loading('Updating student...');
 *     
 *     try {
 *       const result = await updateDoc(doc(db, 'students', data.id), data);
 *       toast.dismiss(toastId);
 *       toast.success('Student updated');
 *       return result;
 *     } catch (error) {
 *       toast.dismiss(toastId);
 *       throw error; // Let useOptimisticMutation handle error toast
 *     }
 *   },
 *   // ... other options
 * });
 * 
 * 
 * 7. FORM SUBMISSION PATTERN:
 * 
 * const handleSubmit = async (formData) => {
 *   await toast.promise(
 *     saveFormData(formData),
 *     {
 *       loading: 'Saving...',
 *       success: (data) => `Saved ${data.name} successfully`,
 *       error: 'Failed to save. Please try again.',
 *     }
 *   );
 * };
 */
