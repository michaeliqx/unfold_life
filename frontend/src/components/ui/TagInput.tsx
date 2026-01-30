import { useState, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';

interface TagInputProps {
  label?: string;
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
  maxTags?: number;
}

export default function TagInput({
  label,
  value,
  onChange,
  suggestions = [],
  placeholder = '输入后按回车添加',
  maxTags = 10,
}: TagInputProps) {
  const [inputValue, setInputValue] = useState('');

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (trimmed && !value.includes(trimmed) && value.length < maxTags) {
      onChange([...value, trimmed]);
    }
    setInputValue('');
  };

  const removeTag = (tagToRemove: string) => {
    onChange(value.filter((tag) => tag !== tagToRemove));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag(inputValue);
    } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
      removeTag(value[value.length - 1]);
    }
  };

  const availableSuggestions = suggestions.filter((s) => !value.includes(s));

  return (
    <div className="w-full">
      {label && (
        <label 
          className="block mb-1.5"
          style={{ fontFamily: '"Caveat", cursive', fontSize: '16px', color: '#78716c' }}
        >
          {label}
        </label>
      )}
      <div 
        className="p-3 bg-stone-50/30 border-2 border-stone-200 rounded-sm focus-within:border-stone-400 focus-within:bg-white transition-all"
        style={{ boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)' }}
      >
        {/* 已选标签 */}
        <div className="flex flex-wrap gap-1.5 mb-2">
          {value.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-stone-200/60 text-stone-800 rounded-sm"
              style={{ fontFamily: '"Caveat", cursive', fontSize: '15px' }}
            >
              #{tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="hover:bg-stone-300/50 rounded-full p-0.5 transition-colors"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
        {/* 输入框 */}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={value.length >= maxTags ? `最多${maxTags}个` : placeholder}
          disabled={value.length >= maxTags}
          className="w-full outline-none bg-transparent text-stone-800 placeholder:text-stone-300 disabled:cursor-not-allowed"
          style={{ fontFamily: '"Caveat", cursive', fontSize: '16px' }}
        />
      </div>
      {/* 建议标签 */}
      {availableSuggestions.length > 0 && value.length < maxTags && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {availableSuggestions.slice(0, 10).map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => addTag(suggestion)}
              className="px-2 py-0.5 text-stone-600 bg-stone-100/50 border border-stone-200 rounded-sm hover:bg-stone-200/50 transition-colors"
              style={{ fontFamily: '"Caveat", cursive', fontSize: '14px' }}
            >
              + {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
