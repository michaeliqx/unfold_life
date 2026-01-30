import axios from 'axios';
import type { Panel, Story, UserInput, DimensionType } from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 60000, // AI生成可能需要较长时间
  headers: {
    'Content-Type': 'application/json',
  },
});

// 面板相关API
export const panelAPI = {
  // 创建面板（AI拆解）
  create: async (userInput: UserInput): Promise<Panel> => {
    const response = await api.post('/panels', { userInput });
    return response.data;
  },

  // 获取面板详情
  getById: async (id: string): Promise<Panel> => {
    const response = await api.get(`/panels/${id}`);
    return response.data;
  },

  // 更新面板
  update: async (id: string, panel: Partial<Panel>): Promise<Panel> => {
    const response = await api.put(`/panels/${id}`, panel);
    return response.data;
  },

  // 删除面板
  delete: async (id: string): Promise<void> => {
    await api.delete(`/panels/${id}`);
  },

  // 获取面板列表
  getAll: async (): Promise<Panel[]> => {
    const response = await api.get('/panels');
    return response.data;
  },

  // 重新生成某个维度
  regenerateDimension: async (
    id: string,
    dimensionType: DimensionType
  ): Promise<Panel> => {
    const response = await api.post(
      `/panels/${id}/regenerate/${dimensionType}`
    );
    return response.data;
  },
};

// 故事相关API
export const storyAPI = {
  // 生成What If故事
  createWhatIf: async (
    panelId: string,
    original: Panel,
    modified: Partial<UserInput>,
    modifiedText?: string
  ): Promise<Story> => {
    const response = await api.post('/stories/whatif', {
      panelId,
      original,
      modified,
      modifiedText,
    });
    return response.data;
  },

  // 生成我想要故事
  createWish: async (panelId: string, panel: Panel, wishText: string): Promise<Story> => {
    const response = await api.post('/stories/wish', {
      panelId,
      panel,
      wishText,
    });
    return response.data;
  },

  // 获取故事详情
  getById: async (id: string): Promise<Story> => {
    const response = await api.get(`/stories/${id}`);
    return response.data;
  },

  // 获取故事列表
  getAll: async (): Promise<Story[]> => {
    const response = await api.get('/stories');
    return response.data;
  },

  // 删除故事
  delete: async (id: string): Promise<void> => {
    await api.delete(`/stories/${id}`);
  },
};

export default api;
