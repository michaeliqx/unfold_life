import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { aiService } from '../services/ai.js';
import { storage } from '../services/storage.js';
import type { Story, Panel, UserInput } from '../types/index.js';

const router = Router();

// 生成 What If 故事
router.post('/whatif', async (req: Request, res: Response) => {
  try {
    const { panelId, original, modified, modifiedText } = req.body as {
      panelId: string;
      original: Panel;
      modified: Partial<UserInput>;
      modifiedText?: string;
    };

    // 调用 AI 生成故事
    const storyContent = await aiService.generateWhatIfStory(
      original,
      modified,
      modifiedText
    );

    const story: Story = {
      id: uuidv4(),
      panelId,
      type: 'whatif',
      input: {
        original,
        modified,
        modifiedText,
      },
      story: storyContent,
      createdAt: new Date().toISOString(),
    };

    storage.saveStory(story);

    res.json(story);
  } catch (error) {
    console.error('生成 What If 故事失败:', error);
    res.status(500).json({ error: '生成故事失败' });
  }
});

// 生成 我想要 故事
router.post('/wish', async (req: Request, res: Response) => {
  try {
    const { panelId, panel, wishText } = req.body as {
      panelId: string;
      panel: Panel;
      wishText: string;
    };

    // 调用 AI 生成故事
    const storyContent = await aiService.generateWishStory(panel, wishText);

    const story: Story = {
      id: uuidv4(),
      panelId,
      type: 'wish',
      input: {
        wishText,
      },
      story: storyContent,
      createdAt: new Date().toISOString(),
    };

    storage.saveStory(story);

    res.json(story);
  } catch (error) {
    console.error('生成我想要故事失败:', error);
    res.status(500).json({ error: '生成故事失败' });
  }
});

// 获取故事详情
router.get('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const story = storage.getStory(id);

  if (!story) {
    return res.status(404).json({ error: '故事不存在' });
  }

  res.json(story);
});

// 获取所有故事
router.get('/', (_req: Request, res: Response) => {
  const stories = storage.getAllStories();
  res.json(stories);
});

// 删除故事
router.delete('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const deleted = storage.deleteStory(id);

  if (!deleted) {
    return res.status(404).json({ error: '故事不存在' });
  }

  res.json({ success: true });
});

export default router;
