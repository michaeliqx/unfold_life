import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, SkipForward } from 'lucide-react';
import { Button, Input, Select, Textarea, TagInput, Loading } from '../../components/ui';
import { useStore } from '../../store/useStore';
import { panelAPI } from '../../services/api';
import { GENDER_OPTIONS, MBTI_OPTIONS, MARITAL_STATUS_OPTIONS, EDUCATION_OPTIONS, HOBBY_SUGGESTIONS, ZODIAC_OPTIONS } from '../../types';
import type { UserInput } from '../../types';

const STEPS = [
  { key: 'basic', title: '基本信息', subtitle: '让我认识你', fields: ['nickname', 'gender', 'age', 'zodiac'] },
  { key: 'personality', title: '个性特点', subtitle: '你是怎样的人', fields: ['mbti', 'occupation'] },
  { key: 'life', title: '生活状态', subtitle: '你的生活', fields: ['maritalStatus', 'education', 'city', 'hometown'] },
  { key: 'interests', title: '兴趣爱好', subtitle: '你喜欢什么', fields: ['hobbies'] },
  { key: 'description', title: '自我描述', subtitle: '用你的话介绍自己', fields: ['selfDescription'] },
];

export default function Create() {
  const navigate = useNavigate();
  const { draftInput, setDraftInput, resetDraftInput, addPanel, setLoading, isLoading } = useStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleInputChange = (field: keyof UserInput, value: UserInput[keyof UserInput]) => {
    setDraftInput({ [field]: value });
  };

  const nextStep = () => { if (currentStep < STEPS.length - 1) setCurrentStep(currentStep + 1); };
  const prevStep = () => { if (currentStep > 0) setCurrentStep(currentStep - 1); };

  const handleSubmit = async () => {
    setIsGenerating(true);
    setLoading(true);
    try {
      const panel = await panelAPI.create(draftInput);
      addPanel(panel);
      resetDraftInput();
      navigate(`/panel/${panel.id}`);
    } catch (error) {
      console.error('创建面板失败:', error);
      alert('创建失败，请重试');
    } finally {
      setIsGenerating(false);
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    const step = STEPS[currentStep];
    switch (step.key) {
      case 'basic':
        return (
          <div className="space-y-5">
            <Input label="昵称" placeholder="你希望被怎样称呼？" value={draftInput.nickname || ''} onChange={(e) => handleInputChange('nickname', e.target.value)} />
            <div className="grid grid-cols-2 gap-4">
              <Select label="性别" options={GENDER_OPTIONS} value={draftInput.gender || ''} onChange={(e) => handleInputChange('gender', e.target.value as UserInput['gender'])} />
              <Select label="星座" options={ZODIAC_OPTIONS} placeholder="你的星座" value={draftInput.zodiac || ''} onChange={(e) => handleInputChange('zodiac', e.target.value)} />
            </div>
            <Input label="年龄" type="number" placeholder="你的年龄" min={1} max={120} value={draftInput.age || ''} onChange={(e) => handleInputChange('age', parseInt(e.target.value) || undefined)} />
          </div>
        );
      case 'personality':
        return (
          <div className="space-y-5">
            <Select label="MBTI 人格类型" options={MBTI_OPTIONS} placeholder="选择你的 MBTI" value={draftInput.mbti || ''} onChange={(e) => handleInputChange('mbti', e.target.value)} />
            <Input label="职业" placeholder="你从事什么工作？" value={draftInput.occupation || ''} onChange={(e) => handleInputChange('occupation', e.target.value)} />
          </div>
        );
      case 'life':
        return (
          <div className="space-y-5">
            <Select label="情感状态" options={MARITAL_STATUS_OPTIONS} value={draftInput.maritalStatus || ''} onChange={(e) => handleInputChange('maritalStatus', e.target.value as UserInput['maritalStatus'])} />
            <Select label="教育背景" options={EDUCATION_OPTIONS} value={draftInput.education || ''} onChange={(e) => handleInputChange('education', e.target.value)} />
            <div className="grid grid-cols-2 gap-4">
              <Input label="现居地" placeholder="你现在住在哪个城市？" value={draftInput.city || ''} onChange={(e) => handleInputChange('city', e.target.value)} />
              <Input label="家乡" placeholder="你来自哪里？" value={draftInput.hometown || ''} onChange={(e) => handleInputChange('hometown', e.target.value)} />
            </div>
          </div>
        );
      case 'interests':
        return <TagInput label="兴趣爱好" value={draftInput.hobbies || []} onChange={(hobbies) => handleInputChange('hobbies', hobbies)} suggestions={HOBBY_SUGGESTIONS} placeholder="输入爱好后按回车添加" />;
      case 'description':
        return <Textarea label="自我描述" placeholder="可以的话，介绍一下你自己，说说你的故事，你的过去、经历、性格、梦想..." rows={5} maxLength={500} showCount value={draftInput.selfDescription || ''} onChange={(e) => handleInputChange('selfDescription', e.target.value)} />;
      default:
        return null;
    }
  };

  if (isGenerating) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(145deg, #fffdf0 0%, #fef9e7 50%, #fef3c7 100%)' }}>
        <div className="text-center">
          <Loading text="AI 正在拆解你的人生..." />
          <p className="mt-4 text-amber-700" style={{ fontFamily: '"Caveat", cursive', fontSize: '18px' }}>请稍等，这需要一点时间...</p>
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
        <div className="max-w-2xl mx-auto px-4 py-3 flex justify-between items-center">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)} icon={<ArrowLeft size={16} />}>返回</Button>
          <span style={{ fontFamily: '"Caveat", cursive', fontSize: '16px', color: '#92400e' }}>{currentStep + 1} / {STEPS.length}</span>
        </div>
      </header>

      <main className="pt-20 pb-16 px-4 min-h-screen flex items-center justify-center">
        <div className="w-full max-w-md">
          {/* 进度条 - 手绘风格 */}
          <div className="mb-6 relative">
            <div className="h-2 bg-amber-200/50 rounded-full overflow-hidden" style={{ boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1)' }}>
              <motion.div
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg, #f59e0b, #ea580c)' }}
                initial={{ width: 0 }}
                animate={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            {/* 进度点 */}
            <div className="flex justify-between mt-1">
              {STEPS.map((_, i) => (
                <div key={i} className={`w-2 h-2 rounded-full ${i <= currentStep ? 'bg-amber-500' : 'bg-amber-200'}`} />
              ))}
            </div>
          </div>

          {/* 步骤标题卡片 */}
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-4 relative"
          >
            {/* 图钉 */}
            <div className="absolute -top-2 left-6 w-4 h-4 rounded-full shadow-md" style={{ background: 'radial-gradient(circle at 30% 30%, #ef4444 0%, #991b1b 100%)' }} />
            
            <div className="bg-white p-4 shadow-md border-l-4 border-stone-300" style={{ transform: 'rotate(-0.5deg)', boxShadow: '2px 3px 8px rgba(0,0,0,0.08)' }}>
              <h2 style={{ fontFamily: '"Caveat", cursive', fontSize: '26px', fontWeight: 700, color: '#1c1917' }}>{STEPS[currentStep].title}</h2>
              <p style={{ fontFamily: '"Caveat", cursive', fontSize: '16px', color: '#78716c' }}>{STEPS[currentStep].subtitle} (可跳过)</p>
            </div>
          </motion.div>

          {/* 表单内容 */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="relative"
            >
              {/* 胶带装饰 - 改为更透明的灰色 */}
              <div className="absolute -top-2 right-8 w-14 h-4 opacity-30" style={{ background: 'linear-gradient(90deg, transparent, #94a3b8 15%, #94a3b8 85%, transparent)', transform: 'rotate(2deg)', backdropFilter: 'blur(1px)' }} />
              
              <div className="bg-white p-6 shadow-xl border border-stone-100" style={{ boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)' }}>
                {renderStepContent()}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* 操作按钮 */}
          <div className="mt-6 flex justify-between items-center">
            <Button variant="ghost" size="sm" onClick={prevStep} disabled={currentStep === 0} icon={<ArrowLeft size={14} />}>上一步</Button>
            <div className="flex gap-2">
              {currentStep < STEPS.length - 1 && (
                <Button variant="ghost" size="sm" onClick={nextStep} icon={<SkipForward size={14} />}>跳过</Button>
              )}
              {currentStep < STEPS.length - 1 ? (
                <Button size="sm" onClick={nextStep} icon={<ArrowRight size={14} />}>下一步</Button>
              ) : (
                <Button onClick={handleSubmit} loading={isLoading} style={{ fontFamily: '"Caveat", cursive', fontSize: '18px' }}>开始拆解</Button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
