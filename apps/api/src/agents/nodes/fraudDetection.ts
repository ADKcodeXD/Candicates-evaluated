import { getLLM } from '../llm.js'
import { JsonOutputParser } from '@langchain/core/output_parsers'
import { ChatPromptTemplate } from '@langchain/core/prompts'
import type { CandidateProfile, FraudAnalysis, EvaluationMode } from '@candidate-scoring/shared'
import { FraudAnalysisSchema } from '../schemas.js'

export const detectFraud = async (
  profile: CandidateProfile,
  mode: EvaluationMode = 'strict',
  currentTime?: string,
): Promise<FraudAnalysis> => {
  const llm = getLLM(0)
  const parser = new JsonOutputParser<any>()

  const systemPrompt = `你是一名具有深厚全行业背景调查（Ref Check）经验的人才审计专家。
你目前的审计模式是：【${mode === 'strict' ? '专业详查' : '风险提示'}】
当前系统时间：${currentTime || new Date().toISOString()}

你的任务是核实候选人简历的**真实性**以及**与该岗位的对口性**。重点：材料是否真实可信、经历与能力是否与岗位匹配。不要对时间线、项目经历吹毛求疵，不做过度苛刻的时间逻辑推敲，主要判断是否存在明显造假或与岗位严重不符。
只输出一个 JSON 对象，字段：score(0-100 越高表示风险/可疑度越大), details(数组，每项含 category, description, severity 取 low|medium|high), overallAssessment(一段话总结)。不要输出任何解释。`

  const userPrompt = `候选人简历：\n{resumeText}`

  const prompt = ChatPromptTemplate.fromMessages([
    ['system', systemPrompt],
    ['user', userPrompt],
  ])

  const chain = prompt.pipe(llm).pipe(parser)
  const raw = await chain.invoke({ resumeText: profile.rawText })
  const parsed = FraudAnalysisSchema.safeParse(raw)
  return (parsed.success ? parsed.data : raw) as FraudAnalysis
}
