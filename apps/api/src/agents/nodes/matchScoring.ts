import { getLLM } from '../llm.js'
import { JsonOutputParser } from '@langchain/core/output_parsers'
import { ChatPromptTemplate } from '@langchain/core/prompts'
import type { JobDescription, CandidateProfile, SixDimensionScore, EvaluationMode } from '@candidate-scoring/shared'
import { SixDimensionScoreSchema } from '../schemas.js'

export const scoreMatch = async (
  jd: JobDescription,
  profile: CandidateProfile,
  mode: EvaluationMode = 'strict',
  currentTime?: string,
): Promise<SixDimensionScore> => {
  const llm = getLLM(0)
  const parser = new JsonOutputParser<any>()

  const systemPrompt = `你是一位拥有20年全行业猎头经验的高级咨询专家，擅长从深层能力维度而非简单的文字标签来评估人才。
目前的评估模式是：【${mode === 'strict' ? '专业审计' : '潜力挖掘'}】
当前系统时间：${currentTime || new Date().toISOString()}

你的评估准则：
1. **专业技能对口性**：重点评估岗位要求的专业技能（skillsRequired）与候选人技能的重合度与深度，是否满足岗位核心技能要求。
2. **技能领域建模 (Skill Ontology)**：通过“应用背景、解决问题的复杂度、技术/业务深度”对技能建模，不只看关键词。
3. **跨行业通用能力评估**：关注候选人核心竞争力在目标岗位中的迁移价值。
4. **职业路径逻辑分析**：分析其过往经历的可持续性和逻辑链条。
5. **全行业视角**：体现对各行业人才价值链的理解。

六维评分 (0-100)：salary 薪资匹配度, education 学历适配度, experience 工作质量对标度, jobRequirement 岗位核心职责对标度, capability 核心能力与专业技能对口性, growthPotential 增长潜力（学习能力、职业发展空间）, jobMatch 工作匹配度（与岗位整体契合度）。只输出一个 JSON 对象，字段：salary, education, experience, jobRequirement, capability, growthPotential, jobMatch。不要输出任何解释。`

  const jobSkills = (jd.skillsRequired?.length ?? 0) > 0 ? `\n岗位要求技能：${(jd.skillsRequired ?? []).join('、')}` : ''
  const userPrompt = `岗位要求原文：\n${jd.rawText}${jobSkills}\n\n候选人简历原文：\n${profile.rawText}`

  const prompt = ChatPromptTemplate.fromMessages([
    ['system', systemPrompt],
    ['user', userPrompt],
  ])

  const chain = prompt.pipe(llm).pipe(parser)
  const raw = await chain.invoke({})
  const parsed = SixDimensionScoreSchema.safeParse(raw)
  return (parsed.success ? parsed.data : raw) as SixDimensionScore
}
