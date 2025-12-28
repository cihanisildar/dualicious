import { toast, ToastOptions as ReactHotToastOptions } from 'react-hot-toast';

export interface ToastOptions {
  duration?: number;
  position?: 'top-center' | 'top-right' | 'top-left' | 'bottom-center' | 'bottom-right' | 'bottom-left';
  style?: React.CSSProperties;
  className?: string;
  icon?: string;
  iconTheme?: {
    primary: string;
    secondary: string;
  };
}

export const useToast = () => {
  const showToast = (message: string, type: 'success' | 'error' | 'loading' | 'custom' = 'success', options?: ToastOptions) => {
    const baseOptions: ReactHotToastOptions = {
      duration: 4000,
      position: 'top-center',
      style: {
        background: '#363636',
        color: '#fff',
        borderRadius: '8px',
        padding: '12px 16px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
      },
    };

    switch (type) {
      case 'success':
        return toast.success(message, {
          ...baseOptions,
          ...options,
          style: {
            ...baseOptions.style,
            ...options?.style,
            background: '#10B981',
          },
          icon: '✅',
          iconTheme: {
            primary: '#10B981',
            secondary: '#fff',
          },
        });
      
      case 'error':
        return toast.error(message, {
          ...baseOptions,
          ...options,
          style: {
            ...baseOptions.style,
            ...options?.style,
            background: '#EF4444',
          },
          icon: '❌',
          iconTheme: {
            primary: '#EF4444',
            secondary: '#fff',
          },
        });
      
      case 'loading':
        return toast.loading(message, {
          ...baseOptions,
          ...options,
          duration: Infinity,
          style: {
            ...baseOptions.style,
            ...options?.style,
            background: '#3B82F6',
          },
        });
      
      case 'custom':
        return toast(message, {
          ...baseOptions,
          ...options,
        });
      
      default:
        return toast(message, {
          ...baseOptions,
          ...options,
        });
    }
  };

  const dismissToast = (toastId?: string) => {
    if (toastId) {
      toast.dismiss(toastId);
    } else {
      toast.dismiss();
    }
  };

  const dismissAllToasts = () => {
    toast.dismiss();
  };

  return {
    toast: showToast,
    success: (message: string, options?: ToastOptions) => showToast(message, 'success', options),
    error: (message: string, options?: ToastOptions) => showToast(message, 'error', options),
    loading: (message: string, options?: ToastOptions) => showToast(message, 'loading', options),
    custom: (message: string, options?: ToastOptions) => showToast(message, 'custom', options),
    dismiss: dismissToast,
    dismissAll: dismissAllToasts,
  };
};
