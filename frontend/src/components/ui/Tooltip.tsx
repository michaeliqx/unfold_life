import { useState, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TooltipProps {
  children: ReactNode;
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export default function Tooltip({ children, content, position = 'top' }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  const positionClasses = {
    top: 'bottom-full left-1/2 mb-2',
    bottom: 'top-full left-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  // 这里的 x 轴位移需要配合 motion.div 的 initial/animate 使用
  const xOffset = (position === 'top' || position === 'bottom') ? '-50%' : '0';

  return (
    <div 
      className="relative inline-flex items-center justify-center"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ 
              opacity: 0, 
              scale: 0.9, 
              x: xOffset,
              y: position === 'top' ? 8 : position === 'bottom' ? -8 : 0 
            }}
            animate={{ 
              opacity: 1, 
              scale: 1, 
              x: xOffset,
              y: 0 
            }}
            exit={{ 
              opacity: 0, 
              scale: 0.9, 
              x: xOffset,
              y: position === 'top' ? 8 : position === 'bottom' ? -8 : 0 
            }}
            transition={{ duration: 0.15 }}
            className={`absolute z-[100] px-3 py-2 text-sm text-white bg-gray-900 rounded-lg shadow-2xl whitespace-nowrap pointer-events-none w-max ${positionClasses[position]}`}
          >
            {content}
            {/* Tooltip Arrow */}
            <div 
              className={`absolute w-2 h-2 bg-gray-900 rotate-45 ${
                position === 'top' ? 'top-full left-1/2 -translate-x-1/2 -translate-y-1/2' :
                position === 'bottom' ? 'bottom-full left-1/2 -translate-x-1/2 translate-y-1/2' :
                position === 'left' ? 'left-full top-1/2 -translate-x-1/2 -translate-y-1/2' :
                'right-full top-1/2 translate-x-1/2 -translate-y-1/2'
              }`}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
