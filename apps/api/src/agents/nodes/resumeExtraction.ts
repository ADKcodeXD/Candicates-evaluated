import { getLLM } from '../llm.js'
import { JsonOutputParser } from '@langchain/core/output_parsers'
import { PromptTemplate } from '@langchain/core/prompts'
import type { CandidateProfile, WorkEntry } from '@candidate-scoring/shared'
import { CandidateProfileExtractSchema } from '../schemas.js'

const RESUME_EXTRACTION_PROMPT = `
你是一个专业的简历分析专家。请从以下简历文本中提取关键信息。

简历文本内容:
"{resumeText}"

如果某项信息未提到，请填写 "未知"、0 或空数组。
请只输出一个合法 JSON 对象，不要输出任何解释。字段：name, age, education(数组，含school,degree,major,startYear,endYear,isOverseas), workExperience(数组，含company,title,startDate,endDate,description,industry,companyNature), skills(数组), expectedSalary, currentLocation, targetLocation, languages(数组), certifications(数组)。`

export async function extractResume(resumeText: string): Promise<CandidateProfile> {
  const llm = getLLM()
  const prompt = PromptTemplate.fromTemplate(RESUME_EXTRACTION_PROMPT)
  const parser = new JsonOutputParser<any>()
  const chain = prompt.pipe(llm).pipe(parser)
  const raw = await chain.invoke({ resumeText })

  const parsed = CandidateProfileExtractSchema.safeParse(raw)
  const result = parsed.success ? parsed.data : { ...raw }

  return {
    ...result,
    rawText: resumeText,
    expectedSalary: result.expectedSalary ?? '未知',
    currentLocation: result.currentLocation ?? '未知',
    targetLocation: result.targetLocation ?? '未知',
    languages: result.languages ?? [],
    certifications: result.certifications ?? [],
    workExperience: (result.workExperience ?? []).map((w: any) => ({
      ...w,
      industry: w.industry ?? '',
    })) as WorkEntry[],
  } as CandidateProfile
}
