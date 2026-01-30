import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, User, GitBranch, Target, Trash2, Clock, Plus } from 'lucide-react';
import { Button } from '../../components/ui';
import { useStore } from '../../store/useStore';

export default function History() {
  const navigate = useNavigate();
  const { panels, stories, deletePanel, deleteStory } = useStore();

  const handleDeletePanel = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('确定要删除这个面板吗？相关的故事也会被删除。')) deletePanel(id);
  };

  const handleDeleteStory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('确定要删除这个故事吗？')) deleteStory(id);
  };

  const formatDate = (d: string) => new Date(d).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(145deg, #fefce8 0%, #fef3c7 50%, #fed7aa 100%)' }}>
      {/* 纹理 */}
      <div className="fixed inset-0 pointer-events-none opacity-25" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }} />

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-amber-100/90 backdrop-blur-sm border-b border-amber-300/50">
        <div className="max-w-3xl mx-auto px-4 py-3 flex justify-between items-center">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')} icon={<ArrowLeft size={16} />}>返回首页</Button>
          <h1 style={{ fontFamily: '"Caveat", cursive', fontSize: '22px', fontWeight: 700, color: '#92400e' }}>历史记录</h1>
          <div className="w-20" />
        </div>
      </header>

      <main className="pt-20 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          {/* 面板列表 */}
          <section className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <User size={18} className="text-amber-600" />
              <h2 style={{ fontFamily: '"Caveat", cursive', fontSize: '20px', fontWeight: 600, color: '#92400e' }}>
                人物面板 ({panels.length})
              </h2>
            </div>

            {panels.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative">
                <div className="absolute -top-2 left-6 w-4 h-4 rounded-full shadow-md" style={{ background: 'radial-gradient(circle at 30% 30%, #9ca3af 0%, #6b7280 100%)' }} />
                <div className="bg-white/80 p-8 shadow-md text-center" style={{ transform: 'rotate(-0.5deg)' }}>
                  <p className="mb-4" style={{ fontFamily: '"Caveat", cursive', fontSize: '18px', color: '#6b7280' }}>还没有创建过面板</p>
                  <Button onClick={() => navigate('/create')} icon={<Plus size={16} />}>开始创建</Button>
                </div>
              </motion.div>
            ) : (
              <div className="space-y-3">
                {panels.map((panel, i) => (
                  <motion.div
                    key={panel.id}
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="relative cursor-pointer"
                    onClick={() => navigate(`/panel/${panel.id}`)}
                  >
                    <div className="absolute -top-1.5 left-4 w-3 h-3 rounded-full shadow" style={{ background: 'radial-gradient(circle at 30% 30%, #f59e0b 0%, #d97706 100%)' }} />
                    <div className="bg-white/90 p-4 shadow-md flex items-center justify-between hover:shadow-lg transition-shadow" style={{ transform: `rotate(${(i % 2 === 0 ? -0.3 : 0.3)}deg)` }}>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold shadow" style={{ fontFamily: '"Caveat", cursive' }}>
                          {panel.userInput.nickname?.[0] || '?'}
                        </div>
                        <div>
                          <h3 style={{ fontFamily: '"Caveat", cursive', fontSize: '18px', fontWeight: 600, color: '#374151' }}>
                            {panel.userInput.nickname || '未命名'}的面板
                          </h3>
                          <p className="text-sm text-gray-500" style={{ fontFamily: '"Caveat", cursive' }}>
                            {[panel.userInput.age && `${panel.userInput.age}岁`, panel.userInput.zodiac, panel.userInput.occupation, panel.userInput.city].filter(Boolean).join(' | ') || '暂无信息'}
                          </p>
                          <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                            <Clock size={10} /> {formatDate(panel.createdAt)}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={e => handleDeletePanel(panel.id, e)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </section>

          {/* 故事列表 */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <GitBranch size={18} className="text-pink-500" />
              <h2 style={{ fontFamily: '"Caveat", cursive', fontSize: '20px', fontWeight: 600, color: '#92400e' }}>
                生成的故事 ({stories.length})
              </h2>
            </div>

            {stories.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative">
                <div className="absolute -top-2 left-6 w-4 h-4 rounded-full shadow-md" style={{ background: 'radial-gradient(circle at 30% 30%, #9ca3af 0%, #6b7280 100%)' }} />
                <div className="bg-white/80 p-8 shadow-md text-center" style={{ transform: 'rotate(0.5deg)' }}>
                  <p style={{ fontFamily: '"Caveat", cursive', fontSize: '18px', color: '#6b7280' }}>还没有生成过故事</p>
                </div>
              </motion.div>
            ) : (
              <div className="space-y-3">
                {stories.map((story, i) => {
                  const isWhatIf = story.type === 'whatif';
                  return (
                    <motion.div
                      key={story.id}
                      initial={{ opacity: 0, x: 15 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="relative cursor-pointer"
                      onClick={() => navigate(`/story/${story.id}`)}
                    >
                      <div className="absolute -top-1.5 left-4 w-3 h-3 rounded-full shadow" style={{ background: `radial-gradient(circle at 30% 30%, ${isWhatIf ? '#ec4899' : '#f59e0b'} 0%, #991b1b 100%)` }} />
                      <div 
                        className="p-4 shadow-md flex items-center justify-between hover:shadow-lg transition-shadow"
                        style={{ 
                          background: isWhatIf ? '#fdf2f8' : '#fffbeb',
                          transform: `rotate(${(i % 2 === 0 ? 0.3 : -0.3)}deg)` 
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center ${isWhatIf ? 'bg-pink-100 text-pink-600' : 'bg-amber-100 text-amber-600'}`}>
                            {isWhatIf ? <GitBranch size={16} /> : <Target size={16} />}
                          </div>
                          <div>
                            <h3 style={{ fontFamily: '"Caveat", cursive', fontSize: '17px', fontWeight: 600, color: '#374151' }}>
                              {isWhatIf ? 'What If 故事' : '我想要 故事'}
                            </h3>
                            <p className="text-sm text-gray-500 line-clamp-1 max-w-xs" style={{ fontFamily: '"Caveat", cursive' }}>
                              {story.input.wishText || story.input.modifiedText || story.story.slice(0, 40) + '...'}
                            </p>
                            <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                              <Clock size={10} /> {formatDate(story.createdAt)}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={e => handleDeleteStory(story.id, e)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
