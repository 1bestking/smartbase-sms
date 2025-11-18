import React, { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react';
import { useDynamicBranding } from '../../hooks/useDynamicBranding';

// Branded Input
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

export const BrandedInput = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, icon, className = '', ...props }, ref) => {
    const { styles, colors } = useDynamicBranding();
    
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium mb-1.5" style={styles.textPrimary}>
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none" style={styles.textSecondary}>
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={`w-full px-4 py-2.5 rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 ${icon ? 'pl-10' : ''} ${error ? 'border-red-500' : ''} ${className}`}
            style={{
              backgroundColor: colors.surfaceColor,
              borderColor: error ? '#ef4444' : colors.borderColor,
              color: colors.textPrimaryColor,
            }}
            onFocus={(e) => {
              e.target.style.borderColor = colors.primaryColor;
              e.target.style.boxShadow = `0 0 0 3px ${colors.primaryColor}20`;
            }}
            onBlur={(e) => {
              e.target.style.borderColor = error ? '#ef4444' : colors.borderColor;
              e.target.style.boxShadow = 'none';
            }}
            {...props}
          />
        </div>
        {error && (
          <p className="mt-1 text-sm text-red-500">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-1 text-sm" style={styles.textSecondary}>{helperText}</p>
        )}
      </div>
    );
  }
);

BrandedInput.displayName = 'BrandedInput';

// Branded Textarea
interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const BrandedTextarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helperText, className = '', ...props }, ref) => {
    const { styles, colors } = useDynamicBranding();
    
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium mb-1.5" style={styles.textPrimary}>
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={`w-full px-4 py-2.5 rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 resize-vertical min-h-[100px] ${error ? 'border-red-500' : ''} ${className}`}
          style={{
            backgroundColor: colors.surfaceColor,
            borderColor: error ? '#ef4444' : colors.borderColor,
            color: colors.textPrimaryColor,
          }}
          onFocus={(e) => {
            e.target.style.borderColor = colors.primaryColor;
            e.target.style.boxShadow = `0 0 0 3px ${colors.primaryColor}20`;
          }}
          onBlur={(e) => {
            e.target.style.borderColor = error ? '#ef4444' : colors.borderColor;
            e.target.style.boxShadow = 'none';
          }}
          {...props}
        />
        {error && (
          <p className="mt-1 text-sm text-red-500">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-1 text-sm" style={styles.textSecondary}>{helperText}</p>
        )}
      </div>
    );
  }
);

BrandedTextarea.displayName = 'BrandedTextarea';

// Branded Select
interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: Array<{ value: string; label: string }>;
}

export const BrandedSelect = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helperText, options, className = '', ...props }, ref) => {
    const { styles, colors } = useDynamicBranding();
    
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium mb-1.5" style={styles.textPrimary}>
            {label}
          </label>
        )}
        <select
          ref={ref}
          className={`w-full px-4 py-2.5 rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 appearance-none bg-no-repeat bg-right pr-10 ${error ? 'border-red-500' : ''} ${className}`}
          style={{
            backgroundColor: colors.surfaceColor,
            borderColor: error ? '#ef4444' : colors.borderColor,
            color: colors.textPrimaryColor,
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='${encodeURIComponent(colors.textSecondaryColor)}'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
            backgroundSize: '1.5rem',
            backgroundPosition: 'right 0.5rem center',
          }}
          onFocus={(e) => {
            e.target.style.borderColor = colors.primaryColor;
            e.target.style.boxShadow = `0 0 0 3px ${colors.primaryColor}20`;
          }}
          onBlur={(e) => {
            e.target.style.borderColor = error ? '#ef4444' : colors.borderColor;
            e.target.style.boxShadow = 'none';
          }}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error && (
          <p className="mt-1 text-sm text-red-500">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-1 text-sm" style={styles.textSecondary}>{helperText}</p>
        )}
      </div>
    );
  }
);

BrandedSelect.displayName = 'BrandedSelect';

