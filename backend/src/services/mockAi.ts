import { v4 as uuidv4 } from 'uuid';
import type { UserInput, Panel, Dimension, DimensionItem, DimensionType } from '../types/index.js';
import { DIMENSION_CONFIG, DIMENSION_TYPES } from '../types/index.js';

// Mock 数据生成器 - 用于开发测试
const mockDimensionContent: Record<DimensionType, string[]> = {
  career: [
    '你在职业道路上稳步前行，虽然偶尔会遇到瓶颈，但每次都能找到突破口。',
    '你对工作保持着热情，同时也在思考如何在效率和生活之间找到平衡。',
    '你可能正在考虑是否要尝试新的方向，内心有着对成长的渴望。',
  ],
  relationship: [
    '你重视真诚的连接，在感情中追求心灵的共鸣而非表面的热闹。',
    '你可能正在学习如何更好地表达自己的情感需求。',
    '家人和亲密关系在你的生活中占据重要位置。',
  ],
  finance: [
    '你对金钱有着务实的态度，懂得规划但也不会过于焦虑。',
    '你可能正在建立自己的理财习惯，学习如何让收入更好地为未来服务。',
    '你明白财务安全感的重要性，同时也不会让它成为生活的唯一目标。',
  ],
  health: [
    '你意识到健康的重要性，虽然有时候会因为忙碌而忽视。',
    '你可能需要更多的运动和户外活动来平衡久坐的生活方式。',
    '保持良好的作息对你来说是个持续的挑战。',
  ],
  hobby: [
    '你有着丰富的内心世界，业余时间喜欢探索自己感兴趣的事物。',
    '你的爱好可能是你释放压力的重要出口。',
    '你一直想要发展一个可以长期坚持的兴趣爱好。',
  ],
  growth: [
    '你是一个终身学习者，对新知识和新技能保持着好奇心。',
    '你可能正在经历人生观的某些转变，开始思考更深层的问题。',
    '阅读和反思是你自我提升的重要方式。',
  ],
  social: [
    '你的社交圈不大但质量很高，珍惜真正懂你的朋友。',
    '你在社交中可能更倾向于深度交流而非广泛社交。',
    '你正在学习如何在保持真我的同时拓展自己的人脉。',
  ],
  lifestyle: [
    '你的生活节奏可能有点快，偶尔需要提醒自己慢下来。',
    '你是一个有自己生活主张的人，喜欢按照自己的方式安排日常。',
    '你可能是个夜猫子，深夜是你思考和创造的最佳时间。',
  ],
};

// Mock AI 服务类
export class MockAIService {
  // 模拟延迟
  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // 生成面板分析
  async analyzePanelContent(userInput: UserInput): Promise<Dimension[]> {
    await this.delay(1500); // 模拟 AI 处理时间

    const dimensions: Dimension[] = DIMENSION_TYPES.map((type) => {
      // 根据用户输入自定义一些内容
      const customContent = this.customizeContent(type, userInput);
      const contents = customContent || this.getRandomContent(type);

      return {
        type,
        title: DIMENSION_CONFIG[type].title,
        items: contents.map(
          (content): DimensionItem => ({
            id: uuidv4(),
            content,
            isAIGenerated: true,
            isEdited: false,
          })
        ),
      };
    });

    return dimensions;
  }

  // 根据用户输入自定义内容
  private customizeContent(type: DimensionType, input: UserInput): string[] | null {
    if (type === 'career' && input.occupation) {
      return [
        `作为一名${input.occupation}，你在这个领域已经积累了一定的经验和见解。`,
        `你在工作中可能正面临着新的挑战，思考如何在专业上更进一步。`,
      ];
    }

    if (type === 'hobby' && input.hobbies && input.hobbies.length > 0) {
      return [
        `你热爱${input.hobbies.slice(0, 2).join('和')}，这些爱好让你的生活更加丰富多彩。`,
        `在业余时间，你可能会沉浸在自己的兴趣世界里，享受独处的时光。`,
      ];
    }

    if (type === 'lifestyle' && input.city) {
      return [
        `生活在${input.city}，你已经适应了这座城市的节奏和氛围。`,
        `你可能时常在想，是否要在这里长期发展，还是探索其他可能性。`,
      ];
    }

    return null;
  }

  // 随机获取内容
  private getRandomContent(type: DimensionType): string[] {
    const contents = mockDimensionContent[type];
    const shuffled = [...contents].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 2);
  }

  // 重新生成单个维度
  async regenerateDimension(
    userInput: UserInput,
    dimensionType: DimensionType
  ): Promise<DimensionItem[]> {
    await this.delay(1000);

    const customContent = this.customizeContent(dimensionType, userInput);
    const contents = customContent || this.getRandomContent(dimensionType);

    return contents.map(
      (content): DimensionItem => ({
        id: uuidv4(),
        content: content + ' (新视角)',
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
    await this.delay(2000);

    const name = original.userInput.nickname || '你';
    const changes = modifiedText || this.formatChanges(modified);

    return `如果${changes}，那么你的人生轨迹可能会走向一个完全不同的方向。

在这个平行时空里，${name}可能会遇到一群全新的人，发展出不同的技能和兴趣。那些在原本人生中错过的风景，在这里也许会成为日常。

你可能会发现，改变带来了意想不到的机遇。新的环境激发了你潜藏的能力，让你看到了自己从未想象过的一面。那些曾经以为不可能的事情，在这条路上竟然变得触手可及。

但是，每一个选择都有它的代价。在这个平行时空里，你可能会错过一些在原本人生中珍贵的相遇和经历。那些塑造了现在的你的困难和挑战，也许不会以同样的方式出现。

无论如何，每一条路都有它独特的风景。这个"如果"的故事，不是为了让你后悔，而是让你更加珍惜现在的选择，同时保持对可能性的想象。`;
  }

  private formatChanges(modified: Partial<UserInput>): string {
    const parts: string[] = [];
    if (modified.occupation) parts.push(`你选择了${modified.occupation}这个职业`);
    if (modified.city) parts.push(`你去了${modified.city}生活`);
    if (modified.maritalStatus) parts.push(`你的感情状态发生了变化`);
    return parts.join('，') || '你做出了不同的选择';
  }

  // 生成 我想要 故事
  async generateWishStory(panel: Panel, wishText: string): Promise<string> {
    await this.delay(2000);

    const name = panel.userInput.nickname || '你';

    return `"${wishText}" —— 这是${name}内心深处的渴望。

于是，你开始了这段追逐梦想的旅程。第一步总是最难的，你需要克服内心的犹豫和外界的质疑。但你知道，如果不开始，就永远不会知道自己能走多远。

你开始利用每一个空闲的时间。早起的清晨，深夜的灯光下，甚至是通勤路上的碎片时间。一点一点，你积累着前进的动力。周围的人可能不理解，但你清楚这对你意味着什么。

三个月后，你会惊讶地发现自己已经走了很远。虽然还没有到达终点，但回头看时，那个犹豫的自己已经变得模糊。你开始相信，只要坚持，梦想真的可以一步步变成现实。

这不是一条容易的路，但它是属于你的路。每一步都在塑造一个更接近理想的自己。加油，${name}，你的故事才刚刚开始。`;
  }
}

// 导出单例
export const mockAiService = new MockAIService();
