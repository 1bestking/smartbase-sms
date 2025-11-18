
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  className?: string;
}

const Input: React.FC<InputProps> = ({ label, id, className = '', ...props }) => {
  const baseStyles =
    'block w-full px-3 py-2 rounded-md shadow-sm focus:outline-none focus:ring-2 sm:text-sm transition-all duration-200';

  return (
    <div>
      {label && (
        <label 
          htmlFor={id} 
          className="block text-sm font-medium mb-1"
          style={{ color: 'var(--text-primary)' }}
        >
          {label}
        </label>
      )}
      <input 
        id={id} 
        className={`${baseStyles} ${className}`}
        style={{
          backgroundColor: 'var(--surface-color)',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: 'var(--border-color)',
          color: 'var(--text-primary)',
        }}
        {...props} 
      />
    </div>
  );
};

export default Input;