// Branded Checkbox
interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const BrandedCheckbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, className = '', ...props }, ref) => {
    const { colors } = useDynamicBranding();
    
    return (
      <label className="flex items-center space-x-2 cursor-pointer">
        <input
          ref={ref}
          type="checkbox"
          className={`w-5 h-5 rounded border-2 transition-all duration-200 cursor-pointer ${className}`}
          style={{
            borderColor: colors.borderColor,
            accentColor: colors.primaryColor,
          }}
          {...props}
        />
        {label && (
          <span className="text-sm select-none" style={{ color: colors.textPrimaryColor }}>
            {label}
          </span>
        )}
      </label>
    );
  }
);

BrandedCheckbox.displayName = 'BrandedCheckbox';

// Branded Radio
interface RadioProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const BrandedRadio = forwardRef<HTMLInputElement, RadioProps>(
  ({ label, className = '', ...props }, ref) => {
    const { colors } = useDynamicBranding();
    
    return (
      <label className="flex items-center space-x-2 cursor-pointer">
        <input
          ref={ref}
          type="radio"
          className={`w-5 h-5 border-2 transition-all duration-200 cursor-pointer ${className}`}
          style={{
            borderColor: colors.borderColor,
            accentColor: colors.primaryColor,
          }}
          {...props}
        />
        {label && (
          <span className="text-sm select-none" style={{ color: colors.textPrimaryColor }}>
            {label}
          </span>
        )}
      </label>
    );
  }
);

BrandedRadio.displayName = 'BrandedRadio';

// Branded Switch/Toggle
interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export const BrandedSwitch: React.FC<SwitchProps> = ({ checked, onChange, label, disabled = false }) => {
  const { colors } = useDynamicBranding();
  
  return (
    <label className={`flex items-center space-x-2 ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
      <div
        className={`relative w-12 h-6 rounded-full transition-all duration-300 ${disabled ? '' : 'cursor-pointer'}`}
        style={{
          backgroundColor: checked ? colors.primaryColor : colors.borderColor,
        }}
        onClick={() => !disabled && onChange(!checked)}
      >
        <div
          className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 ${
            checked ? 'transform translate-x-6' : ''
          }`}
        />
      </div>
      {label && (
        <span className="text-sm select-none" style={{ color: colors.textPrimaryColor }}>
          {label}
        </span>
      )}
    </label>
  );
};

BrandedSwitch.displayName = 'BrandedSwitch';

// Branded Progress Bar
interface ProgressProps {
  value: number; // 0-100
  label?: string;
  showPercentage?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandedProgress: React.FC<ProgressProps> = ({ value, label, showPercentage = false, size = 'md' }) => {
  const { colors } = useDynamicBranding();
  
  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };
  
  const clampedValue = Math.min(100, Math.max(0, value));
  
  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && (
            <span className="text-sm font-medium" style={{ color: colors.textPrimaryColor }}>
              {label}
            </span>
          )}
          {showPercentage && (
            <span className="text-sm font-medium" style={{ color: colors.primaryColor }}>
              {clampedValue}%
            </span>
          )}
        </div>
      )}
      <div
        className={`w-full rounded-full overflow-hidden ${sizeClasses[size]}`}
        style={{ backgroundColor: colors.borderColor }}
      >
        <div
          className={`${sizeClasses[size]} rounded-full transition-all duration-500 ease-out`}
          style={{
            width: `${clampedValue}%`,
            backgroundColor: colors.primaryColor,
          }}
        />
      </div>
    </div>
  );
};

BrandedProgress.displayName = 'BrandedProgress';

// Branded Alert/Banner
interface AlertProps {
  children: React.ReactNode;
  variant?: 'info' | 'success' | 'warning' | 'error' | 'primary';
  title?: string;
  onClose?: () => void;
  icon?: React.ReactNode;
}

