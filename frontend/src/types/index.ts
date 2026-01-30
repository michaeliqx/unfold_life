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
export type CardStyleType = 'sticky' | 'chalk' | 'photo' | 'card' | 'tape' | 'clip' | 'torn' | 'memo' | 'glass' | 'newspaper' | 'blueprint' | 'minimal';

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
export const DIMENSION_CONFIG: Record<DimensionType, { title: string; icon: string }> = {
  career: { title: '职业发展', icon: 'Briefcase' },
  relationship: { title: '情感关系', icon: 'Heart' },
  finance: { title: '财务状况', icon: 'Wallet' },
  health: { title: '健康状态', icon: 'Activity' },
  hobby: { title: '兴趣爱好', icon: 'Palette' },
  growth: { title: '个人成长', icon: 'TrendingUp' },
  social: { title: '社交圈层', icon: 'Users' },
  lifestyle: { title: '生活方式', icon: 'Coffee' },
};

// MBTI 选项
export const MBTI_OPTIONS = [
  'INTJ', 'INTP', 'ENTJ', 'ENTP',
  'INFJ', 'INFP', 'ENFJ', 'ENFP',
  'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
  'ISTP', 'ISFP', 'ESTP', 'ESFP',
];

// 性别选项
export const GENDER_OPTIONS = [
  { value: 'male', label: '男' },
  { value: 'female', label: '女' },
  { value: 'other', label: '其他' },
  { value: 'undisclosed', label: '不愿透露' },
];

// 情感状态选项
export const MARITAL_STATUS_OPTIONS = [
  { value: 'single', label: '单身' },
  { value: 'inRelationship', label: '恋爱中' },
  { value: 'married', label: '已婚' },
  { value: 'divorced', label: '离异' },
  { value: 'other', label: '其他' },
];

// 教育背景选项
export const EDUCATION_OPTIONS = [
  '高中及以下',
  '大专',
  '本科',
  '硕士',
  '博士',
  '其他',
];

// 星座选项
export const ZODIAC_OPTIONS = [
  '白羊座', '金牛座', '双子座', '巨蟹座',
  '狮子座', '处女座', '天秤座', '天蝎座',
  '射手座', '摩羯座', '水瓶座', '双鱼座',
];

// 常见爱好标签
export const HOBBY_SUGGESTIONS = [
  '阅读', '写作', '摄影', '旅行', '音乐', '电影',
  '游戏', '运动', '健身', '美食', '烹饪', '绘画',
  '手工', '园艺', '编程', '投资', '瑜伽', '冥想',
];
