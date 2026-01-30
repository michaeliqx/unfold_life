import type { UserInput, Panel, DimensionType } from '../types/index.js';
import { DIMENSION_CONFIG } from '../types/index.js';

// 格式化用户输入为文本描述
function formatUserInput(input: UserInput): string {
  const parts: string[] = [];

  if (input.nickname) parts.push(`昵称：${input.nickname}`);
  if (input.gender) {
    const genderMap: Record<string, string> = {
      male: '男',
      female: '女',
      other: '其他',
      undisclosed: '不愿透露',
    };
    parts.push(`性别：${genderMap[input.gender] || input.gender}`);
  }
  if (input.age) parts.push(`年龄：${input.age}岁`);
  if (input.mbti) parts.push(`MBTI：${input.mbti}`);
  if (input.occupation) parts.push(`职业：${input.occupation}`);
  if (input.hobbies && input.hobbies.length > 0) {
    parts.push(`爱好：${input.hobbies.join('、')}`);
  }
  if (input.maritalStatus) {
    const statusMap: Record<string, string> = {
      single: '单身',
      inRelationship: '恋爱中',
      married: '已婚',
      divorced: '离异',
      other: '其他',
    };
    parts.push(`情感状态：${statusMap[input.maritalStatus] || input.maritalStatus}`);
  }
  if (input.education) parts.push(`教育背景：${input.education}`);
  if (input.city) parts.push(`现居地：${input.city}`);
  if (input.hometown) parts.push(`家乡：${input.hometown}`);
  if (input.zodiac) parts.push(`星座：${input.zodiac}`);
  if (input.selfDescription) parts.push(`自我描述：${input.selfDescription}`);

  return parts.join('\n');
}

// 面板拆解 Prompt
export function getPanelAnalysisPrompt(userInput: UserInput): string {
  const userInfo = formatUserInput(userInput);

  return `你是一位温暖而富有洞察力的人生故事讲述者。你的任务是基于用户的信息，用生动的叙事方式描绘TA人生的各个维度。

用户信息：
${userInfo || '用户未提供详细信息，请基于一个普通年轻人的情况进行分析'}

请为每个维度生成1-2条描述，写作风格要求：

【核心风格】
- 像在讲述一个朋友的故事，有画面感和场景感
- 捕捉生活中的具体细节和小瞬间
- 语气亲切自然，像老朋友在聊天
- 用"你"来称呼，拉近距离

【写作技巧】
- 用具体场景开头，如"深夜的办公室里"、"周末的咖啡馆"、"地铁上戴着耳机的你"
- 描写具体的动作或画面，而非抽象的总结
- 加入情感细节，如"有时候会想"、"也许偶尔会担心"、"内心深处渴望"
- 每条40-60字，像一个小故事片段

【避免】
- 不要用"你作为XX"这种公式化开头
- 不要罗列特点或做总结性陈述
- 不要使用"展现出"、"体现了"等分析性用语
- 不要写得像职业评测报告

【示例对比】
❌ 不好的写法："你作为程序员在大城市持续深耕，展现出强烈的掌控欲与目标感"
✓ 好的写法："深夜debug的时候，你习惯点一杯冰美式，屏幕的蓝光映着专注的侧脸。代码世界里的问题总能解决，这种确定感让你着迷"

❌ 不好的写法："你的财务规划或可进一步系统化"
✓ 好的写法："月底看到工资到账的那一刻，你会习惯性打开记账App。北京的房租像个固定的提醒，但存款数字的增长是你给自己的安全感"

维度列表：
1. career（职业发展）：工作中的日常、成就感来源、职场困惑
2. relationship（情感关系）：感情状态、亲密关系中的模式
3. finance（财务状况）：金钱观、消费习惯、财务安全感
4. health（健康状态）：身体信号、心理状态、自我照顾
5. hobby（兴趣爱好）：热爱的事物、放松方式、精神寄托
6. growth（个人成长）：学习状态、自我认知、内在成长
7. social（社交圈层）：人际关系、社交方式、归属感
8. lifestyle（生活方式）：生活节奏、日常仪式感、生活态度

请以JSON格式输出，格式如下：
{
  "career": ["场景化描述1", "场景化描述2"],
  "relationship": ["场景化描述1", "场景化描述2"],
  "finance": ["场景化描述1", "场景化描述2"],
  "health": ["场景化描述1", "场景化描述2"],
  "hobby": ["场景化描述1", "场景化描述2"],
  "growth": ["场景化描述1", "场景化描述2"],
  "social": ["场景化描述1", "场景化描述2"],
  "lifestyle": ["场景化描述1", "场景化描述2"]
}

只输出JSON，不要有其他内容。`;
}

