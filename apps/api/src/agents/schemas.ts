import { z } from 'zod'

// ============ Evaluation outputs (structured output from LLM) ============

export const SixDimensionScoreSchema = z.object({
  salary: z.number().min(0).max(100).describe('薪资匹配度 0-100'),
  education: z.number().min(0).max(100).describe('学历适配度 0-100'),
  experience: z.number().min(0).max(100).describe('工作质量对标度 0-100'),
  jobRequirement: z.number().min(0).max(100).describe('岗位核心职责对标度 0-100'),
  capability: z.number().min(0).max(100).describe('核心能力与专业技能对口度 0-100'),
  growthPotential: z.number().min(0).max(100).describe('增长潜力 0-100'),
  jobMatch: z.number().min(0).max(100).describe('工作匹配度 0-100'),
})

export const FraudDetailSchema = z.object({
  category: z.string().describe('类别'),
  description: z.string().describe('具体发现'),
  severity: z.enum(['low', 'medium', 'high']).describe('严重程度'),
})

export const FraudAnalysisSchema = z.object({
  score: z.number().min(0).max(100).describe('虚假度 0-100，越高风险越大'),
  details: z.array(FraudDetailSchema).describe('审计发现列表'),
  overallAssessment: z.string().describe('一段话的专业审计总结'),
})

export const GoldContentDetailSchema = z.object({
  category: z.string().describe('类别'),
  description: z.string().describe('具体评价'),
  impact: z.enum(['positive', 'negative', 'neutral']).describe('影响倾向'),
})

export const GoldContentAnalysisSchema = z.object({
  score: z.number().min(0).max(100).describe('含金量 0-100'),
  educationQuality: z.number().min(0).max(100).describe('学历质量分 0-100'),
  experienceQuality: z.number().min(0).max(100).describe('经历质量分 0-100'),
  details: z.array(z.string()).optional(),
  assessments: z.array(GoldContentDetailSchema).describe('价值评估条目'),
})

export const RecommendationSchema = z.object({
  overallScore: z.number().min(0).max(100).describe('综合得分 0-100'),
  shouldProceed: z.boolean().describe('是否建议进入下一轮'),
  proceedReason: z.string().describe('一句话理由'),
  highlights: z.array(z.string()).describe('核心优势列表'),
  risks: z.array(z.string()).describe('潜在风险列表'),
  suggestions: z.array(z.string()).describe('面试时重点询问的问题列表'),
  grade: z.string().describe('等级词汇，如 S: 卓越对标（必面）'),
})

// ============ JD extraction (partial, rawText/companyId 等由调用方补全) ============

const jobTypeEnum = z.enum(['full-time', 'part-time', 'contract', 'internship', 'other'])
const workSystemEnum = z.enum(['hybrid', 'remote', 'onsite'])
const companyNatureEnum = z.enum(['foreign', 'state', 'outsourcing', 'internet', 'startup', 'other'])

export const JDExtractSchema = z.object({
  title: z.string().optional(),
  jobType: jobTypeEnum.optional(),
  yearsRequired: z.string().optional(),
  yearsMin: z.string().optional(),
  salaryMin: z.number().optional(),
  salaryMax: z.number().optional(),
  currency: z.string().optional(),
  educationRequired: z.string().optional(),
  educationMin: z.string().optional(),
  languageRequired: z.string().optional(),
  languageRequirements: z.string().optional(),
  requiresForeignLanguage: z.boolean().optional(),
  industry: z.string().optional(),
  location: z.string().optional(),
  companyNature: companyNatureEnum.optional(),
  companyScale: z.string().optional(),
  isManagement: z.boolean().optional(),
  isTechnical: z.boolean().optional(),
  requiresManagementExperience: z.boolean().optional(),
  otherExperienceRequirements: z.array(z.string()).optional(),
  skillsRequired: z.array(z.string()).optional(),
  experienceRequirements: z.array(z.string()).optional(),
  workSystem: workSystemEnum.optional(),
  department: z.string().optional(),
  jobHighlights: z.string().optional(),
  remarks: z.string().optional(),
  requirements: z.array(z.string()).optional(),
})

// ============ Resume extraction (rawText 由调用方补全) ============

export const EducationEntrySchema = z.object({
  school: z.string(),
  degree: z.string(),
  major: z.string(),
  startYear: z.number(),
  endYear: z.number(),
  isOverseas: z.boolean(),
})

export const WorkEntrySchema = z.object({
  company: z.string(),
  title: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  description: z.string(),
  industry: z.string().optional(),
  companyNature: z.string().optional(),
})

export const CandidateProfileExtractSchema = z.object({
  name: z.string(),
  age: z.number().optional(),
  education: z.array(EducationEntrySchema),
  workExperience: z.array(WorkEntrySchema),
  skills: z.array(z.string()),
  expectedSalary: z.string().optional(),
  currentLocation: z.string().optional(),
  targetLocation: z.string().optional(),
  languages: z.array(z.string()).optional(),
  certifications: z.array(z.string()).optional(),
})

export type SixDimensionScoreOutput = z.infer<typeof SixDimensionScoreSchema>
export type FraudAnalysisOutput = z.infer<typeof FraudAnalysisSchema>
export type GoldContentAnalysisOutput = z.infer<typeof GoldContentAnalysisSchema>
export type RecommendationOutput = z.infer<typeof RecommendationSchema>
export type JDExtractOutput = z.infer<typeof JDExtractSchema>
export type CandidateProfileExtractOutput = z.infer<typeof CandidateProfileExtractSchema>
