import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, GitBranch, Target, History } from 'lucide-react';
import { Button } from '../../components/ui';

export default function Home() {
  const navigate = useNavigate();

  const features = [
    { icon: <Sparkles className="w-5 h-5" />, title: 'AI 智能拆解', desc: '从 8 个维度深度分析你的人生', color: '#f59e0b', bg: '#fef3c7' },
    { icon: <GitBranch className="w-5 h-5" />, title: 'What If', desc: '探索不同选择的平行时空', color: '#ec4899', bg: '#fce7f3' },
    { icon: <Target className="w-5 h-5" />, title: '我想要', desc: 'AI 为你书写实现梦想的故事', color: '#3b82f6', bg: '#dbeafe' },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(145deg, #fffdf0 0%, #fef9e7 50%, #fef3c7 100%)' }}>
      {/* 纹理背景 */}
      <div className="fixed inset-0 pointer-events-none opacity-30" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }} />

      {/* 装饰元素 */}
      <svg className="fixed inset-0 w-full h-full pointer-events-none opacity-40">
        <path d="M 50 100 Q 200 50, 400 120 T 800 100" stroke="#d4a574" strokeWidth="1" fill="none" strokeDasharray="6,4" />
        <path d="M 100 400 Q 300 350, 600 420" stroke="#c9a87c" strokeWidth="1" fill="none" strokeDasharray="4,6" />
        <circle cx="90%" cy="20%" r="4" fill="#f59e0b" opacity="0.3" />
        <circle cx="10%" cy="70%" r="3" fill="#ec4899" opacity="0.2" />
        <circle cx="85%" cy="80%" r="5" fill="#3b82f6" opacity="0.2" />
      </svg>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/40 backdrop-blur-sm border-b border-amber-200/50">
        <div className="max-w-4xl mx-auto px-4 py-3 flex justify-between items-center">
          <h1 style={{ fontFamily: '"Caveat", cursive', fontSize: '24px', fontWeight: 700, color: '#92400e' }}>人生坐标</h1>
          <Button variant="ghost" size="sm" onClick={() => navigate('/history')} icon={<History size={16} />}>历史记录</Button>
        </div>
      </header>

      {/* 主内容 */}
      <main className="pt-20 pb-12 px-4 min-h-screen flex flex-col items-center justify-center">
        {/* 标题区域 - 艺术化手写风格 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center mb-12 relative group"
        >
          {/* 背景装饰光晕 */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-amber-200/20 blur-3xl rounded-full pointer-events-none" />
          
          {/* 装饰胶带 - 更有质感的半透明效果 */}
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-24 h-7 opacity-30 z-20" 
            style={{ 
              background: 'linear-gradient(90deg, transparent, #94a3b8 20%, #94a3b8 80%, transparent)', 
              transform: 'translateX(-50%) rotate(-1deg)', 
              backdropFilter: 'blur(2px)',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }} 
          />
          
          <div 
            className="bg-white px-12 py-14 relative inline-block overflow-hidden" 
            style={{ 
              transform: 'rotate(-0.5deg)', 
              boxShadow: '0 20px 40px -15px rgba(0,0,0,0.1), 0 5px 15px -5px rgba(0,0,0,0.05)',
              border: '1px solid rgba(0,0,0,0.02)'
            }}
          >
            {/* 纸张纹理叠加层 - 增加质感 */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.05]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }} />
            
            {/* 内部边框装饰 */}
            <div className="absolute inset-3 border border-amber-100/50 pointer-events-none" />
            
            {/* 艺术装饰元素 - 小星星 */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute top-4 right-4 text-amber-300 opacity-40"
            >
              <Sparkles size={20} />
            </motion.div>
            
            <div className="relative z-10">
              <div className="flex flex-col items-center">
                {/* 顶部小装饰 */}
                <div className="mb-2 text-[10px] uppercase tracking-[0.3em] text-stone-400 font-serif">A Space for Self-Discovery</div>
                
                <h1 style={{ 
                  fontFamily: '"Caveat", cursive', 
                  fontSize: '64px', 
                  fontWeight: 700, 
                  color: '#1c1917', 
                  letterSpacing: '0.08em',
                  lineHeight: 1.1
                }}>
                  人生坐标
                </h1>
                
                {/* 装饰线条 - 更有设计感 */}
                <div className="flex items-center gap-3 my-6">
                  <div className="w-8 h-[1px] bg-stone-200" />
                  <div className="w-1.5 h-1.5 rotate-45 border border-stone-300" />
                  <div className="w-8 h-[1px] bg-stone-200" />
                </div>
                
                <p style={{ 
                  fontFamily: '"Caveat", cursive', 
                  fontSize: '26px', 
                  color: '#78716c', 
                  fontStyle: 'italic',
                  opacity: 0.9,
                  fontWeight: 500
                }}>
                  今日方知我非我
                </p>
                
                {/* 底部小装饰 */}
                <div className="mt-8 flex gap-1.5">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-1 h-1 rounded-full bg-stone-200" />
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* 悬浮装饰：右下角的小标签 */}
          <div className="absolute -bottom-2 -right-4 bg-amber-100/80 px-2 py-1 text-[9px] uppercase tracking-tighter text-amber-700/60 rotate-3 border border-amber-200/50 backdrop-blur-sm shadow-sm">
            Ver 1.0 / Beta
          </div>
        </motion.div>

        {/* 说明文字 */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center max-w-md mb-10"
          style={{ fontFamily: '"Caveat", cursive', fontSize: '20px', color: '#57534e' }}
        >
          基于 AI 的人生探索工具，从多维度认识自己，探索不同人生的可能性
        </motion.p>

        {/* 开始按钮 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ delay: 0.4, type: 'spring', stiffness: 400, damping: 17 }}
          className="mb-16"
        >
          <Button
            size="lg"
            onClick={() => navigate('/create')}
            className="text-xl px-10 py-6 shadow-[0_10px_20px_-5px_rgba(245,158,11,0.3)] bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 border-none transition-all duration-300"
            style={{ fontFamily: '"Caveat", cursive', fontSize: '24px', letterSpacing: '0.05em' }}
          >
            开始探索
          </Button>
        </motion.div>

        {/* 功能卡片 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-wrap justify-center gap-4 max-w-3xl"
        >
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, rotate: -5 }}
              animate={{ opacity: 1, rotate: (i - 1) * 2 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              className="relative"
            >
              {/* 图钉 */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full shadow-md" style={{ background: `radial-gradient(circle at 30% 30%, ${f.color} 0%, #991b1b 100%)`, zIndex: 10 }} />
              
              <div className="p-4 w-48 shadow-md" style={{ background: f.bg, boxShadow: '2px 3px 8px rgba(0,0,0,0.1)' }}>
                <div className="flex items-center gap-2 mb-2" style={{ color: f.color }}>
                  {f.icon}
                  <h3 style={{ fontFamily: '"Caveat", cursive', fontSize: '18px', fontWeight: 600 }}>{f.title}</h3>
                </div>
                <p style={{ fontFamily: '"Caveat", cursive', fontSize: '14px', color: '#6b7280' }}>{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* 装饰性便签 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-20 right-8 hidden md:block"
        >
          <div className="p-3 w-32 shadow-md" style={{ background: '#fef08a', transform: 'rotate(3deg)', boxShadow: '2px 2px 6px rgba(0,0,0,0.1)' }}>
            <p style={{ fontFamily: '"Caveat", cursive', fontSize: '14px', color: '#854d0e' }}>
              探索你的无限可能...
            </p>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 py-3 text-center bg-amber-100/50">
        <p style={{ fontFamily: '"Caveat", cursive', fontSize: '14px', color: '#a8a29e' }}>
          Unfold Life - 探索你的无限可能
        </p>
      </footer>
    </div>
  );
}
