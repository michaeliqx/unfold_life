// 用户输入类型
export interface UserInput {
  nickname?: string;
  gender?: 'male' | 'female' | 'other' | 'undisclosed';
  age?: number;
  mbti?: string;
  occupation?: string;
  hobbies?: string[];
  maritalStatus?: 'single' | 'married' | 'divorced' | 'other';
  education?: string;
  city?: string;
  hometown?: string;
  zodiac?: string;
  selfDescription?: string;
}

// 维度类型
export type DimensionType =
  | 'career'
  | 'relationship'
  | 'finance'
  | 'health'
  | 'hobby'
  | 'growth'
  | 'social'
  | 'lifestyle';

// 维度项
export interface DimensionItem {
  id: string;
  content: string;
  isAIGenerated: boolean;
  isEdited: boolean;
}

// 维度
export interface Dimension {
  type: DimensionType;
  title: string;
  items: DimensionItem[];
}

// 卡片布局样式类型
export type CardStyleType = 'sticky' | 'chalk' | 'photo' | 'card' | 'tape' | 'clip' | 'torn' | 'memo';

// 单个卡片的布局信息
export interface CardLayout {
  x: number;
  y: number;
  rotate?: number; // 旋转角度（度）
  style: CardStyleType;
}

// 人物面板
export interface Panel {
  id: string;
  createdAt: string;
  userInput: UserInput;
  dimensions: Dimension[];
  avatar?: string;
  cardLayouts?: Record<DimensionType, CardLayout>;
}

// 故事类型
export interface Story {
  id: string;
  panelId: string;
  type: 'whatif' | 'wish';
  input: {
    original?: Panel;
    modified?: Partial<UserInput>;
    modifiedText?: string;
    wishText?: string;
  };
  story: string;
  createdAt: string;
}

// 维度配置
export const DIMENSION_CONFIG: Record<DimensionType, { title: string }> = {
  career: { title: '职业发展' },
  relationship: { title: '情感关系' },
  finance: { title: '财务状况' },
  health: { title: '健康状态' },
  hobby: { title: '兴趣爱好' },
  growth: { title: '个人成长' },
  social: { title: '社交圈层' },
  lifestyle: { title: '生活方式' },
};

export const DIMENSION_TYPES: DimensionType[] = [
  'career',
  'relationship',
  'finance',
  'health',
  'hobby',
  'growth',
  'social',
  'lifestyle',
];
