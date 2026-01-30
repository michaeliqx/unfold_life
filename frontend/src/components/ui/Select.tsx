import type { SelectHTMLAttributes } from 'react';

interface Option {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: Option[] | string[];
  error?: string;
  placeholder?: string;
}

export default function Select({
  label,
  options,
  error,
  placeholder = '请选择',
  className = '',
  id,
  ...props
}: SelectProps) {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, '-');

  const normalizedOptions: Option[] = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="block mb-1.5"
          style={{ fontFamily: '"Caveat", cursive', fontSize: '16px', color: '#78716c' }}
        >
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          className={`
            w-full px-3 py-2 appearance-none cursor-pointer transition-all
            bg-stone-50/50 border-b-2 border-stone-200
            focus:outline-none focus:border-stone-400 focus:bg-white
            text-stone-800
            disabled:bg-gray-100 disabled:cursor-not-allowed
            ${error ? 'border-red-400 focus:border-red-500' : ''}
            ${className}
          `}
          style={{ 
            fontFamily: '"Caveat", cursive', 
            fontSize: '17px',
            borderRadius: '2px',
            boxShadow: 'inset 0 -1px 0 rgba(0,0,0,0.02)',
            paddingRight: '2rem',
          }}
          {...props}
        >
          <option value="" style={{ color: '#a8a29e' }}>{placeholder}</option>
          {normalizedOptions.map((opt) => (
            <option key={opt.value} value={opt.value} className="text-stone-800">{opt.label}</option>
          ))}
        </select>
        {/* 手绘风格下拉箭头 - 改为灰色 */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-stone-400">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
      </div>
      {error && <p className="mt-1 text-sm text-red-500" style={{ fontFamily: '"Caveat", cursive' }}>{error}</p>}
    </div>
  );
}
