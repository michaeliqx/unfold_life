import type { Panel, Story } from '../types/index.js';

// 内存存储（MVP阶段）
class MemoryStorage {
  private panels: Map<string, Panel> = new Map();
  private stories: Map<string, Story> = new Map();

  // Panel 操作
  savePanel(panel: Panel): void {
    this.panels.set(panel.id, panel);
  }

  getPanel(id: string): Panel | undefined {
    return this.panels.get(id);
  }

  getAllPanels(): Panel[] {
    return Array.from(this.panels.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  updatePanel(id: string, updates: Partial<Panel>): Panel | undefined {
    const panel = this.panels.get(id);
    if (panel) {
      const updated = { ...panel, ...updates };
      this.panels.set(id, updated);
      return updated;
    }
    return undefined;
  }

  deletePanel(id: string): boolean {
    // 同时删除关联的故事
    for (const [storyId, story] of this.stories) {
      if (story.panelId === id) {
        this.stories.delete(storyId);
      }
    }
    return this.panels.delete(id);
  }

  // Story 操作
  saveStory(story: Story): void {
    this.stories.set(story.id, story);
  }

  getStory(id: string): Story | undefined {
    return this.stories.get(id);
  }

  getAllStories(): Story[] {
    return Array.from(this.stories.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getStoriesByPanelId(panelId: string): Story[] {
    return Array.from(this.stories.values())
      .filter((s) => s.panelId === panelId)
      .sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }

  deleteStory(id: string): boolean {
    return this.stories.delete(id);
  }
}

// 导出单例
export const storage = new MemoryStorage();
