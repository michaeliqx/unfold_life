import OpenAI from 'openai';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
import type { UserInput, Panel, Dimension, DimensionItem, DimensionType } from '../types/index.js';

// 确保在初始化之前加载环境变量
dotenv.config();

import { DIMENSION_CONFIG, DIMENSION_TYPES } from '../types/index.js';
import {
  getPanelAnalysisPrompt,
  getRegenerateDimensionPrompt,
  getWhatIfStoryPrompt,
  getWishStoryPrompt,
} from '../prompts/index.js';
import { mockAiService } from './mockAi.js';

// 检查是否有有效的 API Key
const dashscopeApiKey = process.env.DASHSCOPE_API_KEY;
const hasValidApiKey = !!dashscopeApiKey && dashscopeApiKey !== 'your_dashscope_api_key_here';

// 是否强制使用 Mock
const forceMock = process.env.USE_MOCK_DATA === 'true';

// 创建 OpenAI 客户端 (百炼兼容模式)
const openai = (hasValidApiKey && !forceMock)
  ? new OpenAI({
      apiKey: dashscopeApiKey || '',
      baseURL: process.env.OPENAI_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    })
  : null;

// AI 服务类
export class AIService {
  private model = process.env.AI_MODEL || 'qwen-plus';
  private useMock = forceMock || !hasValidApiKey;

  constructor() {
    if (this.useMock) {
      console.log(`注意: ${forceMock ? '已开启 USE_MOCK_DATA' : '未配置有效的 DASHSCOPE_API_KEY'}，使用 Mock 模式`);
    } else {
      console.log(`AI 服务初始化成功，使用模型: ${this.model}`);
    }
  }

  // 调用 AI 生成
  private async chat(prompt: string): Promise<string> {
    if (!openai) {
      throw new Error('AI 客户端未初始化，请检查 API 配置');
    }
    
    try {
      const response = await openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: '你是一个富有洞察力和创造力的AI助手，擅长分析人生和讲述故事。请用中文回复。请注意，直接给出你的分析和故事，不要包含思考过程。',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.8,
        max_tokens: 2000,
        // 确保不启用某些模型可能存在的搜索或推理模式
        extra_body: {
          enable_search: false
        }
      } as any);

      return response.choices[0]?.message?.content || '';
    } catch (error: any) {
      console.error('AI API 调用失败:', error.message || error);
      throw new Error(`AI 服务暂时不可用: ${error.message || '未知错误'}`);
    }
  }

  // 解析 JSON 响应
  private parseJSON<T>(text: string): T {
    // 尝试提取 JSON 部分
    const jsonMatch = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch {
        throw new Error('无法解析 AI 返回的内容');
      }
    }
    throw new Error('AI 返回内容格式不正确');
  }

  // 生成面板分析
  async analyzePanelContent(userInput: UserInput): Promise<Dimension[]> {
    if (this.useMock) {
      return mockAiService.analyzePanelContent(userInput);
    }

    const prompt = getPanelAnalysisPrompt(userInput);
    const response = await this.chat(prompt);

    const parsed = this.parseJSON<Record<DimensionType, string[]>>(response);

    const dimensions: Dimension[] = DIMENSION_TYPES.map((type) => ({
      type,
      title: DIMENSION_CONFIG[type].title,
      items: (parsed[type] || ['暂无分析']).map(
        (content): DimensionItem => ({
          id: uuidv4(),
          content,
          isAIGenerated: true,
          isEdited: false,
        })
      ),
    }));

    return dimensions;
  }

  // 重新生成单个维度
  async regenerateDimension(
    userInput: UserInput,
    dimensionType: DimensionType
  ): Promise<DimensionItem[]> {
    if (this.useMock) {
      return mockAiService.regenerateDimension(userInput, dimensionType);
    }

    const prompt = getRegenerateDimensionPrompt(userInput, dimensionType);
    const response = await this.chat(prompt);

    const parsed = this.parseJSON<string[]>(response);

    return parsed.map(
      (content): DimensionItem => ({
        id: uuidv4(),
        content,
        isAIGenerated: true,
        isEdited: false,
      })
    );
  }

  // 生成 What If 故事
  async generateWhatIfStory(
    original: Panel,
    modified: Partial<UserInput>,
    modifiedText?: string
  ): Promise<string> {
    if (this.useMock) {
      return mockAiService.generateWhatIfStory(original, modified, modifiedText);
    }

    const prompt = getWhatIfStoryPrompt(original, modified, modifiedText);
    const response = await this.chat(prompt);
    return response.trim();
  }

  // 生成 我想要 故事
  async generateWishStory(panel: Panel, wishText: string): Promise<string> {
    if (this.useMock) {
      return mockAiService.generateWishStory(panel, wishText);
    }

    const prompt = getWishStoryPrompt(panel, wishText);
    const response = await this.chat(prompt);
    return response.trim();
  }
}

// 导出单例
export const aiService = new AIService();