// 重新生成单个维度的 Prompt
export function getRegenerateDimensionPrompt(
  userInput: UserInput,
  dimensionType: DimensionType
): string {
  const userInfo = formatUserInput(userInput);
  const dimensionTitle = DIMENSION_CONFIG[dimensionType].title;

  return `你是一位温暖的人生故事讲述者。请基于用户信息，为"${dimensionTitle}"维度生成新的场景化描述。

用户信息：
${userInfo || '用户未提供详细信息'}

写作要求：
1. 生成2条新的描述
2. 用具体场景和画面开头，而非"你作为XX"
3. 像在讲述朋友的故事，有细节和情感
4. 每条描述40-60字
5. 提供与之前不同的视角和场景

【示例】
❌ 避免："你作为程序员展现出强烈的目标感"
✓ 推荐："凌晨两点终于跑通了那段代码，你靠在椅背上长舒一口气，窗外的城市灯火渐暗"

请以JSON数组格式输出，例如：
["场景化描述1", "场景化描述2"]

只输出JSON数组，不要有其他内容。`;
}

// What If 故事 Prompt
export function getWhatIfStoryPrompt(
  original: Panel,
  modified: Partial<UserInput>,
  modifiedText?: string
): string {
  const originalInfo = formatUserInput(original.userInput);

  let changes = '';
  if (modifiedText) {
    changes = modifiedText;
  } else {
    const changeList: string[] = [];
    if (modified.age) changeList.push(`年龄变为${modified.age}岁`);
    if (modified.occupation) changeList.push(`职业变为${modified.occupation}`);
    if (modified.city) changeList.push(`现居地变为${modified.city}`);
    if (modified.hometown) changeList.push(`家乡变为${modified.hometown}`);
    if (modified.zodiac) changeList.push(`星座变为${modified.zodiac}`);
    if (modified.maritalStatus) {
      const statusMap: Record<string, string> = {
        single: '单身',
        inRelationship: '恋爱中',
        married: '已婚',
        divorced: '离异',
        other: '其他',
      };
      changeList.push(`情感状态变为${statusMap[modified.maritalStatus]}`);
    }
    if (modified.education) changeList.push(`学历变为${modified.education}`);
    if (modified.mbti) changeList.push(`性格变为${modified.mbti}型`);
    changes = changeList.join('、');
  }

  return `你是一位充满想象力的故事讲述者。基于用户的原始人生设定和假设的改变条件，生成一段平行时空的故事。

原始设定：
${originalInfo}

改变条件：${changes}

请按照以下结构生成300-500字的故事：
1. 【如果】：描述改变的条件和背景
2. 【那么】：描述可能带来的正面变化和新的可能性
3. 【但是】：描述可能面临的新挑战或失去的东西

要求：
- 语气温和、客观、有洞察力
- 用第二人称"你"来叙述
- 故事要有画面感和细节
- 保持平衡，既不过于乐观也不过于悲观
- 结尾要留有余韵和思考空间

直接输出故事内容，不要有标题或其他格式。`;
}

// 我想要 故事 Prompt
export function getWishStoryPrompt(panel: Panel, wishText: string): string {
  const userInfo = formatUserInput(panel.userInput);

  // 提取当前状态的关键信息
  const currentState = panel.dimensions
    .map((dim) => `${DIMENSION_CONFIG[dim.type].title}：${dim.items[0]?.content || '未知'}`)
    .join('\n');

  return `你是一位激励人心的人生导师。基于用户的现有条件和愿望，生成一段实现目标的故事路径。

用户信息：
${userInfo}

当前状态：
${currentState}

用户愿望：${wishText}

请按照以下结构生成300-500字的故事：
1. 【我想要】：重述并理解用户的目标
2. 【于是】：描述基于用户现有条件可能的实现路径和过程，要有具体的行动和阶段

要求：
- 风格激励性、可行性兼顾
- 既有梦想又接地气
- 用第二人称"你"来叙述
- 故事要有时间线和具体细节
- 展示实现过程中可能遇到的困难和克服的方法
- 结尾要给人希望和动力

直接输出故事内容，不要有标题或其他格式。`;
}
