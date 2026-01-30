import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { Button, Input, Select, Textarea, Loading } from '../../components/ui';
import { useStore } from '../../store/useStore';
import { storyAPI } from '../../services/api';
import { MBTI_OPTIONS, MARITAL_STATUS_OPTIONS, ZODIAC_OPTIONS } from '../../types';
import type { UserInput, Panel } from '../../types';

export default function WhatIf() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getPanelById, addStory } = useStore();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [modified, setModified] = useState<Partial<UserInput>>({});
  const [modifiedText, setModifiedText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!id) return;
    const p = getPanelById(id);
    if (p) setPanel(p);
    else navigate('/');
  }, [id, getPanelById, navigate]);

  const handleModify = (field: keyof UserInput, value: UserInput[keyof UserInput]) => {
    setModified(prev => ({ ...prev, [field]: value }));
  };

  const handleGenerate = async () => {
    if (!panel || !id) return;
    if (Object.keys(modified).length === 0 && !modifiedText.trim()) {
      alert('请至少修改一个条件或填写想改变的内容');
      return;
    }
    setIsGenerating(true);
    try {
      const story = await storyAPI.createWhatIf(id, panel, modified, modifiedText);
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
          <Loading text="正在探索平行时空..." />
          <p className="mt-4 text-amber-700" style={{ fontFamily: '"Caveat", cursive', fontSize: '18px' }}>如果当初...会怎样呢？</p>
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
        <div className="max-w-4xl mx-auto px-4 py-3 flex justify-between items-center">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/panel/${id}`)} icon={<ArrowLeft size={16} />}>返回面板</Button>
          <h1 style={{ fontFamily: '"Caveat", cursive', fontSize: '22px', fontWeight: 700, color: '#92400e' }}>What If - 平行时空</h1>
          <div className="w-20" />
        </div>
      </header>

      <main className="pt-20 pb-16 px-4">
        <div className="max-w-3xl mx-auto">
          {/* 说明 */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-6">
            <p style={{ fontFamily: '"Caveat", cursive', fontSize: '20px', color: '#78716c' }}>如果当初做了不同的选择，人生会怎样？</p>
          </motion.div>

          {/* 对比面板 */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* 原始 */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="relative">
              <div className="absolute -top-2 left-6 w-4 h-4 rounded-full shadow-md" style={{ background: 'radial-gradient(circle at 30% 30%, #a8a29e 0%, #57534e 100%)' }} />
              <div className="bg-stone-100/80 p-5 shadow-md border border-stone-200" style={{ transform: 'rotate(-0.5deg)' }}>
                <h3 style={{ fontFamily: '"Caveat", cursive', fontSize: '20px', fontWeight: 600, color: '#57534e', marginBottom: '12px' }}>现实中的你</h3>
                <div className="space-y-2 text-sm text-stone-600" style={{ fontFamily: '"Caveat", cursive', fontSize: '15px' }}>
                  <div className="flex justify-between"><span>昵称</span><span className="text-stone-900 font-semibold">{panel.userInput.nickname || '-'}</span></div>
                  <div className="flex justify-between"><span>年龄</span><span className="text-stone-900 font-semibold">{panel.userInput.age || '-'}</span></div>
                  <div className="flex justify-between"><span>MBTI</span><span className="text-stone-900 font-semibold">{panel.userInput.mbti || '-'}</span></div>
                  <div className="flex justify-between"><span>职业</span><span className="text-stone-900 font-semibold">{panel.userInput.occupation || '-'}</span></div>
                  <div className="flex justify-between"><span>现居地</span><span className="text-stone-900 font-semibold">{panel.userInput.city || '-'}</span></div>
                  <div className="flex justify-between"><span>家乡</span><span className="text-stone-900 font-semibold">{panel.userInput.hometown || '-'}</span></div>
                  <div className="flex justify-between"><span>星座</span><span className="text-stone-900 font-semibold">{panel.userInput.zodiac || '-'}</span></div>
                  <div className="flex justify-between"><span>婚姻</span><span className="text-stone-900 font-semibold">{MARITAL_STATUS_OPTIONS.find(m => m.value === panel.userInput.maritalStatus)?.label || '-'}</span></div>
                </div>
              </div>
            </motion.div>

            {/* 修改 */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="relative">
              <div className="absolute -top-2 left-6 w-4 h-4 rounded-full shadow-md" style={{ background: 'radial-gradient(circle at 30% 30%, #78716c 0%, #292524 100%)' }} />
              <div className="bg-white p-5 shadow-lg border border-stone-200" style={{ transform: 'rotate(0.5deg)', boxShadow: '2px 4px 12px rgba(0,0,0,0.1)' }}>
                <h3 style={{ fontFamily: '"Caveat", cursive', fontSize: '20px', fontWeight: 600, color: '#1c1917', marginBottom: '12px' }}>平行时空的你</h3>
                <div className="space-y-3">
                  <Input label="昵称" placeholder={panel.userInput.nickname || '输入'} value={modified.nickname || ''} onChange={e => handleModify('nickname', e.target.value)} />
                  <Input label="年龄" type="number" placeholder={String(panel.userInput.age || '')} value={modified.age || ''} onChange={e => handleModify('age', parseInt(e.target.value) || undefined)} />
                  <Select label="MBTI" options={MBTI_OPTIONS} placeholder={panel.userInput.mbti || '选择'} value={modified.mbti || ''} onChange={e => handleModify('mbti', e.target.value)} />
                  <Input label="职业" placeholder={panel.userInput.occupation || '输入'} value={modified.occupation || ''} onChange={e => handleModify('occupation', e.target.value)} />
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="现居地" placeholder={panel.userInput.city || '输入'} value={modified.city || ''} onChange={e => handleModify('city', e.target.value)} />
                    <Input label="家乡" placeholder={panel.userInput.hometown || '输入'} value={modified.hometown || ''} onChange={e => handleModify('hometown', e.target.value)} />
                  </div>
                  <Select label="星座" options={ZODIAC_OPTIONS} placeholder={panel.userInput.zodiac || '选择'} value={modified.zodiac || ''} onChange={e => handleModify('zodiac', e.target.value)} />
                  <Select label="情感状态" options={MARITAL_STATUS_OPTIONS} value={modified.maritalStatus || ''} onChange={e => handleModify('maritalStatus', e.target.value as UserInput['maritalStatus'])} />
                </div>
              </div>
            </motion.div>
          </div>

          {/* 自由描述 */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-6 relative">
            <div className="absolute -top-2 right-8 w-14 h-4 opacity-30" style={{ background: 'linear-gradient(90deg, transparent, #94a3b8 15%, #94a3b8 85%, transparent)', transform: 'rotate(1deg)', backdropFilter: 'blur(1px)' }} />
            <div className="bg-white p-6 shadow-xl border border-stone-100">
              <Textarea
                label="或者，用文字描述你想改变的条件"
                placeholder="例如：如果我在25岁那年选择了出国留学..."
                rows={3}
                maxLength={300}
                showCount
                value={modifiedText}
                onChange={e => setModifiedText(e.target.value)}
              />
            </div>
          </motion.div>

          {/* 生成按钮 */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-8 text-center">
            <Button size="lg" onClick={handleGenerate} icon={<Sparkles size={18} />} style={{ fontFamily: '"Caveat", cursive', fontSize: '20px' }}>
              去看看平行时空的自己
            </Button>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
