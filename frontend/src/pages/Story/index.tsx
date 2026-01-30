import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Share2, GitBranch, Target } from 'lucide-react';
import { Button, Loading, Tooltip } from '../../components/ui';
import { useStore } from '../../store/useStore';
import type { Story as StoryType } from '../../types';

export default function Story() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getStoryById } = useStore();
  const [story, setStory] = useState<StoryType | null>(null);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    if (!id) return;
    const s = getStoryById(id);
    if (s) setStory(s);
    else navigate('/');
  }, [id, getStoryById, navigate]);

  // 打字机效果
  useEffect(() => {
    if (!story) return;
    const text = story.story;
    let idx = 0;
    setDisplayedText('');
    setIsTyping(true);
    const timer = setInterval(() => {
      if (idx < text.length) {
        setDisplayedText(text.slice(0, idx + 1));
        idx++;
      } else {
        setIsTyping(false);
        clearInterval(timer);
      }
    }, 25);
    return () => clearInterval(timer);
  }, [story]);

  const skipTyping = () => { if (story) { setDisplayedText(story.story); setIsTyping(false); } };

  if (!story) return <div className="min-h-screen flex items-center justify-center" style={{ background: '#fef9ef' }}><Loading /></div>;

  const isWhatIf = story.type === 'whatif';

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(145deg, #fffdf0 0%, #fef9e7 50%, #fef3c7 100%)' }}>
      {/* 纹理 */}
      <div className="fixed inset-0 pointer-events-none opacity-30" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }} />

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/40 backdrop-blur-sm border-b border-amber-200/50">
        <div className="max-w-3xl mx-auto px-4 py-3 flex justify-between items-center">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/panel/${story.panelId}`)} icon={<ArrowLeft size={16} />}>返回面板</Button>
          <div className="flex items-center gap-2">
            {isWhatIf ? <GitBranch size={18} className="text-pink-500" /> : <Target size={18} className="text-amber-500" />}
            <span style={{ fontFamily: '"Caveat", cursive', fontSize: '18px', fontWeight: 600, color: '#92400e' }}>
              {isWhatIf ? 'What If 故事' : '我想要 故事'}
            </span>
          </div>
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" icon={<Share2 size={14} />} />
          </div>
        </div>
      </header>

      <main className="pt-20 pb-16 px-4 flex items-center justify-center min-h-screen">
        <div className="max-w-xl w-full">
          {/* 故事卡片 */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative">
            {/* 图钉 */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full shadow-lg" style={{ background: `radial-gradient(circle at 30% 30%, ${isWhatIf ? '#ec4899' : '#78716c'} 0%, #292524 100%)`, zIndex: 10 }} />
            
            {/* 胶带装饰 - 改为暖灰色 */}
            <div className="absolute -top-2 left-8 w-12 h-4 opacity-20" style={{ background: 'linear-gradient(90deg, transparent, #94a3b8 15%, #94a3b8 85%, transparent)', transform: 'rotate(-3deg)' }} />
            <div className="absolute -top-2 right-8 w-12 h-4 opacity-20" style={{ background: 'linear-gradient(90deg, transparent, #94a3b8 15%, #94a3b8 85%, transparent)', transform: 'rotate(3deg)' }} />

            <div className="bg-white shadow-2xl border border-stone-100 overflow-hidden" style={{ boxShadow: '0 20px 50px -12px rgba(0,0,0,0.1)' }}>
              {/* 顶部装饰条 */}
              <div className="h-1.5" style={{ background: isWhatIf ? 'linear-gradient(90deg, #ec4899, #f472b6)' : 'linear-gradient(90deg, #78716c, #a8a29e)' }} />

              <div className="p-8">
                {/* 标题区域 */}
                {story.input.wishText && (
                  <div className="mb-6 pb-4 border-b border-stone-100">
                    <p className="text-xs text-stone-400 uppercase tracking-widest mb-1" style={{ fontFamily: '"Caveat", cursive' }}>我的愿望</p>
                    <p style={{ fontFamily: '"Caveat", cursive', fontSize: '20px', color: '#1c1917', fontWeight: 600 }}>"{story.input.wishText}"</p>
                  </div>
                )}
                {story.input.modifiedText && (
                  <div className="mb-6 pb-4 border-b border-stone-100">
                    <p className="text-xs text-stone-400 uppercase tracking-widest mb-1" style={{ fontFamily: '"Caveat", cursive' }}>假设条件</p>
                    <p style={{ fontFamily: '"Caveat", cursive', fontSize: '20px', color: '#1c1917', fontWeight: 600 }}>"{story.input.modifiedText}"</p>
                  </div>
                )}

                {/* 故事正文 */}
                <div className="min-h-[240px]">
                  <p style={{ fontFamily: '"Caveat", cursive', fontSize: '19px', lineHeight: '1.8', color: '#44403c', whiteSpace: 'pre-wrap' }}>
                    {displayedText}
                    {isTyping && <span className="inline-block w-0.5 h-5 bg-stone-400 ml-0.5 animate-pulse" />}
                  </p>
                </div>

                {/* 跳过 */}
                {isTyping && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-6 text-center">
                    <button onClick={skipTyping} className="text-xs text-stone-400 hover:text-stone-600 transition-colors uppercase tracking-widest" style={{ fontFamily: '"Caveat", cursive' }}>跳过动画</button>
                  </motion.div>
                )}
              </div>

              {/* 底部 */}
              <div className="px-8 py-4 bg-stone-50 border-t border-stone-100">
                <p className="text-center text-xs text-stone-400" style={{ fontFamily: '"Caveat", cursive' }}>
                  生成于 {new Date(story.createdAt).toLocaleString('zh-CN')}
                </p>
              </div>
            </div>
          </motion.div>

          {/* 操作按钮 */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-6 flex justify-center gap-3">
            <Tooltip content="探索人生的另一种可能性，看看做出不同选择的平行世界的你是怎样的">
              <Button variant="outline" size="sm" onClick={() => navigate(`/whatif/${story.panelId}`)} icon={<GitBranch size={14} />}>
                再试一个 What If
              </Button>
            </Tooltip>
            <Tooltip content="输入你的愿望或目标，开启一段达成梦想的未来旅程">
              <Button variant="outline" size="sm" onClick={() => navigate(`/wish/${story.panelId}`)} icon={<Target size={14} />}>
                再许一个愿望
              </Button>
            </Tooltip>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
