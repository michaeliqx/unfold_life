import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles, Target } from 'lucide-react';
import { Button, Textarea, Loading } from '../../components/ui';
import { useStore } from '../../store/useStore';
import { storyAPI } from '../../services/api';
import type { Panel } from '../../types';

const WISH_EXAMPLES = [
  '我想要写一本自己的小说',
  '我想要环游世界',
  '我想要创业开一家咖啡店',
  '我想要学会弹钢琴',
  '我想要拥有财务自由',
  '我想要找到人生的意义',
];

export default function Wish() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getPanelById, addStory } = useStore();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [wishText, setWishText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!id) return;
    const p = getPanelById(id);
    if (p) setPanel(p);
    else navigate('/');
  }, [id, getPanelById, navigate]);

  const handleGenerate = async () => {
    if (!panel || !id) return;
    if (!wishText.trim()) { alert('请输入你想要做的事'); return; }
    setIsGenerating(true);
    try {
      const story = await storyAPI.createWish(id, panel, wishText);
      addStory(story);
      navigate(`/story/${story.id}`);
    } catch (error) {
      console.error('生成故事失败:', error);
      alert('生成失败，请重试');
    } finally {
      setIsGenerating(false);
    }
  };

  if (!panel) return <div className="min-h-screen flex items-center justify-center" style={{ background: '#fef9ef' }}><Loading /></div>;

  if (isGenerating) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(145deg, #fffdf0 0%, #fef9e7 50%, #fef3c7 100%)' }}>
        <div className="text-center">
          <Loading text="正在为你书写未来..." />
          <p className="mt-4 text-amber-700" style={{ fontFamily: '"Caveat", cursive', fontSize: '18px' }}>你的愿望正在变成故事...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(145deg, #fffdf0 0%, #fef9e7 50%, #fef3c7 100%)' }}>
      {/* 纹理 */}
      <div className="fixed inset-0 pointer-events-none opacity-30" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }} />

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/40 backdrop-blur-sm border-b border-amber-200/50">
        <div className="max-w-3xl mx-auto px-4 py-3 flex justify-between items-center">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/panel/${id}`)} icon={<ArrowLeft size={16} />}>返回面板</Button>
          <h1 style={{ fontFamily: '"Caveat", cursive', fontSize: '22px', fontWeight: 700, color: '#92400e' }}>我想要...</h1>
          <div className="w-20" />
        </div>
      </header>

      <main className="pt-20 pb-16 px-4">
        <div className="max-w-xl mx-auto">
          {/* 用户信息卡片 */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-6 relative">
            <div className="absolute -top-2 left-6 w-4 h-4 rounded-full shadow-md" style={{ background: 'radial-gradient(circle at 30% 30%, #f59e0b 0%, #d97706 100%)' }} />
            <div className="bg-white p-4 shadow-md flex items-center gap-4 border-l-4 border-stone-200" style={{ transform: 'rotate(-0.5deg)' }}>
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-stone-400 to-stone-600 flex items-center justify-center text-white text-xl font-bold shadow" style={{ fontFamily: '"Caveat", cursive' }}>
                {panel.userInput.nickname?.[0] || '?'}
              </div>
              <div>
                <h2 style={{ fontFamily: '"Caveat", cursive', fontSize: '22px', fontWeight: 700, color: '#1c1917' }}>{panel.userInput.nickname || '我'}的当前状态</h2>
                <p style={{ fontFamily: '"Caveat", cursive', fontSize: '14px', color: '#78716c' }}>
                  {[panel.userInput.age && `${panel.userInput.age}岁`, panel.userInput.zodiac, panel.userInput.occupation, panel.userInput.city].filter(Boolean).join(' | ')}
                </p>
              </div>
            </div>
          </motion.div>

          {/* 输入区域 */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="relative">
            <div className="absolute -top-2 right-8 w-14 h-4 opacity-30" style={{ background: 'linear-gradient(90deg, transparent, #94a3b8 15%, #94a3b8 85%, transparent)', transform: 'rotate(2deg)', backdropFilter: 'blur(1px)' }} />
            <div className="bg-white p-6 shadow-xl border border-stone-100" style={{ boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)' }}>
              <div className="flex items-center gap-2 mb-3">
                <Target className="text-stone-600" size={20} />
                <h3 style={{ fontFamily: '"Caveat", cursive', fontSize: '20px', fontWeight: 600, color: '#1c1917' }}>描述你的愿望</h3>
              </div>
              <Textarea
                placeholder="输入你想要做的事、想要达成的目标..."
                rows={5}
                maxLength={500}
                showCount
                value={wishText}
                onChange={e => setWishText(e.target.value)}
              />
            </div>
          </motion.div>

          {/* 示例 */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-5">
            <p style={{ fontFamily: '"Caveat", cursive', fontSize: '15px', color: '#78716c', marginBottom: '8px' }}>试试这些：</p>
            <div className="flex flex-wrap gap-2">
              {WISH_EXAMPLES.map(ex => (
                <button
                  key={ex}
                  onClick={() => setWishText(ex)}
                  className="px-3 py-1 bg-white border border-stone-200 text-stone-600 rounded-full text-sm hover:bg-stone-50 transition-colors shadow-sm"
                  style={{ fontFamily: '"Caveat", cursive', fontSize: '14px' }}
                >
                  {ex}
                </button>
              ))}
            </div>
          </motion.div>

          {/* 生成按钮 */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-8 text-center">
            <Button size="lg" onClick={handleGenerate} icon={<Sparkles size={18} />} style={{ fontFamily: '"Caveat", cursive', fontSize: '20px' }}>
              生成故事
            </Button>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
