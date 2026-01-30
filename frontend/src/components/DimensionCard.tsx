import { useState } from 'react';
import { motion } from 'framer-motion';
import { Edit2, Trash2, Plus, RefreshCw, Check, X } from 'lucide-react';
import type { Dimension, DimensionItem, DimensionType } from '../types';
import { DIMENSION_CONFIG } from '../types';

interface DimensionCardProps {
  dimension: Dimension;
  onUpdate: (items: DimensionItem[]) => void;
  onRegenerate: (type: DimensionType) => void;
  isRegenerating?: boolean;
  className?: string;
}

export default function DimensionCard({
  dimension,
  onUpdate,
  onRegenerate,
  isRegenerating = false,
  className = '',
}: DimensionCardProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newItemValue, setNewItemValue] = useState('');

  const config = DIMENSION_CONFIG[dimension.type];

  const handleEdit = (item: DimensionItem) => {
    setEditingId(item.id);
    setEditValue(item.content);
  };

  const handleSaveEdit = (itemId: string) => {
    const updatedItems = dimension.items.map((item) =>
      item.id === itemId
        ? { ...item, content: editValue, isEdited: true }
        : item
    );
    onUpdate(updatedItems);
    setEditingId(null);
    setEditValue('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const handleDelete = (itemId: string) => {
    const updatedItems = dimension.items.filter((item) => item.id !== itemId);
    onUpdate(updatedItems);
  };

  const handleAddItem = () => {
    if (!newItemValue.trim()) return;
    const newItem: DimensionItem = {
      id: `custom-${Date.now()}`,
      content: newItemValue.trim(),
      isAIGenerated: false,
      isEdited: false,
    };
    onUpdate([...dimension.items, newItem]);
    setNewItemValue('');
    setIsAdding(false);
  };

  // 根据维度类型设置不同的颜色
  const colorMap: Record<DimensionType, string> = {
    career: 'from-blue-500 to-blue-600',
    relationship: 'from-pink-500 to-pink-600',
    finance: 'from-green-500 to-green-600',
    health: 'from-emerald-500 to-emerald-600',
    hobby: 'from-purple-500 to-purple-600',
    growth: 'from-amber-500 to-amber-600',
    social: 'from-cyan-500 to-cyan-600',
    lifestyle: 'from-orange-500 to-orange-600',
  };

  const bgColorMap: Record<DimensionType, string> = {
    career: 'bg-blue-50 hover:bg-blue-100',
    relationship: 'bg-pink-50 hover:bg-pink-100',
    finance: 'bg-green-50 hover:bg-green-100',
    health: 'bg-emerald-50 hover:bg-emerald-100',
    hobby: 'bg-purple-50 hover:bg-purple-100',
    growth: 'bg-amber-50 hover:bg-amber-100',
    social: 'bg-cyan-50 hover:bg-cyan-100',
    lifestyle: 'bg-orange-50 hover:bg-orange-100',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ${className}`}
    >
      {/* 标题栏 */}
      <div className={`bg-gradient-to-r ${colorMap[dimension.type]} px-4 py-3 flex justify-between items-center`}>
        <h3 className="text-white font-medium">{config.title}</h3>
        <button
          onClick={() => onRegenerate(dimension.type)}
          disabled={isRegenerating}
          className="text-white/80 hover:text-white transition-colors disabled:opacity-50"
          title="重新生成"
        >
          <RefreshCw size={16} className={isRegenerating ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* 内容区域 */}
      <div className="p-4 space-y-3">
        {dimension.items.map((item) => (
          <div
            key={item.id}
            className={`group relative p-3 rounded-lg ${bgColorMap[dimension.type]} transition-colors`}
          >
            {editingId === item.id ? (
              <div className="flex flex-col gap-2">
                <textarea
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-full p-2 border rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
                  rows={2}
                  autoFocus
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={handleCancelEdit}
                    className="p-1.5 text-gray-500 hover:bg-gray-200 rounded"
                  >
                    <X size={16} />
                  </button>
                  <button
                    onClick={() => handleSaveEdit(item.id)}
                    className="p-1.5 text-primary-600 hover:bg-primary-100 rounded"
                  >
                    <Check size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-700 pr-16">{item.content}</p>
                {item.isEdited && (
                  <span className="absolute top-1 right-1 text-xs text-gray-400">
                    已编辑
                  </span>
                )}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                  <button
                    onClick={() => handleEdit(item)}
                    className="p-1.5 text-gray-500 hover:bg-white rounded"
                    title="编辑"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 text-red-500 hover:bg-white rounded"
                    title="删除"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </>
            )}
          </div>
        ))}

        {/* 新增输入 */}
        {isAdding ? (
          <div className="flex flex-col gap-2 p-3 border-2 border-dashed border-gray-200 rounded-lg">
            <textarea
              value={newItemValue}
              onChange={(e) => setNewItemValue(e.target.value)}
              placeholder="输入新的描述..."
              className="w-full p-2 border rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={2}
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setIsAdding(false);
                  setNewItemValue('');
                }}
                className="p-1.5 text-gray-500 hover:bg-gray-200 rounded"
              >
                <X size={16} />
              </button>
              <button
                onClick={handleAddItem}
                className="p-1.5 text-primary-600 hover:bg-primary-100 rounded"
                disabled={!newItemValue.trim()}
              >
                <Check size={16} />
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full p-3 border-2 border-dashed border-gray-200 rounded-lg text-gray-400 hover:text-gray-600 hover:border-gray-300 transition-colors flex items-center justify-center gap-2"
          >
            <Plus size={16} />
            <span className="text-sm">添加描述</span>
          </button>
        )}
      </div>
    </motion.div>
  );
}
