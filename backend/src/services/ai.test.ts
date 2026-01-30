import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AIService } from './ai.js';
import { mockAiService } from './mockAi.js';

// 模拟环境变量
vi.mock('dotenv', () => ({
  default: {
    config: vi.fn()
  }
}));

describe('AIService (Mock Mode)', () => {
  let aiService: AIService;

  beforeEach(() => {
    // 确保每次测试前清除环境变量的影响
    process.env.USE_MOCK_DATA = 'true';
    aiService = new AIService();
  });

  it('应该在启用 USE_MOCK_DATA 时返回 Mock 数据', async () => {
    const userInput = {
      nickname: '测试用户',
      occupation: '工程师',
      city: '北京',
      hobbies: ['编程'],
      maritalStatus: '未婚'
    };

    const result = await aiService.analyzePanelContent(userInput as any);
    
    expect(result).toBeDefined();
    expect(result.length).toBeGreaterThan(0);
    expect(result[0].items.length).toBeGreaterThan(0);
    expect(result[0].items[0].isAIGenerated).toBe(true);
  });

  it('应该能正确生成 What If 故事 (Mock)', async () => {
    const originalPanel = {
      userInput: { nickname: '小王' }
    };
    const modifiedInput = { occupation: '画家' };

    const story = await aiService.generateWhatIfStory(originalPanel as any, modifiedInput);
    
    expect(story).toContain('平行时空');
    expect(story).toContain('画家');
  });

  it('应该能正确生成 Wish 故事 (Mock)', async () => {
    const panel = {
      userInput: { nickname: '小张' }
    };
    const wishText = '环游世界';

    const story = await aiService.generateWishStory(panel as any, wishText);
    
    expect(story).toContain('环游世界');
    expect(story).toContain('小张');
  });
});
