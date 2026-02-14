import { getLLM } from '../llm.js'
import { JsonOutputParser } from '@langchain/core/output_parsers'
import { ChatPromptTemplate } from '@langchain/core/prompts'
import type { CandidateProfile, GoldContentAnalysis, EvaluationMode } from '@candidate-scoring/shared'
import { GoldContentAnalysisSchema } from '../schemas.js'

export const analysisGoldContent = async (
  profile: CandidateProfile,
  mode: EvaluationMode = 'strict',
  currentTime?: string,
): Promise<GoldContentAnalysis> => {
  const llm = getLLM(0)
  const parser = new JsonOutputParser<any>()

  const systemPrompt = `你是一位顶尖的资深人才价值评估专家，专注于通过多维视角发掘候选人的深层价值。
你目前的评估模式是：【${mode === 'strict' ? '精英筛选' : '价值对标'}】
当前系统时间：${currentTime || new Date().toISOString()}

你的任务是评估候选人简历中的“含金量”，重点关注：职场平台背书、业务贡献深度、专业广度与持续成长性、职业轨迹含金量。
只输出一个 JSON 对象，字段：score, educationQuality, experienceQuality(均为0-100), assessments(数组，每项含 category, description, impact 取 positive|negative|neutral)。不要输出任何解释。`

  const userPrompt = `候选人简历：\n{resumeText}`

  const prompt = ChatPromptTemplate.fromMessages([
    ['system', systemPrompt],
    ['user', userPrompt],
  ])

  const chain = prompt.pipe(llm).pipe(parser)
  const raw = await chain.invoke({ resumeText: profile.rawText })
  const parsed = GoldContentAnalysisSchema.safeParse(raw)
  const result = (parsed.success ? parsed.data : raw) as GoldContentAnalysis
  return {
    ...result,
    details: result.details ?? [],
  }
}
