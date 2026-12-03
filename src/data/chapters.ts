export interface Chapter {
  id: string;
  title: string;
  titleZh: string;
  theme: string;
  thought: string;
  description: string;
  prompt: string;
  artwork:
    | "beginning"
    | "exploration"
    | "building"
    | "thinking"
    | "agents"
    | "future";
  image?: { src: string; alt: string };
  timeLabel?: string;
}

// Narrative placeholders only. Replace with verified experiences before publication.
export const chapters: Chapter[] = [
  {
    id: "beginning",
    title: "The Beginning",
    titleZh: "起点",
    theme: "CURIOSITY",
    thought: "Every journey begins\nwith a question.",
    description:
      "一个问题，一点好奇。成长的起点，往往藏在想要理解世界的冲动里。",
    prompt: "什么问题，曾让你愿意迈出第一步？",
    artwork: "beginning",
  },
  {
    id: "exploration",
    title: "Exploration",
    titleZh: "探索",
    theme: "POSSIBILITY",
    thought: "Follow the unfamiliar.",
    description:
      "走向陌生的领域，试着从不同的角度观察。每一次探索，都让可能性变得具体。",
    prompt: "哪一次探索，改变了你看待问题的方式？",
    artwork: "exploration",
  },
  {
    id: "building",
    title: "Building",
    titleZh: "实践",
    theme: "CRAFT",
    thought: "Make an idea tangible.",
    description:
      "把想法变成可以触碰的原型。在行动与反馈之间，逐步找到值得继续的方向。",
    prompt: "你想用哪个作品，讲述从想法到实践的过程？",
    artwork: "building",
  },
  {
    id: "thinking",
    title: "Product Thinking",
    titleZh: "产品思考",
    theme: "INTENTION",
    thought: "Ask what truly matters.",
    description:
      "理解人的需要，厘清问题与约束。让每一个产品选择，都有可以解释的理由。",
    prompt: "你如何判断一个问题是否值得解决？",
    artwork: "thinking",
  },
  {
    id: "agents",
    title: "AI & Agents",
    titleZh: "AI 与智能体",
    theme: "COLLABORATION",
    thought: "Explore a new kind\nof collaboration.",
    description:
      "探索人与智能系统协作的方式。从能力边界、工作流与评价方法开始，构想新的体验。",
    prompt: "怎样的 AI 协作，能带来可验证的价值？",
    artwork: "agents",
  },
  {
    id: "future",
    title: "What’s Next",
    titleZh: "未来方向",
    theme: "BECOMING",
    thought: "The next chapter\nis still unwritten.",
    description:
      "把已经学到的带向下一步。以 AI 产品方向为叙事主题，继续追问、创造与迭代。",
    prompt: "下一章，你希望探索什么？",
    artwork: "future",
  },
];
