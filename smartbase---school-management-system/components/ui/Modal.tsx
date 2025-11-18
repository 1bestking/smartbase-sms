import React from 'react';
import { useDynamicBranding } from '../../hooks/useDynamicBranding';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  variant?: 'default' | 'gradient' | 'primary';
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'lg', variant = 'default' }) => {
  const { styles, colors } = useDynamicBranding();
  
  if (!isOpen) return null;

  const sizeClasses = {
      md: 'max-w-md',
      lg: 'max-w-lg',
      xl: 'max-w-xl',
      '2xl': 'max-w-2xl',
      '3xl': 'max-w-3xl',
  }

  const headerVariantStyles = {
    default: styles.surfaceBg,
    gradient: styles.gradient,
    primary: styles.primaryBg,
  };

  const headerTextColor = variant === 'gradient' || variant === 'primary' ? 'white' : undefined;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div 
        className={`rounded-xl shadow-2xl w-full ${sizeClasses[size]} max-h-[90vh] flex flex-col border`}
        style={{ ...styles.surfaceBg, borderColor: colors.primaryColor + '30' }}
      >
        <header 
          className="flex items-center justify-between p-4 border-b"
          style={{ ...headerVariantStyles[variant], borderColor: colors.primaryColor + '30' }}
        >
          <h2 
            className="text-xl font-bold"
            style={headerTextColor ? { color: headerTextColor } : styles.primaryText}
          >
            {title}
          </h2>
          <button 
            onClick={onClose} 
            className="text-2xl font-bold transition-all duration-200 hover:scale-110"
            style={{ color: headerTextColor || colors.primaryColor }}
          >
            &times;
          </button>
        </header>
        <main className="p-6 overflow-y-auto" style={styles.surfaceBg}>
          {children}
        </main>
      </div>
      <style>{`
        .animate-fade-in { animation: fadeIn 0.2s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>
  );
};

export default Modal;
