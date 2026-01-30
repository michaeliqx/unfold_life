import type { TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  maxLength?: number;
  showCount?: boolean;
}

export default function Textarea({
  label,
  error,
  helperText,
  maxLength,
  showCount = false,
  className = '',
  id,
  value,
  ...props
}: TextareaProps) {
  const textareaId = id || label?.toLowerCase().replace(/\s+/g, '-');
  const currentLength = typeof value === 'string' ? value.length : 0;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={textareaId}
          className="block mb-1.5"
          style={{ fontFamily: '"Caveat", cursive', fontSize: '16px', color: '#78716c' }}
        >
          {label}
        </label>
      )}
      <div className="relative">
        <textarea
          id={textareaId}
          value={value}
          maxLength={maxLength}
          className={`
            w-full px-3 py-2.5 resize-none transition-all
            bg-white border border-stone-200 rounded-sm
            focus:outline-none focus:border-stone-400 focus:ring-1 focus:ring-stone-400/20
            placeholder:text-stone-300 text-stone-800
            disabled:bg-gray-100 disabled:cursor-not-allowed
            ${error ? 'border-red-300 focus:border-red-400' : ''}
            ${className}
          `}
          style={{ 
            fontFamily: '"Caveat", cursive', 
            fontSize: '17px',
            lineHeight: '1.6',
            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)',
            // 模拟横线纸效果，改用更淡的灰色
            backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, #e7e5e440 27px, #e7e5e440 28px)',
            backgroundPosition: '0 8px',
          }}
          {...props}
        />
      </div>
      <div className="flex justify-between mt-1">
        {error ? (
          <p className="text-sm text-red-500" style={{ fontFamily: '"Caveat", cursive' }}>{error}</p>
        ) : helperText ? (
          <p className="text-sm text-gray-400" style={{ fontFamily: '"Caveat", cursive' }}>{helperText}</p>
        ) : (
          <span />
        )}
        {showCount && maxLength && (
          <p className="text-sm text-stone-400" style={{ fontFamily: '"Caveat", cursive' }}>
            {currentLength}/{maxLength}
          </p>
        )}
      </div>
    </div>
  );
}