export const BrandedAlert: React.FC<AlertProps> = ({ children, variant = 'info', title, onClose, icon }) => {
  const { colors } = useDynamicBranding();
  
  const variantColors = {
    info: colors.infoColor,
    success: colors.successColor,
    warning: colors.warningColor,
    error: colors.errorColor,
    primary: colors.primaryColor,
  };
  
  const bgColor = variantColors[variant];
  
  return (
    <div
      className="rounded-lg p-4 border-l-4"
      style={{
        backgroundColor: `${bgColor}15`,
        borderLeftColor: bgColor,
      }}
    >
      <div className="flex items-start space-x-3">
        {icon && (
          <div style={{ color: bgColor }}>
            {icon}
          </div>
        )}
        <div className="flex-1">
          {title && (
            <h4 className="text-sm font-semibold mb-1" style={{ color: bgColor }}>
              {title}
            </h4>
          )}
          <div className="text-sm" style={{ color: colors.textPrimaryColor }}>
            {children}
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-lg font-bold hover:opacity-70 transition-opacity"
            style={{ color: bgColor }}
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
};

BrandedAlert.displayName = 'BrandedAlert';

// Branded Tooltip (simple version)
interface TooltipProps {
  children: React.ReactNode;
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export const BrandedTooltip: React.FC<TooltipProps> = ({ children, content, position = 'top' }) => {
  const { colors } = useDynamicBranding();
  const [isVisible, setIsVisible] = React.useState(false);
  
  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div
          className={`absolute z-50 px-3 py-2 text-xs rounded-lg whitespace-nowrap pointer-events-none ${
            position === 'top' ? 'bottom-full left-1/2 transform -translate-x-1/2 mb-2' :
            position === 'bottom' ? 'top-full left-1/2 transform -translate-x-1/2 mt-2' :
            position === 'left' ? 'right-full top-1/2 transform -translate-y-1/2 mr-2' :
            'left-full top-1/2 transform -translate-y-1/2 ml-2'
          }`}
          style={{
            backgroundColor: colors.primaryColor,
            color: 'white',
          }}
        >
          {content}
        </div>
      )}
    </div>
  );
};

BrandedTooltip.displayName = 'BrandedTooltip';

// Branded Dropdown Menu
interface DropdownProps {
  trigger: React.ReactNode;
  items: Array<{
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
    divider?: boolean;
  }>;
}

export const BrandedDropdown: React.FC<DropdownProps> = ({ trigger, items }) => {
  const { colors } = useDynamicBranding();
  const [isOpen, setIsOpen] = React.useState(false);
  
  return (
    <div className="relative inline-block">
      <div onClick={() => setIsOpen(!isOpen)}>
        {trigger}
      </div>
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div
            className="absolute right-0 mt-2 py-2 w-56 rounded-lg shadow-xl z-50"
            style={{
              backgroundColor: colors.surfaceColor,
              border: `1px solid ${colors.borderColor}`,
            }}
          >
            {items.map((item, index) => (
              <React.Fragment key={index}>
                {item.divider ? (
                  <hr style={{ borderColor: colors.borderColor, margin: '0.5rem 0' }} />
                ) : (
                  <button
                    onClick={() => {
                      item.onClick();
                      setIsOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm flex items-center space-x-2 hover:opacity-80 transition-opacity"
                    style={{
                      color: colors.textPrimaryColor,
                      backgroundColor: 'transparent',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = `${colors.primaryColor}10`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    {item.icon && <span>{item.icon}</span>}
                    <span>{item.label}</span>
                  </button>
                )}
              </React.Fragment>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

BrandedDropdown.displayName = 'BrandedDropdown';

// Branded Tab Component
interface TabsProps {
  tabs: Array<{ label: string; content: React.ReactNode; icon?: React.ReactNode }>;
  defaultTab?: number;
}

export const BrandedTabs: React.FC<TabsProps> = ({ tabs, defaultTab = 0 }) => {
  const { colors } = useDynamicBranding();
  const [activeTab, setActiveTab] = React.useState(defaultTab);
  
  return (
    <div className="w-full">
      <div className="flex space-x-1 border-b" style={{ borderColor: colors.borderColor }}>
        {tabs.map((tab, index) => (
          <button
            key={index}
            onClick={() => setActiveTab(index)}
            className="px-4 py-2 font-medium text-sm transition-all duration-200 border-b-2"
            style={{
              color: activeTab === index ? colors.primaryColor : colors.textSecondaryColor,
              borderColor: activeTab === index ? colors.primaryColor : 'transparent',
            }}
          >
            <div className="flex items-center space-x-2">
              {tab.icon && <span>{tab.icon}</span>}
              <span>{tab.label}</span>
            </div>
          </button>
        ))}
      </div>
      <div className="pt-4">
        {tabs[activeTab].content}
      </div>
    </div>
  );
};

BrandedTabs.displayName = 'BrandedTabs';
