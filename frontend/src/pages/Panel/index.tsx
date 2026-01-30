import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, GitBranch, Target, Save, Edit2, RefreshCw, X, Check, Plus, Palette } from 'lucide-react';
import { Button, Loading, Tooltip } from '../../components/ui';
import { useStore } from '../../store/useStore';
import { panelAPI } from '../../services/api';
import type { DimensionItem, DimensionType, Panel as PanelType, Dimension, CardStyleType, CardLayout } from '../../types';
import { DIMENSION_CONFIG } from '../../types';

// 样式类型（与types中的CardStyleType一致）
type NoteStyle = CardStyleType;

// 所有可用样式
const ALL_STYLES: NoteStyle[] = ['sticky', 'photo', 'card', 'memo', 'torn', 'clip', 'tape', 'chalk', 'glass', 'newspaper', 'blueprint', 'minimal'];

// 样式名称映射
const STYLE_NAMES: Record<NoteStyle, string> = {
  sticky: '便利贴',
  photo: '照片',
  card: '卡片',
  memo: '备忘录',
  torn: '撕纸',
  clip: '回形针',
  tape: '胶带',
  chalk: '黑板',
  glass: '毛玻璃',
  newspaper: '报纸',
  blueprint: '蓝图',
  minimal: '极简',
};

// 默认位置配置 - 放射状分布，位置更分散避免重叠
const defaultPositions: Record<DimensionType, { x: number; y: number; rotate: string; style: NoteStyle }> = {
  career:       { x: -140, y: -320, rotate: '-2deg',  style: 'sticky' },
  relationship: { x: 200,  y: -280, rotate: '4deg',   style: 'photo' },
  health:       { x: 320,  y: -40,  rotate: '-3deg',  style: 'memo' },
  growth:       { x: 240,  y: 160,  rotate: '3deg',   style: 'clip' },
  lifestyle:    { x: -100, y: 220,  rotate: '-2deg',  style: 'chalk' },
  social:       { x: -460, y: 140,  rotate: '2deg',   style: 'tape' },    // 往左移80px
  finance:      { x: -480, y: -60,  rotate: '3deg',   style: 'card' },    // 往左移80px
  hobby:        { x: -440, y: -260, rotate: '-3deg',  style: 'torn' },    // 往左移80px
};

// 卡片状态类型
type CardState = {
  x: number;
  y: number;
  rotate: number; // 旋转角度（度）
  style: NoteStyle;
  zIndex: number;
};

// 颜色配置
const dimensionColors: Record<DimensionType, { primary: string; secondary: string; text: string }> = {
  career:       { primary: '#2563eb', secondary: '#fffbeb', text: '#1e293b' },
  relationship: { primary: '#db2777', secondary: '#fdf2f8', text: '#831843' },
  finance:      { primary: '#059669', secondary: '#f0fdf4', text: '#064e3b' },
  health:       { primary: '#d97706', secondary: '#fffbeb', text: '#451a03' },
  hobby:        { primary: '#7c3aed', secondary: '#f5f3ff', text: '#4c1d95' },
  growth:       { primary: '#0891b2', secondary: '#ecfeff', text: '#164e63' },
  social:       { primary: '#2563eb', secondary: '#eff6ff', text: '#1e3a8a' },
  lifestyle:    { primary: '#ea580c', secondary: '#1e293b', text: '#f8fafc' },
};

// ==================== 红线连接组件 ====================
function RedThreads({ centerRef, noteRefs, cardStates }: { 
  centerRef: React.RefObject<HTMLDivElement>;
  noteRefs: React.MutableRefObject<Map<DimensionType, HTMLDivElement | null>>;
  cardStates: Record<DimensionType, CardState>;
}) {
  const [lines, setLines] = useState<{ x1: number; y1: number; x2: number; y2: number; key: string }[]>([]);

  useEffect(() => {
    const updateLines = () => {
      if (!centerRef.current) return;
      const centerRect = centerRef.current.getBoundingClientRect();
      const centerX = centerRect.left + centerRect.width / 2;
      const centerY = centerRect.top + centerRect.height / 2;

      const newLines: typeof lines = [];
      noteRefs.current.forEach((el, type) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        
        // 获取卡片的旋转角度
        const rotate = cardStates[type]?.rotate || 0;
        const rotateRad = (rotate * Math.PI) / 180;
        
        // 计算卡片未旋转时的中心点
        const cardCenterX = rect.left + rect.width / 2;
        const cardCenterY = rect.top + rect.height / 2;
        
        // 计算顶部中心相对于卡片中心的偏移（未旋转状态）
        const offsetY = -rect.height / 2 + 8; // 图钉位置偏移
        
        // 应用旋转变换，计算旋转后顶部中心的实际位置
        const noteX = cardCenterX + offsetY * Math.sin(rotateRad);
        const noteY = cardCenterY + offsetY * Math.cos(rotateRad);
        
        newLines.push({ 
          x1: centerX, 
          y1: centerY, 
          x2: noteX, 
          y2: noteY,
          key: type 
        });
      });
      setLines(newLines);
    };

    const timer = setTimeout(updateLines, 100);
    window.addEventListener('resize', updateLines);
    
    // 使用 MutationObserver 监听DOM变化
    const observer = new MutationObserver(updateLines);
    noteRefs.current.forEach(el => {
      if (el) observer.observe(el, { attributes: true, attributeFilter: ['style'] });
    });

    return () => { 
      clearTimeout(timer); 
      window.removeEventListener('resize', updateLines);
      observer.disconnect();
    };
  }, [centerRef, noteRefs, cardStates]);

  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 5 }}>
      {lines.map((line, i) => (
        <motion.line
          key={line.key}
          x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2}
          stroke="#dc2626" strokeWidth="1.5" opacity="0.6"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.6 }}
          transition={{ duration: 0.6, delay: i * 0.08 + 0.3 }}
        />
      ))}
    </svg>
  );
}

// ==================== 图钉组件 ====================
function Pin({ color = '#dc2626' }: { color?: string }) {
  return (
    <div 
      className="absolute w-3.5 h-3.5 rounded-full shadow-md"
      style={{ 
        background: `radial-gradient(circle at 30% 30%, ${color} 0%, #991b1b 100%)`,
        boxShadow: '1px 2px 3px rgba(0,0,0,0.4)',
        top: '-5px', left: '50%', transform: 'translateX(-50%)',
        zIndex: 10,
      }}
    />
  );
}

// ==================== 旋转手柄组件 ====================
function RotateHandle({ onRotate, isHovering }: { onRotate: (e: React.MouseEvent) => void; isHovering: boolean }) {
  return (
    <div
      className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-blue-500 hover:bg-blue-600 cursor-grab active:cursor-grabbing flex items-center justify-center transition-all shadow-md border-2 border-white"
      style={{ 
        opacity: isHovering ? 1 : 0,
        transform: isHovering ? 'scale(1)' : 'scale(0.8)',
        zIndex: 30,
      }}
      onMouseDown={onRotate}
      title="拖拽旋转卡片"
    >
      <RefreshCw size={14} className="text-white" />
    </div>
  );
}

