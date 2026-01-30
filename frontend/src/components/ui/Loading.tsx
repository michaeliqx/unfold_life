import { motion } from 'framer-motion';

interface LoadingProps {
  text?: string;
  fullScreen?: boolean;
}

export default function Loading({
  text = '加载中...',
  fullScreen = false,
}: LoadingProps) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-4">
      {/* 手绘风格加载动画 - 旋转的铅笔 */}
      <div className="relative w-16 h-16">
        <motion.div
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
          <svg viewBox="0 0 64 64" className="w-full h-full">
            {/* 铅笔形状 */}
            <path
              d="M32 8 L38 16 L38 48 L32 56 L26 48 L26 16 Z"
              fill="#fbbf24"
              stroke="#92400e"
              strokeWidth="1.5"
            />
            {/* 铅笔尖 */}
            <path
              d="M26 48 L32 56 L38 48"
              fill="#374151"
              stroke="#1f2937"
              strokeWidth="1"
            />
            {/* 橡皮 */}
            <path
              d="M26 16 L38 16 L38 12 L26 12 Z"
              fill="#f472b6"
              stroke="#db2777"
              strokeWidth="1"
            />
          </svg>
        </motion.div>
        {/* 装饰圆点 */}
        <motion.div
          className="absolute w-2 h-2 bg-amber-400 rounded-full"
          style={{ top: '50%', left: '-8px' }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
        />
        <motion.div
          className="absolute w-2 h-2 bg-amber-400 rounded-full"
          style={{ top: '50%', right: '-8px' }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
        />
      </div>
      
      {/* 文字 */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        style={{ fontFamily: '"Caveat", cursive', fontSize: '20px', color: '#92400e' }}
      >
        {text}
      </motion.p>
      
      {/* 手绘风格进度点 */}
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 bg-amber-500 rounded-full"
            animate={{ 
              y: [0, -6, 0],
              opacity: [0.4, 1, 0.4] 
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: i * 0.15,
            }}
          />
        ))}
      </div>
    </div>
  );

  if (fullScreen) {
    return (
      <div 
        className="fixed inset-0 flex items-center justify-center z-50"
        style={{ background: 'linear-gradient(145deg, #fefce8 0%, #fef3c7 50%, #fed7aa 100%)' }}
      >
        {content}
      </div>
    );
  }

  return <div className="py-8">{content}</div>;
}
