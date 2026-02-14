import { getLLM } from '../llm.js'
import { JsonOutputParser } from '@langchain/core/output_parsers'
import { PromptTemplate } from '@langchain/core/prompts'
import type { JobDescription, CompanyNature } from '@candidate-scoring/shared'
import { JDExtractSchema } from '../schemas.js'

const JD_EXTRACTION_PROMPT = `
你是一个专业的HR助手。请从以下粘贴的岗位描述（JD）中提取关键信息。

岗位描述内容:
"{rawText}"

重要：仅提取 JD 中明确提到或能合理推断的信息。未提到的字段不要输出，不要填「未知」、不要猜。只输出能从原文得到或合理推断的字段。
公司性质：外企->foreign, 国企/央企->state, 外包->outsourcing, 互联网->internet, 初创->startup, 其他->other。
职位类型：full-time, part-time, contract, internship, other。工作制度：hybrid, remote, onsite。

请只输出一个合法 JSON 对象。可选字段（仅在有依据时输出）：title, jobType, yearsRequired, yearsMin, salaryMin, salaryMax, currency, educationRequired, educationMin, languageRequired, languageRequirements, requiresForeignLanguage(布尔), industry, location, companyNature, companyScale, isManagement, isTechnical, requiresManagementExperience(布尔), otherExperienceRequirements(数组), skillsRequired(数组), experienceRequirements(数组), workSystem, department, jobHighlights, remarks, requirements(数组)。`

function omitUnknown<T extends Record<string, any>>(obj: T): Partial<T> {
  const out: Record<string, any> = {}
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === '未知' || v === '') continue
    if (Array.isArray(v) && v.length === 0) continue
    out[k] = v
  }
  return out as Partial<T>
}

export async function extractJD(rawText: string): Promise<Partial<JobDescription>> {
  const llm = getLLM()
  const prompt = PromptTemplate.fromTemplate(JD_EXTRACTION_PROMPT)
  const parser = new JsonOutputParser<any>()
  const chain = prompt.pipe(llm).pipe(parser)
  const raw = await chain.invoke({ rawText })

  const parsed = JDExtractSchema.safeParse(raw)
  const result = parsed.success ? parsed.data : raw
  const cleaned = omitUnknown(result as Record<string, any>)

  return {
    ...cleaned,
    rawText,
    companyId: '',
    companyNature: (cleaned.companyNature || 'other') as CompanyNature,
    jobType: cleaned.jobType || 'full-time',
    salaryMin: typeof cleaned.salaryMin === 'number' ? cleaned.salaryMin : 0,
    salaryMax: typeof cleaned.salaryMax === 'number' ? cleaned.salaryMax : 0,
    currency: cleaned.currency || 'CNY',
    yearsRequired: cleaned.yearsRequired ?? cleaned.yearsMin ?? '',
    requirements: Array.isArray(cleaned.requirements) ? cleaned.requirements : [],
    experienceRequirements: Array.isArray(cleaned.experienceRequirements) ? cleaned.experienceRequirements : [],
    salaryRange: '',
    educationRequired: cleaned.educationRequired ?? cleaned.educationMin ?? '',
    languageRequired: cleaned.languageRequired ?? cleaned.languageRequirements ?? '',
    industry: cleaned.industry ?? '',
    location: cleaned.location ?? '',
    companyScale: cleaned.companyScale ?? '',
    educationMin: cleaned.educationMin,
    yearsMin: cleaned.yearsMin,
    requiresManagementExperience: cleaned.requiresManagementExperience,
    otherExperienceRequirements: cleaned.otherExperienceRequirements,
    requiresForeignLanguage: cleaned.requiresForeignLanguage,
    languageRequirements: cleaned.languageRequirements,
  }
}