// ==================== 旋转逻辑 Hook ====================
function useRotation(initialRotate: number, onRotateEnd: (rotate: number) => void, containerRef: React.RefObject<HTMLDivElement>) {
  const [isRotating, setIsRotating] = useState(false);
  const [currentRotate, setCurrentRotate] = useState(initialRotate);
  const startAngleRef = useRef(0);
  const startRotateRef = useRef(0);
  const centerRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const currentRotateRef = useRef(initialRotate);

  const handleRotateStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    centerRef.current = { x: centerX, y: centerY };

    const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);
    startAngleRef.current = angle;
    startRotateRef.current = currentRotateRef.current;
    setIsRotating(true);
  }, [containerRef]);

  useEffect(() => {
    if (!isRotating) return;

    let lastMouseEvent: MouseEvent | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      e.preventDefault();
      lastMouseEvent = e;
      
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(() => {
          if (!lastMouseEvent) return;
          
          const angle = Math.atan2(
            lastMouseEvent.clientY - centerRef.current.y,
            lastMouseEvent.clientX - centerRef.current.x
          ) * (180 / Math.PI);
          
          let newRotate = startRotateRef.current + (angle - startAngleRef.current);
          
          // 限制旋转范围在 -180 到 180 度之间
          while (newRotate > 180) newRotate -= 360;
          while (newRotate < -180) newRotate += 360;
          
          currentRotateRef.current = newRotate;
          setCurrentRotate(newRotate);
          rafRef.current = null;
        });
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      e.preventDefault();
      setIsRotating(false);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      onRotateEnd(currentRotateRef.current);
    };

    document.addEventListener('mousemove', handleMouseMove, { passive: false });
    document.addEventListener('mouseup', handleMouseUp, { passive: false });

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isRotating, onRotateEnd]);

  // 同步外部旋转变化
  useEffect(() => {
    if (!isRotating) {
      currentRotateRef.current = initialRotate;
      setCurrentRotate(initialRotate);
    }
  }, [initialRotate, isRotating]);

  return { currentRotate, handleRotateStart, isRotating };
}

// ==================== 便签组件 ====================

interface NoteProps {
  dimension: Dimension;
  colors: { primary: string; secondary: string; text: string };
  position: { x: number; y: number; rotate: number };
  onUpdate: (items: DimensionItem[]) => void;
  onRegenerate: () => void;
  isRegenerating: boolean;
  delay: number;
  noteRef: (el: HTMLDivElement | null) => void;
  onDragEnd: (x: number, y: number) => void;
  onRotateEnd: (rotate: number) => void;
  onStyleChange: (style: NoteStyle) => void;
  currentStyle: NoteStyle;
  zIndex: number;
  onFocus: () => void;
}

