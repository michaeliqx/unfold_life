import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Panel, Story, UserInput } from '../types';

interface AppState {
  // 当前面板
  currentPanel: Panel | null;
  
  // 面板列表
  panels: Panel[];
  
  // 故事列表
  stories: Story[];
  
  // 用户输入（创建过程中）
  draftInput: UserInput;
  
  // 加载状态
  isLoading: boolean;
  
  // Actions
  setCurrentPanel: (panel: Panel | null) => void;
  addPanel: (panel: Panel) => void;
  updatePanel: (id: string, updates: Partial<Panel>) => void;
  deletePanel: (id: string) => void;
  getPanelById: (id: string) => Panel | undefined;
  
  addStory: (story: Story) => void;
  deleteStory: (id: string) => void;
  getStoryById: (id: string) => Story | undefined;
  getStoriesByPanelId: (panelId: string) => Story[];
  
  setDraftInput: (input: Partial<UserInput>) => void;
  resetDraftInput: () => void;
  
  setLoading: (loading: boolean) => void;
}

const initialDraftInput: UserInput = {};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentPanel: null,
      panels: [],
      stories: [],
      draftInput: initialDraftInput,
      isLoading: false,

      setCurrentPanel: (panel) => set({ currentPanel: panel }),

      addPanel: (panel) => set((state) => ({
        panels: [panel, ...state.panels],
        currentPanel: panel,
      })),

      updatePanel: (id, updates) => set((state) => ({
        panels: state.panels.map((p) =>
          p.id === id ? { ...p, ...updates } : p
        ),
        currentPanel: state.currentPanel?.id === id
          ? { ...state.currentPanel, ...updates }
          : state.currentPanel,
      })),

      deletePanel: (id) => set((state) => ({
        panels: state.panels.filter((p) => p.id !== id),
        stories: state.stories.filter((s) => s.panelId !== id),
        currentPanel: state.currentPanel?.id === id ? null : state.currentPanel,
      })),

      getPanelById: (id) => get().panels.find((p) => p.id === id),

      addStory: (story) => set((state) => ({
        stories: [story, ...state.stories],
      })),

      deleteStory: (id) => set((state) => ({
        stories: state.stories.filter((s) => s.id !== id),
      })),

      getStoryById: (id) => get().stories.find((s) => s.id === id),

      getStoriesByPanelId: (panelId) =>
        get().stories.filter((s) => s.panelId === panelId),

      setDraftInput: (input) => set((state) => ({
        draftInput: { ...state.draftInput, ...input },
      })),

      resetDraftInput: () => set({ draftInput: initialDraftInput }),

      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'unfold-life-storage',
      partialize: (state) => ({
        panels: state.panels,
        stories: state.stories,
      }),
    }
  )
);
