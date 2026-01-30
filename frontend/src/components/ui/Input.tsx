import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export default function Input({
  label,
  error,
  helperText,
  className = '',
  id,
  ...props
}: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block mb-1.5"
          style={{ fontFamily: '"Caveat", cursive', fontSize: '16px', color: '#78716c' }}
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`
          w-full px-3 py-2 transition-all
          bg-stone-50/50 border-b-2 border-stone-200
          focus:outline-none focus:border-stone-400 focus:bg-white
          placeholder:text-stone-400 text-stone-800
          disabled:bg-gray-100 disabled:cursor-not-allowed
          ${error ? 'border-red-400 focus:border-red-500' : ''}
          ${className}
        `}
        style={{ 
          fontFamily: '"Caveat", cursive', 
          fontSize: '17px',
          borderRadius: '2px',
          boxShadow: 'inset 0 -1px 0 rgba(0,0,0,0.02)',
        }}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-500" style={{ fontFamily: '"Caveat", cursive' }}>{error}</p>}
      {helperText && !error && <p className="mt-1 text-sm text-gray-400" style={{ fontFamily: '"Caveat", cursive' }}>{helperText}</p>}
    </div>
  );
}
