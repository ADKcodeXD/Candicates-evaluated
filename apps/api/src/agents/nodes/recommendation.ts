import { getLLM } from '../llm.js'
import { JsonOutputParser } from '@langchain/core/output_parsers'
import { ChatPromptTemplate } from '@langchain/core/prompts'
import type {
  JobDescription,
  SixDimensionScore,
  FraudAnalysis,
  GoldContentAnalysis,
  Recommendation,
  EvaluationMode,
} from '@candidate-scoring/shared'
import { RecommendationSchema } from '../schemas.js'

const JSON_FORMAT = `请严格按以下 JSON 格式输出，且只输出该 JSON，不要有任何前后文字或 markdown：
{{
  "overallScore": 0,
  "shouldProceed": true,
  "proceedReason": "一句话理由",
  "highlights": ["核心优势1", "核心优势2"],
  "risks": ["潜在风险1"],
  "suggestions": ["面试提问建议1", "面试提问建议2"],
  "grade": "S: 卓越对标"
}}
其中 overallScore 为 0-100 整数，shouldProceed 为 true 或 false，grade 为 "S: xxx" 或 "A: xxx" 等。`

export const generateRecommendation = async (
  jd: JobDescription,
  sixDimension: SixDimensionScore,
  fraud: FraudAnalysis,
  gold: GoldContentAnalysis,
  mode: EvaluationMode = 'strict',
  currentTime?: string,
): Promise<Recommendation> => {
  const llm = getLLM(0);
  const parser = new JsonOutputParser<Recommendation>();

  // 1. 使用 {{ }} 转义 JSON 结构，防止 LangChain 解析为变量
  // 2. 将变化的参数定义为 {variable}
  const systemPrompt = `你是一位拥有卓越全球视野的集团首席人力资源官 (CHO)。
你目前的决策模式是：【{evaluationMode}】
当前系统时间：{time}

你将获得一份关于候选人的全维度深度分析报告。你的任务是整合所有信息，给出一份专业的录用建议。
决策分级 (grade)：S 卓越对标（必面）/ A 优质匹配 / B 基本合格 / C 风险较高 / D 建议放弃。

请严格按以下 JSON 格式输出，且只输出该 JSON，不要有任何前后文字或 markdown 格式：
{{
  "overallScore": 0,
  "shouldProceed": true,
  "proceedReason": "一句话理由",
  "highlights": ["核心优势1"],
  "risks": ["潜在风险1"],
  "suggestions": ["面试提问建议1"],
  "grade": "S: 卓越对标"
}}`;

  const userPrompt = `以下是候选人的详细分析报告：
<JobDescription>
{jd}
</JobDescription>

<SixDimensionScore>
{sixDimension}
</SixDimensionScore>

<FraudAnalysis>
{fraud}
</FraudAnalysis>

<GoldContentAnalysis>
{gold}
</GoldContentAnalysis>`;

  const prompt = ChatPromptTemplate.fromMessages([
    ['system', systemPrompt],
    ['user', userPrompt],
  ]);

  const chain = prompt.pipe(llm).pipe(parser);

  try {
    // 在 invoke 中统一传入序列化后的数据
    const raw = await chain.invoke({
      evaluationMode: mode === 'strict' ? '专业详研' : '人才猎寻',
      time: currentTime || new Date().toISOString(),
      jd: JSON.stringify(jd),
      sixDimension: JSON.stringify(sixDimension),
      fraud: JSON.stringify(fraud),
      gold: JSON.stringify(gold),
    });

    const parsed = RecommendationSchema.safeParse(raw);
    if (parsed.success) return parsed.data;
    
    // 逻辑漏洞修正：如果 raw 解析成功但 Schema 校验失败，应尝试从 raw 中提取字段
    return {
      overallScore: Number(raw?.overallScore) || 0,
      shouldProceed: !!raw?.shouldProceed,
      proceedReason: raw?.proceedReason ?? '格式校验失败',
      highlights: Array.isArray(raw?.highlights) ? raw.highlights : [],
      risks: Array.isArray(raw?.risks) ? raw.risks : [],
      suggestions: Array.isArray(raw?.suggestions) ? raw.suggestions : [],
      grade: raw?.grade ?? '—',
    };
  } catch (error) {
    console.error('LLM Generation Error:', error);
    return {
      overallScore: 0,
      shouldProceed: false,
      proceedReason: '解析异常，请人工复核',
      highlights: [],
      risks: ['系统解析失败'],
      suggestions: [],
      grade: '—',
    };
  }
};