// 便利贴样式
function StickyNote({ dimension, onUpdate, onRegenerate, isRegenerating, delay, position, noteRef, onDragEnd, onRotateEnd, onStyleChange, currentStyle, zIndex, onFocus }: NoteProps) {
  const { isHovering, setIsHovering, editContent, renderContent, showStylePicker, setShowStylePicker, renderStylePicker } = useNoteEdit(dimension, onUpdate, onStyleChange, currentStyle);
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentRotate, handleRotateStart, isRotating } = useRotation(position.rotate, onRotateEnd, containerRef);
  
  const setRefs = useCallback((el: HTMLDivElement | null) => {
    noteRef(el);
    (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [noteRef]);
  
  return (
    <motion.div
      ref={setRefs}
      drag={!isRotating}
      dragMomentum={false}
      onDragEnd={(_, info) => onDragEnd(position.x + info.offset.x, position.y + info.offset.y)}
      onMouseDown={onFocus}
      initial={{ opacity: 0, scale: 0, x: position.x, y: position.y }}
      animate={{ opacity: 1, scale: 1, x: position.x, y: position.y, rotate: currentRotate }}
      transition={isRotating ? { duration: 0 } : { delay: delay * 0.05, duration: 0.4, type: 'spring' }}
      className="absolute w-72"
      style={{ 
        top: '50%', 
        left: '50%', 
        zIndex,
        cursor: isRotating ? 'grabbing' : 'grab'
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => { setIsHovering(false); setShowStylePicker(false); }}
    >
      <Pin />
      <div className="p-4 shadow-lg relative" style={{ background: 'linear-gradient(135deg, #fef9c3 0%, #fef08a 100%)', boxShadow: '2px 4px 8px rgba(0,0,0,0.15)' }}>
        <NoteHeader title={DIMENSION_CONFIG[dimension.type].title} color="#451a03" onRegenerate={onRegenerate} isRegenerating={isRegenerating} isHovering={isHovering} onToggleStyle={() => setShowStylePicker(!showStylePicker)} />
        {renderContent('#451a03')}
        {editContent}
        {showStylePicker && renderStylePicker()}
        <RotateHandle onRotate={handleRotateStart} isHovering={isHovering && !showStylePicker} />
      </div>
    </motion.div>
  );
}

// 照片样式
function PhotoNote({ dimension, colors, onUpdate, onRegenerate, isRegenerating, delay, position, noteRef, onDragEnd, onRotateEnd, onStyleChange, currentStyle, zIndex, onFocus }: NoteProps) {
  const { isHovering, setIsHovering, editContent, renderContent, showStylePicker, setShowStylePicker, renderStylePicker } = useNoteEdit(dimension, onUpdate, onStyleChange, currentStyle);
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentRotate, handleRotateStart, isRotating } = useRotation(position.rotate, onRotateEnd, containerRef);
  
  const setRefs = useCallback((el: HTMLDivElement | null) => {
    noteRef(el);
    (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [noteRef]);
  
  return (
    <motion.div
      ref={setRefs}
      drag={!isRotating}
      dragMomentum={false}
      onDragEnd={(_, info) => onDragEnd(position.x + info.offset.x, position.y + info.offset.y)}
      onMouseDown={onFocus}
      initial={{ opacity: 0, scale: 0.8, x: position.x, y: position.y }}
      animate={{ opacity: 1, scale: 1, x: position.x, y: position.y, rotate: currentRotate }}
      transition={isRotating ? { duration: 0 } : { delay: delay * 0.05, duration: 0.4 }}
      className="absolute w-72"
      style={{ 
        top: '50%', 
        left: '50%', 
        zIndex,
        cursor: isRotating ? 'grabbing' : 'grab'
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => { setIsHovering(false); setShowStylePicker(false); }}
    >
      <Pin color="#ec4899" />
      <div className="bg-white p-3 pb-6 shadow-lg relative" style={{ boxShadow: '2px 4px 8px rgba(0,0,0,0.15)' }}>
        <div className="h-12 mb-2 flex items-center justify-center" style={{ background: colors.secondary }}>
          <span className="text-2xl">💕</span>
        </div>
        <NoteHeader title={DIMENSION_CONFIG[dimension.type].title} color={colors.text} onRegenerate={onRegenerate} isRegenerating={isRegenerating} isHovering={isHovering} onToggleStyle={() => setShowStylePicker(!showStylePicker)} />
        {renderContent(colors.text)}
        {editContent}
        {showStylePicker && renderStylePicker()}
        <RotateHandle onRotate={handleRotateStart} isHovering={isHovering && !showStylePicker} />
      </div>
    </motion.div>
  );
}

// 卡片样式
function CardNote({ dimension, colors, onUpdate, onRegenerate, isRegenerating, delay, position, noteRef, onDragEnd, onRotateEnd, onStyleChange, currentStyle, zIndex, onFocus }: NoteProps) {
  const { isHovering, setIsHovering, editContent, renderContent, showStylePicker, setShowStylePicker, renderStylePicker } = useNoteEdit(dimension, onUpdate, onStyleChange, currentStyle);
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentRotate, handleRotateStart, isRotating } = useRotation(position.rotate, onRotateEnd, containerRef);
  
  const setRefs = useCallback((el: HTMLDivElement | null) => {
    noteRef(el);
    (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [noteRef]);
  
  return (
    <motion.div
      ref={setRefs}
      drag={!isRotating}
      dragMomentum={false}
      onDragEnd={(_, info) => onDragEnd(position.x + info.offset.x, position.y + info.offset.y)}
      onMouseDown={onFocus}
      initial={{ opacity: 0, scale: 0.8, x: position.x, y: position.y }}
      animate={{ opacity: 1, scale: 1, x: position.x, y: position.y, rotate: currentRotate }}
      transition={isRotating ? { duration: 0 } : { delay: delay * 0.05, duration: 0.4 }}
      className="absolute w-72"
      style={{ 
        top: '50%', 
        left: '50%', 
        zIndex,
        cursor: isRotating ? 'grabbing' : 'grab'
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => { setIsHovering(false); setShowStylePicker(false); }}
    >
      <Pin color="#22c55e" />
      <div className="p-4 rounded-sm relative" style={{ background: colors.secondary, boxShadow: '2px 4px 8px rgba(0,0,0,0.12)', borderTop: `3px solid ${colors.primary}` }}>
        <NoteHeader title={DIMENSION_CONFIG[dimension.type].title} color={colors.text} onRegenerate={onRegenerate} isRegenerating={isRegenerating} isHovering={isHovering} onToggleStyle={() => setShowStylePicker(!showStylePicker)} />
        {renderContent(colors.text)}
        {editContent}
        {showStylePicker && renderStylePicker()}
        <RotateHandle onRotate={handleRotateStart} isHovering={isHovering && !showStylePicker} />
      </div>
    </motion.div>
  );
}

// 备忘录样式
function MemoNote({ dimension, colors, onUpdate, onRegenerate, isRegenerating, delay, position, noteRef, onDragEnd, onRotateEnd, onStyleChange, currentStyle, zIndex, onFocus }: NoteProps) {
  const { isHovering, setIsHovering, editContent, renderContent, showStylePicker, setShowStylePicker, renderStylePicker } = useNoteEdit(dimension, onUpdate, onStyleChange, currentStyle);
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentRotate, handleRotateStart, isRotating } = useRotation(position.rotate, onRotateEnd, containerRef);
  
  const setRefs = useCallback((el: HTMLDivElement | null) => {
    noteRef(el);
    (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [noteRef]);
  
  return (
    <motion.div
      ref={setRefs}
      drag={!isRotating}
      dragMomentum={false}
      onDragEnd={(_, info) => onDragEnd(position.x + info.offset.x, position.y + info.offset.y)}
      onMouseDown={onFocus}
      initial={{ opacity: 0, scale: 0.8, x: position.x, y: position.y }}
      animate={{ opacity: 1, scale: 1, x: position.x, y: position.y, rotate: currentRotate }}
      transition={isRotating ? { duration: 0 } : { delay: delay * 0.05, duration: 0.4 }}
      className="absolute w-72"
      style={{ 
        top: '50%', 
        left: '50%', 
        zIndex,
        cursor: isRotating ? 'grabbing' : 'grab'
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => { setIsHovering(false); setShowStylePicker(false); }}
    >
      <Pin color="#f59e0b" />
      <div className="p-4 relative" style={{ background: colors.secondary, backgroundImage: 'repeating-linear-gradient(transparent, transparent 22px, #e5e5e5 22px, #e5e5e5 23px)', boxShadow: '2px 4px 8px rgba(0,0,0,0.1)', borderLeft: '3px solid #f87171' }}>
        <NoteHeader title={DIMENSION_CONFIG[dimension.type].title} color={colors.text} onRegenerate={onRegenerate} isRegenerating={isRegenerating} isHovering={isHovering} onToggleStyle={() => setShowStylePicker(!showStylePicker)} />
        {renderContent(colors.text)}
        {editContent}
        {showStylePicker && renderStylePicker()}
        <RotateHandle onRotate={handleRotateStart} isHovering={isHovering && !showStylePicker} />
      </div>
    </motion.div>
  );
}

// 撕纸样式
function TornNote({ dimension, colors, onUpdate, onRegenerate, isRegenerating, delay, position, noteRef, onDragEnd, onRotateEnd, onStyleChange, currentStyle, zIndex, onFocus }: NoteProps) {
  const { isHovering, setIsHovering, editContent, renderContent, showStylePicker, setShowStylePicker, renderStylePicker } = useNoteEdit(dimension, onUpdate, onStyleChange, currentStyle);
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentRotate, handleRotateStart, isRotating } = useRotation(position.rotate, onRotateEnd, containerRef);
  
  const setRefs = useCallback((el: HTMLDivElement | null) => {
    noteRef(el);
    (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [noteRef]);
  
  return (
    <motion.div
      ref={setRefs}
      drag={!isRotating}
      dragMomentum={false}
      onDragEnd={(_, info) => onDragEnd(position.x + info.offset.x, position.y + info.offset.y)}
      onMouseDown={onFocus}
      initial={{ opacity: 0, scale: 0.8, x: position.x, y: position.y }}
      animate={{ opacity: 1, scale: 1, x: position.x, y: position.y, rotate: currentRotate }}
      transition={isRotating ? { duration: 0 } : { delay: delay * 0.05, duration: 0.4 }}
      className="absolute w-72"
      style={{ 
        top: '50%', 
        left: '50%', 
        zIndex,
        cursor: isRotating ? 'grabbing' : 'grab'
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => { setIsHovering(false); setShowStylePicker(false); }}
    >
      <Pin color="#a855f7" />
      <div className="relative">
        <div className="absolute -top-1.5 left-0 right-0 h-3" style={{ background: colors.secondary, clipPath: 'polygon(0% 100%, 5% 40%, 10% 100%, 18% 50%, 25% 100%, 32% 60%, 40% 100%, 48% 45%, 55% 100%, 65% 55%, 72% 100%, 80% 50%, 88% 100%, 95% 60%, 100% 100%)' }} />
        <div className="p-4 pt-4 relative" style={{ background: colors.secondary, boxShadow: '2px 4px 8px rgba(0,0,0,0.1)' }}>
          <NoteHeader title={DIMENSION_CONFIG[dimension.type].title} color={colors.text} onRegenerate={onRegenerate} isRegenerating={isRegenerating} isHovering={isHovering} onToggleStyle={() => setShowStylePicker(!showStylePicker)} />
          {renderContent(colors.text)}
          {editContent}
          {showStylePicker && renderStylePicker()}
          <RotateHandle onRotate={handleRotateStart} isHovering={isHovering && !showStylePicker} />
        </div>
      </div>
    </motion.div>
  );
}

// 回形针样式
function ClipNote({ dimension, colors, onUpdate, onRegenerate, isRegenerating, delay, position, noteRef, onDragEnd, onRotateEnd, onStyleChange, currentStyle, zIndex, onFocus }: NoteProps) {
  const { isHovering, setIsHovering, editContent, renderContent, showStylePicker, setShowStylePicker, renderStylePicker } = useNoteEdit(dimension, onUpdate, onStyleChange, currentStyle);
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentRotate, handleRotateStart, isRotating } = useRotation(position.rotate, onRotateEnd, containerRef);
  
  const setRefs = useCallback((el: HTMLDivElement | null) => {
    noteRef(el);
    (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [noteRef]);
  
  return (
    <motion.div
      ref={setRefs}
      drag={!isRotating}
      dragMomentum={false}
      onDragEnd={(_, info) => onDragEnd(position.x + info.offset.x, position.y + info.offset.y)}
      onMouseDown={onFocus}
      initial={{ opacity: 0, scale: 0.8, x: position.x, y: position.y }}
      animate={{ opacity: 1, scale: 1, x: position.x, y: position.y, rotate: currentRotate }}
      transition={isRotating ? { duration: 0 } : { delay: delay * 0.05, duration: 0.4 }}
      className="absolute w-72"
      style={{ 
        top: '50%', 
        left: '50%', 
        zIndex,
        cursor: isRotating ? 'grabbing' : 'grab'
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => { setIsHovering(false); setShowStylePicker(false); }}
    >
      {/* 回形针 */}
      <div className="absolute -top-2 left-3 w-5 h-8 border-2 border-gray-400 rounded-full" style={{ borderBottom: 'none' }} />
      <div className="p-4 mt-2 bg-white relative" style={{ boxShadow: '2px 4px 8px rgba(0,0,0,0.1)' }}>
        <NoteHeader title={DIMENSION_CONFIG[dimension.type].title} color={colors.text} onRegenerate={onRegenerate} isRegenerating={isRegenerating} isHovering={isHovering} onToggleStyle={() => setShowStylePicker(!showStylePicker)} />
        {renderContent(colors.text)}
        {editContent}
        {showStylePicker && renderStylePicker()}
        <RotateHandle onRotate={handleRotateStart} isHovering={isHovering && !showStylePicker} />
      </div>
    </motion.div>
  );
}

// 胶带样式
function TapeNote({ dimension, colors, onUpdate, onRegenerate, isRegenerating, delay, position, noteRef, onDragEnd, onRotateEnd, onStyleChange, currentStyle, zIndex, onFocus }: NoteProps) {
  const { isHovering, setIsHovering, editContent, renderContent, showStylePicker, setShowStylePicker, renderStylePicker } = useNoteEdit(dimension, onUpdate, onStyleChange, currentStyle);
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentRotate, handleRotateStart, isRotating } = useRotation(position.rotate, onRotateEnd, containerRef);
  
  const setRefs = useCallback((el: HTMLDivElement | null) => {
    noteRef(el);
    (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [noteRef]);
  
  return (
    <motion.div
      ref={setRefs}
      drag={!isRotating}
      dragMomentum={false}
      onDragEnd={(_, info) => onDragEnd(position.x + info.offset.x, position.y + info.offset.y)}
      onMouseDown={onFocus}
      initial={{ opacity: 0, scale: 0.8, x: position.x, y: position.y }}
      animate={{ opacity: 1, scale: 1, x: position.x, y: position.y, rotate: currentRotate }}
      transition={isRotating ? { duration: 0 } : { delay: delay * 0.05, duration: 0.4 }}
      className="absolute w-72"
      style={{ 
        top: '50%', 
        left: '50%', 
        zIndex,
        cursor: isRotating ? 'grabbing' : 'grab'
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => { setIsHovering(false); setShowStylePicker(false); }}
    >
      {/* 胶带 */}
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-8 bg-blue-200/40 rotate-2 mix-blend-multiply border-l border-r border-blue-300/30" style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} />
      <div className="p-4 bg-[#fdfbf7] relative border border-gray-100" style={{ boxShadow: '2px 4px 12px rgba(0,0,0,0.08)' }}>
        <NoteHeader title={DIMENSION_CONFIG[dimension.type].title} color={colors.text} onRegenerate={onRegenerate} isRegenerating={isRegenerating} isHovering={isHovering} onToggleStyle={() => setShowStylePicker(!showStylePicker)} />
        {renderContent(colors.text)}
        {editContent}
        {showStylePicker && renderStylePicker()}
        <RotateHandle onRotate={handleRotateStart} isHovering={isHovering && !showStylePicker} />
      </div>
    </motion.div>
  );
}

// 玻璃拟态样式
function GlassNote({ dimension, onUpdate, onRegenerate, isRegenerating, delay, position, noteRef, onDragEnd, onRotateEnd, onStyleChange, currentStyle, zIndex, onFocus }: NoteProps) {
  const { isHovering, setIsHovering, editContent, renderContent, showStylePicker, setShowStylePicker, renderStylePicker } = useNoteEdit(dimension, onUpdate, onStyleChange, currentStyle);
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentRotate, handleRotateStart, isRotating } = useRotation(position.rotate, onRotateEnd, containerRef);
  
  const setRefs = useCallback((el: HTMLDivElement | null) => {
    noteRef(el);
    (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [noteRef]);
  
  return (
    <motion.div
      ref={setRefs}
      drag={!isRotating}
      dragMomentum={false}
      onDragEnd={(_, info) => onDragEnd(position.x + info.offset.x, position.y + info.offset.y)}
      onMouseDown={onFocus}
      initial={{ opacity: 0, scale: 0.8, x: position.x, y: position.y }}
      animate={{ opacity: 1, scale: 1, x: position.x, y: position.y, rotate: currentRotate }}
      transition={isRotating ? { duration: 0 } : { delay: delay * 0.05, duration: 0.4 }}
      className="absolute w-72"
      style={{ 
        top: '50%', 
        left: '50%', 
        zIndex,
        cursor: isRotating ? 'grabbing' : 'grab'
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => { setIsHovering(false); setShowStylePicker(false); }}
    >
      <div className="p-5 rounded-2xl relative backdrop-blur-md bg-white/30 border border-white/40 shadow-[0_8px_32px_0_rgba(31,38,135,0.15)] overflow-hidden">
        <div className="absolute -top-10 -right-10 w-24 h-24 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-gradient-to-tr from-pink-400/20 to-orange-400/20 rounded-full blur-2xl pointer-events-none" />
        <NoteHeader title={DIMENSION_CONFIG[dimension.type].title} color="#1f2937" onRegenerate={onRegenerate} isRegenerating={isRegenerating} isHovering={isHovering} onToggleStyle={() => setShowStylePicker(!showStylePicker)} />
        {renderContent("#374151")}
        {editContent}
        {showStylePicker && renderStylePicker()}
        <RotateHandle onRotate={handleRotateStart} isHovering={isHovering && !showStylePicker} />
      </div>
    </motion.div>
  );
}

// 复古报纸样式
function NewspaperNote({ dimension, onUpdate, onRegenerate, isRegenerating, delay, position, noteRef, onDragEnd, onRotateEnd, onStyleChange, currentStyle, zIndex, onFocus }: NoteProps) {
  const { isHovering, setIsHovering, editContent, renderContent, showStylePicker, setShowStylePicker, renderStylePicker } = useNoteEdit(dimension, onUpdate, onStyleChange, currentStyle);
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentRotate, handleRotateStart, isRotating } = useRotation(position.rotate, onRotateEnd, containerRef);
  
  const setRefs = useCallback((el: HTMLDivElement | null) => {
    noteRef(el);
    (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [noteRef]);
  
  return (
    <motion.div
      ref={setRefs}
      drag={!isRotating}
      dragMomentum={false}
      onDragEnd={(_, info) => onDragEnd(position.x + info.offset.x, position.y + info.offset.y)}
      onMouseDown={onFocus}
      initial={{ opacity: 0, scale: 0.8, x: position.x, y: position.y }}
      animate={{ opacity: 1, scale: 1, x: position.x, y: position.y, rotate: currentRotate }}
      transition={isRotating ? { duration: 0 } : { delay: delay * 0.05, duration: 0.4 }}
      className="absolute w-72"
      style={{ 
        top: '50%', 
        left: '50%', 
        zIndex,
        cursor: isRotating ? 'grabbing' : 'grab'
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => { setIsHovering(false); setShowStylePicker(false); }}
    >
      <div className="p-5 bg-[#f4f1ea] relative border-2 border-[#2c2c2c] shadow-[4px_4px_0px_#2c2c2c]">
        <div className="border-b-2 border-[#2c2c2c] mb-3 pb-1 flex justify-between items-end">
          <span className="text-[10px] font-serif uppercase tracking-widest font-bold">Volume I ... Issue 01</span>
          <span className="text-[10px] font-serif">Jan 30, 2026</span>
        </div>
        <NoteHeader title={DIMENSION_CONFIG[dimension.type].title} color="#1a1a1a" onRegenerate={onRegenerate} isRegenerating={isRegenerating} isHovering={isHovering} onToggleStyle={() => setShowStylePicker(!showStylePicker)} />
        <div className="font-serif text-sm leading-relaxed">
          {renderContent("#262626")}
        </div>
        <div className="mt-4 pt-2 border-t border-gray-400/50 flex justify-center">
          <div className="w-16 h-1 bg-gray-300" />
        </div>
        {editContent}
        {showStylePicker && renderStylePicker()}
        <RotateHandle onRotate={handleRotateStart} isHovering={isHovering && !showStylePicker} />
      </div>
    </motion.div>
  );
}

// 工程蓝图样式
function BlueprintNote({ dimension, onUpdate, onRegenerate, isRegenerating, delay, position, noteRef, onDragEnd, onRotateEnd, onStyleChange, currentStyle, zIndex, onFocus }: NoteProps) {
  const { isHovering, setIsHovering, editContent, renderContent, showStylePicker, setShowStylePicker, renderStylePicker } = useNoteEdit(dimension, onUpdate, onStyleChange, currentStyle);
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentRotate, handleRotateStart, isRotating } = useRotation(position.rotate, onRotateEnd, containerRef);
  
  const setRefs = useCallback((el: HTMLDivElement | null) => {
    noteRef(el);
    (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [noteRef]);
  
  return (
    <motion.div
      ref={setRefs}
      drag={!isRotating}
      dragMomentum={false}
      onDragEnd={(_, info) => onDragEnd(position.x + info.offset.x, position.y + info.offset.y)}
      onMouseDown={onFocus}
      initial={{ opacity: 0, scale: 0.8, x: position.x, y: position.y }}
      animate={{ opacity: 1, scale: 1, x: position.x, y: position.y, rotate: currentRotate }}
      transition={isRotating ? { duration: 0 } : { delay: delay * 0.05, duration: 0.4 }}
      className="absolute w-72"
      style={{ 
        top: '50%', 
        left: '50%', 
        zIndex,
        cursor: isRotating ? 'grabbing' : 'grab'
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => { setIsHovering(false); setShowStylePicker(false); }}
    >
      <div className="p-5 bg-[#004a99] relative border border-[#4d88ff]/30 shadow-xl overflow-hidden">
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
        <NoteHeader title={DIMENSION_CONFIG[dimension.type].title} color="#ffffff" onRegenerate={onRegenerate} isRegenerating={isRegenerating} isHovering={isHovering} onToggleStyle={() => setShowStylePicker(!showStylePicker)} />
        <div className="relative font-mono text-blue-100 uppercase text-xs tracking-tighter">
          {renderContent("#ffffff")}
        </div>
        <div className="mt-4 flex justify-between items-center opacity-40">
          <div className="w-8 h-8 border border-white rounded-full flex items-center justify-center text-[10px] text-white">A1</div>
          <div className="text-[8px] text-white font-mono">SCALE 1:100</div>
        </div>
        {editContent}
        {showStylePicker && renderStylePicker()}
        <RotateHandle onRotate={handleRotateStart} isHovering={isHovering && !showStylePicker} />
      </div>
    </motion.div>
  );
}

// 极简样式
function MinimalNote({ dimension, onUpdate, onRegenerate, isRegenerating, delay, position, noteRef, onDragEnd, onRotateEnd, onStyleChange, currentStyle, zIndex, onFocus }: NoteProps) {
  const { isHovering, setIsHovering, editContent, renderContent, showStylePicker, setShowStylePicker, renderStylePicker } = useNoteEdit(dimension, onUpdate, onStyleChange, currentStyle);
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentRotate, handleRotateStart, isRotating } = useRotation(position.rotate, onRotateEnd, containerRef);
  
  const setRefs = useCallback((el: HTMLDivElement | null) => {
    noteRef(el);
    (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [noteRef]);
  
  return (
    <motion.div
      ref={setRefs}
      drag={!isRotating}
      dragMomentum={false}
      onDragEnd={(_, info) => onDragEnd(position.x + info.offset.x, position.y + info.offset.y)}
      onMouseDown={onFocus}
      initial={{ opacity: 0, scale: 0.8, x: position.x, y: position.y }}
      animate={{ opacity: 1, scale: 1, x: position.x, y: position.y, rotate: currentRotate }}
      transition={isRotating ? { duration: 0 } : { delay: delay * 0.05, duration: 0.4 }}
      className="absolute w-72"
      style={{ 
        top: '50%', 
        left: '50%', 
        zIndex,
        cursor: isRotating ? 'grabbing' : 'grab'
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => { setIsHovering(false); setShowStylePicker(false); }}
    >
      <div className="p-6 bg-white/80 hover:bg-white transition-colors duration-300 relative border-l-2 border-black/10 group">
        <NoteHeader title={DIMENSION_CONFIG[dimension.type].title} color="#000000" onRegenerate={onRegenerate} isRegenerating={isRegenerating} isHovering={isHovering} onToggleStyle={() => setShowStylePicker(!showStylePicker)} />
        <div className="mt-2 group-hover:pl-2 transition-all duration-300 border-l border-transparent group-hover:border-black/5">
          {renderContent("#1a1a1a")}
        </div>
        {editContent}
        {showStylePicker && renderStylePicker()}
        <RotateHandle onRotate={handleRotateStart} isHovering={isHovering && !showStylePicker} />
      </div>
    </motion.div>
  );
}

// 黑板样式
function ChalkNote({ dimension, onUpdate, onRegenerate, isRegenerating, delay, position, noteRef, onDragEnd, onRotateEnd, onStyleChange, currentStyle, zIndex, onFocus }: NoteProps) {
  const { isHovering, setIsHovering, editContent, renderContent, showStylePicker, setShowStylePicker, renderStylePicker } = useNoteEdit(dimension, onUpdate, onStyleChange, currentStyle);
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentRotate, handleRotateStart, isRotating } = useRotation(position.rotate, onRotateEnd, containerRef);
  
  const setRefs = useCallback((el: HTMLDivElement | null) => {
    noteRef(el);
    (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [noteRef]);
  
  return (
    <motion.div
      ref={setRefs}
      drag={!isRotating}
      dragMomentum={false}
      onDragEnd={(_, info) => onDragEnd(position.x + info.offset.x, position.y + info.offset.y)}
      onMouseDown={onFocus}
      initial={{ opacity: 0, scale: 0.8, x: position.x, y: position.y }}
      animate={{ opacity: 1, scale: 1, x: position.x, y: position.y, rotate: currentRotate }}
      transition={isRotating ? { duration: 0 } : { delay: delay * 0.05, duration: 0.4 }}
      className="absolute w-72"
      style={{ 
        top: '50%', 
        left: '50%', 
        zIndex,
        cursor: isRotating ? 'grabbing' : 'grab'
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => { setIsHovering(false); setShowStylePicker(false); }}
    >
      <Pin color="#64748b" />
      <div className="p-4 rounded relative" style={{ background: 'linear-gradient(145deg, #334155 0%, #1e293b 100%)', boxShadow: 'inset 0 1px 6px rgba(0,0,0,0.3), 2px 4px 8px rgba(0,0,0,0.15)', border: '2px solid #475569' }}>
        <NoteHeader title={DIMENSION_CONFIG[dimension.type].title} color="#e2e8f0" onRegenerate={onRegenerate} isRegenerating={isRegenerating} isHovering={isHovering} isChalk onToggleStyle={() => setShowStylePicker(!showStylePicker)} />
        {renderContent('#cbd5e1', true)}
        {editContent}
        {showStylePicker && renderStylePicker()}
        <RotateHandle onRotate={handleRotateStart} isHovering={isHovering && !showStylePicker} />
      </div>
    </motion.div>
  );
}

// ==================== 通用组件 ====================

function NoteHeader({ title, color, onRegenerate, isRegenerating, isHovering, small = false, isChalk = false, onToggleStyle }: { title: string; color: string; onRegenerate: () => void; isRegenerating: boolean; isHovering: boolean; small?: boolean; isChalk?: boolean; onToggleStyle?: () => void }) {
  return (
    <div className="flex justify-between items-center mb-1.5">
      <h3 style={{ color, fontFamily: '"Caveat", cursive', fontSize: small ? '16px' : '20px', fontWeight: 600, textShadow: isChalk ? '0 0 2px rgba(255,255,255,0.2)' : 'none' }}>{title}</h3>
      {isHovering && (
        <div className="flex gap-1">
          <button onClick={onToggleStyle} className="p-0.5 rounded opacity-50 hover:opacity-100" style={{ color }} title="切换样式">
            <Palette size={12} />
          </button>
          <button onClick={onRegenerate} disabled={isRegenerating} className="p-0.5 rounded opacity-50 hover:opacity-100" style={{ color }} title="重新生成">
            <RefreshCw size={12} className={isRegenerating ? 'animate-spin' : ''} />
          </button>
        </div>
      )}
    </div>
  );
}

function useNoteEdit(dimension: Dimension, onUpdate: (items: DimensionItem[]) => void, onStyleChange: (style: NoteStyle) => void, currentStyle: NoteStyle) {
  const [isHovering, setIsHovering] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newValue, setNewValue] = useState('');
  const [showStylePicker, setShowStylePicker] = useState(false);

  const handleSave = () => {
    if (editingId) {
      onUpdate(dimension.items.map(item => item.id === editingId ? { ...item, content: editValue, isEdited: true } : item));
      setEditingId(null);
    }
  };

  const handleAdd = () => {
    if (!newValue.trim()) return;
    onUpdate([...dimension.items, { id: `c-${Date.now()}`, content: newValue.trim(), isAIGenerated: false, isEdited: false }]);
    setNewValue(''); setIsAdding(false);
  };

  const renderContent = (textColor: string, isChalk = false) => (
    <div className="space-y-1.5 max-h-64 overflow-y-auto">
      {dimension.items.map(item => (
        <div key={item.id} className="group relative">
          {editingId === item.id ? (
            <div className="space-y-1">
              <textarea 
                value={editValue} 
                onChange={e => setEditValue(e.target.value)} 
                className="w-full p-2 text-sm border-2 border-stone-300 rounded focus:border-stone-500 outline-none text-stone-800 bg-white/90 shadow-inner" 
                style={{ fontFamily: '"Caveat", cursive', fontSize: '16px' }}
                rows={3} 
                autoFocus 
              />
              <div className="flex justify-end gap-1">
                <button onClick={() => setEditingId(null)} className="p-1 hover:bg-stone-100 rounded text-stone-400 transition-colors"><X size={14}/></button>
                <button onClick={handleSave} className="p-1 hover:bg-stone-100 rounded text-green-600 transition-colors"><Check size={14}/></button>
              </div>
            </div>
          ) : (
            <>
              <p style={{ color: textColor, fontFamily: '"Caveat", cursive', fontSize: '15px', lineHeight: '1.5', textShadow: isChalk ? '0 0 1px rgba(255,255,255,0.15)' : 'none' }}>{item.content}</p>
              {isHovering && (
                <div className="absolute top-0 right-0 flex gap-0.5 opacity-0 group-hover:opacity-100">
                  <button onClick={() => { setEditingId(item.id); setEditValue(item.content); }} className="p-0.5 hover:bg-white/30 rounded"><Edit2 size={10} style={{ color: textColor }}/></button>
                  <button onClick={() => onUpdate(dimension.items.filter(i => i.id !== item.id))} className="p-0.5 hover:bg-white/30 rounded"><X size={10} className="text-red-500"/></button>
                </div>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );

  const editContent = isHovering && !editingId && !showStylePicker && (
    isAdding ? (
      <div className="mt-1 space-y-1">
        <textarea 
          value={newValue} 
          onChange={e => setNewValue(e.target.value)} 
          placeholder="添加新内容..." 
          className="w-full p-2 text-sm border-2 border-stone-200 rounded focus:border-stone-400 outline-none text-stone-800 bg-white/70 shadow-inner" 
          style={{ fontFamily: '"Caveat", cursive', fontSize: '15px' }}
          rows={2} 
          autoFocus 
        />
        <div className="flex justify-end gap-1">
          <button onClick={() => { setIsAdding(false); setNewValue(''); }} className="p-1 hover:bg-stone-100 rounded text-stone-400"><X size={12}/></button>
          <button onClick={handleAdd} className="p-1 hover:bg-stone-100 rounded text-green-600"><Check size={12}/></button>
        </div>
      </div>
    ) : (
      <button onClick={() => setIsAdding(true)} className="mt-1 w-full py-0.5 text-xs text-gray-400 hover:text-gray-600 flex items-center justify-center gap-0.5 border border-dashed border-gray-300 rounded bg-white/20">
        <Plus size={8}/> 添加
      </button>
    )
  );

  const renderStylePicker = () => (
    <div className="mt-2 p-2 bg-white/95 rounded-lg shadow-lg border border-gray-200">
      <div className="text-xs text-gray-500 mb-1.5">选择样式</div>
      <div className="grid grid-cols-4 gap-1">
        {ALL_STYLES.map(style => (
          <button
            key={style}
            onClick={() => { onStyleChange(style); setShowStylePicker(false); }}
            className={`px-2 py-1 text-xs rounded transition-all ${currentStyle === style ? 'bg-amber-500 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
          >
            {STYLE_NAMES[style]}
          </button>
        ))}
      </div>
    </div>
  );

  return { isHovering, setIsHovering, editContent, renderContent, showStylePicker, setShowStylePicker, renderStylePicker };
}

function DimensionNote({ dimension, noteRef, currentStyle, ...props }: NoteProps) {
  const C: Record<NoteStyle, React.ComponentType<NoteProps>> = { 
    sticky: StickyNote, 
    photo: PhotoNote, 
    card: CardNote, 
    memo: MemoNote, 
    torn: TornNote, 
    clip: ClipNote, 
    tape: TapeNote, 
    chalk: ChalkNote,
    glass: GlassNote,
    newspaper: NewspaperNote,
    blueprint: BlueprintNote,
    minimal: MinimalNote
  };
  const Comp = C[currentStyle];
  return Comp ? <Comp dimension={dimension} noteRef={noteRef} currentStyle={currentStyle} {...props} /> : null;
}

// ==================== 主组件 ====================

// 从Panel加载卡片布局或使用默认值
function initCardStates(savedLayouts?: Record<DimensionType, CardLayout>): Record<DimensionType, CardState> {
  const initial: Record<string, CardState> = {};
  (Object.keys(defaultPositions) as DimensionType[]).forEach((type, index) => {
    const saved = savedLayouts?.[type];
    initial[type] = {
      x: saved?.x ?? defaultPositions[type].x,
      y: saved?.y ?? defaultPositions[type].y,
      rotate: saved?.rotate ?? parseFloat(defaultPositions[type].rotate),
      style: saved?.style ?? defaultPositions[type].style,
      zIndex: 15 + index,
    };
  });
  return initial as Record<DimensionType, CardState>;
}

export default function Panel() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getPanelById, updatePanel, setCurrentPanel, addPanel } = useStore();
  const [panel, setPanel] = useState<PanelType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [regeneratingType, setRegeneratingType] = useState<DimensionType | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const centerRef = useRef<HTMLDivElement>(null);
  const noteRefs = useRef<Map<DimensionType, HTMLDivElement | null>>(new Map());
  
  // 卡片状态管理（位置、样式、层级）
  const [cardStates, setCardStates] = useState<Record<DimensionType, CardState>>(() => initCardStates());
  const isInitialLoadRef = useRef(true); // 标记是否是初始加载
  const panelRef = useRef<PanelType | null>(null); // 用于自动保存
  
  const [maxZIndex, setMaxZIndex] = useState(23);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      
      // 重置初始加载标志（重要：切换不同 panel 时需要重置）
      isInitialLoadRef.current = true;
      
      let loadedPanel: PanelType | null = null;
      let isFromLocal = false;
      
      const local = getPanelById(id);
      if (local) { 
        loadedPanel = local;
        isFromLocal = true;
        console.log('从本地存储加载Panel:', local.id, '布局数据:', local.cardLayouts);
      } else {
        try { 
          loadedPanel = await panelAPI.getById(id);
          console.log('从服务器加载Panel:', loadedPanel.id, '布局数据:', loadedPanel.cardLayouts);
          // 如果从服务器加载，添加到本地存储
          if (loadedPanel) {
            addPanel(loadedPanel);
          }
        } catch { 
          navigate('/'); 
          return;
        }
      }
      
      if (loadedPanel) {
        setPanel(loadedPanel);
        setCurrentPanel(loadedPanel);
        panelRef.current = loadedPanel; // 更新 ref
        // 加载保存的卡片布局
        const newCardStates = initCardStates(loadedPanel.cardLayouts);
        console.log('初始化卡片状态:', newCardStates);
        setCardStates(newCardStates);
        
        // 如果是从本地加载的，同步到后端
        if (isFromLocal) {
          console.log('同步本地Panel到后端...');
          saveToBackend(loadedPanel).catch(err => {
            console.warn('同步到后端失败，仅使用本地数据:', err);
          });
        }
        
        // 延迟标记初始加载完成，避免立即触发自动保存
        setTimeout(() => {
          isInitialLoadRef.current = false;
        }, 100);
      }
      setIsLoading(false);
    };
    load();
  }, [id, getPanelById, setCurrentPanel, navigate, addPanel]);

  // 同步 panel 到 ref
  useEffect(() => {
    panelRef.current = panel;
  }, [panel]);

  const handleUpdate = async (type: DimensionType, items: DimensionItem[]) => {
    if (!panel || !id) return;
    const updatedPanel = { ...panel, dimensions: panel.dimensions.map(d => d.type === type ? { ...d, items } : d) };
    setPanel(updatedPanel);
    
    // 保存到后端和本地存储
    try {
      await panelAPI.update(id, updatedPanel);
      updatePanel(id, updatedPanel);
      panelRef.current = updatedPanel; // 更新 ref
      console.log('维度内容更新已保存');
    } catch (error) {
      console.error('保存维度更新失败:', error);
      // 即使后端保存失败，也更新本地存储
      updatePanel(id, updatedPanel);
      panelRef.current = updatedPanel;
    }
  };

  const handleRegenerate = async (type: DimensionType) => {
    if (!panel || !id) return;
    setRegeneratingType(type);
    try { 
      const u = await panelAPI.regenerateDimension(id, type);
      // 确保保留当前的布局信息和卡片布局
      const currentCardLayouts: Record<DimensionType, CardLayout> = {} as Record<DimensionType, CardLayout>;
      (Object.keys(cardStates) as DimensionType[]).forEach(type => {
        currentCardLayouts[type] = {
          x: cardStates[type].x,
          y: cardStates[type].y,
          style: cardStates[type].style,
        };
      });
      
      const panelWithLayout = { ...u, cardLayouts: currentCardLayouts };
      setPanel(panelWithLayout);
      updatePanel(id, panelWithLayout);
      panelRef.current = panelWithLayout; // 更新 ref
      console.log('重新生成维度成功，保留布局:', panelWithLayout.cardLayouts);
    } catch (error: any) {
      console.error('重新生成维度失败:', error);
      if (error?.response?.status === 404) {
        alert('后端Panel不存在，请先保存当前Panel');
      } else {
        alert('重新生成失败，请稍后重试');
      }
    } finally { 
      setRegeneratingType(null); 
    }
  };

  // 安全保存到后端（如果不存在则创建）
  const saveToBackend = async (panelData: PanelType) => {
    try {
      // 先尝试更新
      await panelAPI.update(panelData.id, panelData);
      console.log('后端保存成功');
      return true;
    } catch (error: any) {
      if (error?.response?.status === 404) {
        console.log('后端Panel不存在，尝试创建...');
        // 如果不存在，使用后端的创建接口重新创建
        // 但由于创建接口会生成新ID，我们需要使用存储接口
        // 暂时只保存到本地
        console.log('后端不存在该Panel，仅保存到本地存储');
        return false;
      }
      throw error;
    }
  };

  const handleSave = async () => {
    if (!panel || !id) return;
    setIsSaving(true);
    
    // 构建卡片布局数据
    const cardLayouts: Record<DimensionType, CardLayout> = {} as Record<DimensionType, CardLayout>;
    (Object.keys(cardStates) as DimensionType[]).forEach(type => {
      cardLayouts[type] = {
        x: cardStates[type].x,
        y: cardStates[type].y,
        rotate: cardStates[type].rotate,
        style: cardStates[type].style,
      };
    });
    
    // 包含卡片布局的面板数据
    const panelWithLayout = { ...panel, cardLayouts };
    console.log('保存Panel布局:', id, cardLayouts);
    
    try { 
      await saveToBackend(panelWithLayout);
      updatePanel(id, panelWithLayout);
      setPanel(panelWithLayout);
      panelRef.current = panelWithLayout;
      console.log('保存成功');
    } catch (error) {
      console.error('保存失败:', error);
      // 即使后端失败，也保存到本地
      updatePanel(id, panelWithLayout);
      setPanel(panelWithLayout);
      panelRef.current = panelWithLayout;
    }
    finally { setIsSaving(false); }
  };

  // 自动保存定时器
  const autoSaveTimerRef = useRef<number | null>(null);

  // 拖拽结束回调
  const handleDragEnd = useCallback((type: DimensionType, x: number, y: number) => {
    setCardStates(prev => ({
      ...prev,
      [type]: { ...prev[type], x, y }
    }));
  }, []);

  // 样式切换回调
  const handleStyleChange = useCallback((type: DimensionType, style: NoteStyle) => {
    setCardStates(prev => ({
      ...prev,
      [type]: { ...prev[type], style }
    }));
  }, []);

  // 旋转结束回调
  const handleRotateEnd = useCallback((type: DimensionType, rotate: number) => {
    setCardStates(prev => ({
      ...prev,
      [type]: { ...prev[type], rotate }
    }));
  }, []);

  // 监听卡片状态变化，自动保存
  useEffect(() => {
    // 跳过初始加载
    if (isInitialLoadRef.current || !panelRef.current || !id) return;
    
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    
    autoSaveTimerRef.current = window.setTimeout(async () => {
      if (!panelRef.current) return;
      
      const cardLayouts: Record<DimensionType, CardLayout> = {} as Record<DimensionType, CardLayout>;
      (Object.keys(cardStates) as DimensionType[]).forEach(type => {
        cardLayouts[type] = {
          x: cardStates[type].x,
          y: cardStates[type].y,
          rotate: cardStates[type].rotate,
          style: cardStates[type].style,
        };
      });
      
      const panelWithLayout = { ...panelRef.current, cardLayouts };
      console.log('自动保存布局:', cardLayouts);
      
      try {
        await saveToBackend(panelWithLayout);
        updatePanel(id, panelWithLayout);
        console.log('自动保存成功');
      } catch (error) {
        console.error('自动保存失败:', error);
        // 即使后端失败，也保存到本地
        updatePanel(id, panelWithLayout);
      }
    }, 1000);

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [cardStates, id, updatePanel]);

  // 点击聚焦（提升层级）
  const handleFocus = useCallback((type: DimensionType) => {
    setMaxZIndex(prev => prev + 1);
    setCardStates(prev => ({
      ...prev,
      [type]: { ...prev[type], zIndex: maxZIndex + 1 }
    }));
  }, [maxZIndex]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center" style={{ background: '#fef9ef' }}><Loading text="加载中..." /></div>;
  if (!panel) return <div className="min-h-screen flex items-center justify-center" style={{ background: '#fef9ef' }}><Button onClick={() => navigate('/')}>返回首页</Button></div>;

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(145deg, #fffdf0 0%, #fef9e7 50%, #fef3c7 100%)' }}>
      {/* 纹理 */}
      <div className="fixed inset-0 pointer-events-none opacity-30" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }} />
      
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/40 backdrop-blur-sm border-b border-amber-200/50">
        <div className="max-w-7xl mx-auto px-3 py-2 flex justify-between items-center">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')} icon={<ArrowLeft size={16} />}>返回</Button>
          <h1 className="text-amber-900" style={{ fontFamily: '"Caveat", cursive', fontSize: '22px', fontWeight: 700 }}>{panel.userInput.nickname || '我'}的人生画布</h1>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleSave} loading={isSaving} icon={<Save size={14} />}>保存</Button>
          </div>
        </div>
      </header>

      <div className="relative min-h-screen">
        {/* 红线 */}
        <RedThreads centerRef={centerRef} noteRefs={noteRefs} cardStates={cardStates} />

        {/* 主内容 */}
        <main className="pt-12 pb-20 min-h-screen flex items-center justify-center">
        {/* 中心人物卡片 */}
        <motion.div
          ref={centerRef}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: 'spring' }}
          className="relative"
          style={{ zIndex: 20 }}
        >
          {/* 主图钉 */}
          <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full shadow-lg" style={{ background: 'radial-gradient(circle at 30% 30%, #dc2626 0%, #991b1b 100%)', boxShadow: '1px 2px 4px rgba(0,0,0,0.4)', zIndex: 30 }} />
          
          <div className="bg-white p-6 shadow-xl" style={{ boxShadow: '0 6px 24px rgba(0,0,0,0.15)', minWidth: '280px', maxWidth: '320px', transform: 'rotate(-0.5deg)' }}>
            <div className="absolute inset-1.5 border border-gray-200 pointer-events-none" />
            <div className="flex flex-col items-center relative">
              <motion.div whileHover={{ scale: 1.03 }} className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-4xl font-bold shadow-lg border-3 border-white" style={{ fontFamily: '"Caveat", cursive' }}>
                {panel.userInput.nickname?.[0] || '?'}
              </motion.div>
              <h2 className="mt-2 text-gray-800" style={{ fontFamily: '"Caveat", cursive', fontSize: '30px', fontWeight: 700 }}>{panel.userInput.nickname || '神秘人物'}</h2>
              <div className="mt-1.5 flex flex-wrap justify-center gap-1.5">
                {panel.userInput.age && <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs">{panel.userInput.age}岁</span>}
                {panel.userInput.mbti && <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs">{panel.userInput.mbti}</span>}
                {panel.userInput.occupation && <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs">{panel.userInput.occupation}</span>}
                {panel.userInput.city && <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs">{panel.userInput.city}</span>}
                {panel.userInput.hometown && <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs">{panel.userInput.hometown}</span>}
                {panel.userInput.zodiac && <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full text-xs">{panel.userInput.zodiac}</span>}
              </div>
              {panel.userInput.hobbies && panel.userInput.hobbies.length > 0 && (
                <div className="mt-1.5 flex flex-wrap justify-center gap-1">
                  {panel.userInput.hobbies.slice(0, 3).map(h => <span key={h} className="text-xs text-gray-500" style={{ fontFamily: '"Caveat", cursive' }}>#{h}</span>)}
                </div>
              )}
              {panel.userInput.selfDescription && (
                <p className="mt-2 text-xs text-gray-500 text-center max-w-[200px] italic" style={{ fontFamily: '"Caveat", cursive', fontSize: '13px' }}>
                  "{panel.userInput.selfDescription.slice(0, 50)}{panel.userInput.selfDescription.length > 50 ? '...' : ''}"
                </p>
              )}
            </div>
          </div>
        </motion.div>

        {/* 维度便签 */}
        {panel.dimensions.map((dim, i) => {
          const state = cardStates[dim.type];
          return (
            <DimensionNote
              key={dim.type}
              dimension={dim}
              currentStyle={state.style}
              position={{ x: state.x, y: state.y, rotate: state.rotate }}
              colors={dimensionColors[dim.type]}
              onUpdate={items => handleUpdate(dim.type, items)}
              onRegenerate={() => handleRegenerate(dim.type)}
              isRegenerating={regeneratingType === dim.type}
              delay={i}
              noteRef={el => noteRefs.current.set(dim.type, el)}
              onDragEnd={(x, y) => handleDragEnd(dim.type, x, y)}
              onRotateEnd={(rotate) => handleRotateEnd(dim.type, rotate)}
              onStyleChange={(style) => handleStyleChange(dim.type, style)}
              zIndex={state.zIndex}
              onFocus={() => handleFocus(dim.type)}
            />
          );
        })}
      </main>
    </div>

    {/* 底部操作栏 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-t border-stone-200 py-2.5" style={{ zIndex: 40 }}>
        <div className="flex justify-center gap-3">
          <Tooltip content="探索人生的另一种可能性，看看做出不同选择的平行世界的你是怎样的">
            <Button variant="outline" onClick={() => navigate(`/whatif/${id}`)} icon={<GitBranch size={16} />} className="border-stone-300 text-stone-600 hover:bg-stone-50">What If</Button>
          </Tooltip>
          <Tooltip content="输入你的愿望或目标，开启一段达成梦想的未来旅程">
            <Button onClick={() => navigate(`/wish/${id}`)} icon={<Target size={16} />} className="bg-stone-800 hover:bg-stone-900 text-white">我想要</Button>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
