import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { aiService } from '../services/ai.js';
import { storage } from '../services/storage.js';
import type { UserInput, Panel, DimensionType } from '../types/index.js';

const router = Router();

// 创建面板
router.post('/', async (req: Request, res: Response) => {
  try {
    const { userInput } = req.body as { userInput: UserInput };

    // 调用 AI 分析
    const dimensions = await aiService.analyzePanelContent(userInput);

    const panel: Panel = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      userInput,
      dimensions,
    };

    storage.savePanel(panel);

    res.json(panel);
  } catch (error) {
    console.error('创建面板失败:', error);
    res.status(500).json({ error: '创建面板失败' });
  }
});

// 获取面板详情
router.get('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const panel = storage.getPanel(id);

  if (!panel) {
    return res.status(404).json({ error: '面板不存在' });
  }

  res.json(panel);
});

// 获取所有面板
router.get('/', (_req: Request, res: Response) => {
  const panels = storage.getAllPanels();
  res.json(panels);
});

// 更新面板
router.put('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body as Partial<Panel>;

  let panel = storage.updatePanel(id, updates);

  // 如果面板不存在，尝试创建（用于前端本地存储的数据同步）
  if (!panel && updates.userInput && updates.dimensions) {
    console.log(`面板 ${id} 不存在，使用前端数据创建`);
    const newPanel: Panel = {
      id,
      createdAt: updates.createdAt || new Date().toISOString(),
      userInput: updates.userInput,
      dimensions: updates.dimensions,
      avatar: updates.avatar,
      cardLayouts: updates.cardLayouts,
    };
    storage.savePanel(newPanel);
    panel = newPanel;
  }

  if (!panel) {
    return res.status(404).json({ error: '面板不存在且无法创建' });
  }

  res.json(panel);
});

// 删除面板
router.delete('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const deleted = storage.deletePanel(id);

  if (!deleted) {
    return res.status(404).json({ error: '面板不存在' });
  }

  res.json({ success: true });
});

// 重新生成某个维度
router.post('/:id/regenerate/:dimensionType', async (req: Request, res: Response) => {
  try {
    const { id, dimensionType } = req.params;
    let panel = storage.getPanel(id);

    if (!panel) {
      console.log(`重新生成: 面板 ${id} 不存在于后端`);
      return res.status(404).json({ error: '面板不存在，请先保存面板' });
    }

    // 调用 AI 重新生成
    const newItems = await aiService.regenerateDimension(
      panel.userInput,
      dimensionType as DimensionType
    );

    // 更新面板
    const updatedDimensions = panel.dimensions.map((dim) =>
      dim.type === dimensionType ? { ...dim, items: newItems } : dim
    );

    const updatedPanel = storage.updatePanel(id, { dimensions: updatedDimensions });

    res.json(updatedPanel);
  } catch (error) {
    console.error('重新生成维度失败:', error);
    res.status(500).json({ error: '重新生成失败' });
  }
});

export default router;
