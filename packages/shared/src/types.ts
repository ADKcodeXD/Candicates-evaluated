// ============================================================
// Company & Job Description
// ============================================================

export type EvaluationMode = 'strict' | 'relaxed'

export interface Company {
  _id?: string
  name: string
  nature: CompanyNature
  scale: string
  location: string
  industry: string
  createdAt?: string
  updatedAt?: string
}

export type CompanyNature =
  | 'foreign' // 外企
  | 'state' // 国企央企
  | 'outsourcing' // 外包
  | 'internet' // 互联网
  | 'startup' // 初创
  | 'other'

export type JobType = 'full-time' | 'part-time' | 'contract' | 'internship' | 'other'
export type WorkSystem = 'hybrid' | 'remote' | 'onsite'

export interface JobDescription {
  _id?: string
  companyId: string
  title: string // 职位名称 (必填)
  rawText: string
  yearsRequired: string // 工作年限 (必填)
  educationRequired: string
  languageRequired: string
  industry: string
  location: string
  salaryRange: string // 保留原始描述
  salaryMin: number // 薪资最小 (必填)
  salaryMax: number // 薪资最大 (必填)
  currency: string // 货币 (必填, 如 CNY, USD)
  jobType: JobType // 职位类型 (必填)
  isManagement?: boolean // 是否管理岗
  isTechnical?: boolean // 是否技术岗
  skillsRequired?: string[] // 要求技能（用于 tag 展示与对口性评估）
  annualBonus?: string
  annualLeave?: string
  paidLeave?: string
  ageRange?: string
  overtime?: string
  workSystem?: WorkSystem // 工作制度
  department?: string // 部门
  remarks?: string // 备注
  jobHighlights?: string // 工作亮点
  requirements: string[]
  experienceRequirements: string[]
  companyNature: CompanyNature
  companyScale: string
  educationMin?: string // 最低学历要求
  yearsMin?: string // 最低工作年限要求（如 3-5年）
  requiresManagementExperience?: boolean // 是否要求管理经验
  otherExperienceRequirements?: string[] // 其他经验要求
  requiresForeignLanguage?: boolean // 是否要求外语
  languageRequirements?: string // 语言要求描述
  createdAt?: string
  updatedAt?: string
}

// ============================================================
// Candidate / Resume
// ============================================================

export interface CandidateProfile {
  name: string
  age?: number
  education: EducationEntry[]
  workExperience: WorkEntry[]
  skills: string[]
  expectedSalary: string
  currentLocation: string
  targetLocation: string
  languages: string[]
  certifications: string[]
  rawText: string
}

export interface EducationEntry {
  school: string
  degree: string
  major: string
  startYear: number
  endYear: number
  isOverseas: boolean
}

export interface WorkEntry {
  company: string
  title: string
  startDate: string
  endDate: string
  description: string
  industry: string
  companyNature?: CompanyNature
}

// ============================================================
// Evaluation Result
// ============================================================

export interface SixDimensionScore {
  salary: number // 薪资匹配度 0-100
  education: number // 学历适配度 0-100
  experience: number // 工作质量对标度 0-100
  jobRequirement: number // 岗位核心职责对标度 0-100
  capability: number // 核心能力/专业技能对口 0-100
  growthPotential: number // 增长潜力 0-100
  jobMatch: number // 工作匹配度 0-100
}

export interface FraudAnalysis {
  score: number // 虚假度 0-100 (越高越可疑)
  details: FraudDetail[]
  overallAssessment: string
}

export interface FraudDetail {
  category: string
  description: string
  severity: 'low' | 'medium' | 'high'
}

export interface GoldContentAnalysis {
  score: number // 含金量 0-100
  educationQuality: number
  experienceQuality: number
  details: string[]
  assessments: GoldContentDetail[]
}

export interface GoldContentDetail {
  category: string
  description: string
  impact: 'positive' | 'negative' | 'neutral'
}

export interface Recommendation {
  overallScore: number // 总分 0-100
  shouldProceed: boolean
  proceedReason: string
  suggestions: string[]
  risks: string[]
  highlights: string[]
  grade: string // 等级基准词 (e.g. "S: 极力推荐")
}

export interface EvaluationResult {
  _id?: string
  jobDescriptionId: string
  companyId: string
  candidateProfile: CandidateProfile
  evaluationMode: EvaluationMode
  sixDimensionScore: SixDimensionScore
  fraudAnalysis: FraudAnalysis
  goldContent: GoldContentAnalysis
  recommendation: Recommendation
  overallScore: number
  errors?: string[]
  createdAt?: string
}

// ============================================================
// API Request / Response
// ============================================================

export interface JDExtractRequest {
  rawText: string
}

export interface ResumeUploadResponse {
  text: string
  filename: string
}

export interface EvaluateRequest {
  jobDescriptionId: string
  resumeText: string
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

// ============================================================
// Agent State (LangGraph)
// ============================================================

export interface AgentState {
  jdRawText?: string
  jobDescription?: JobDescription
  resumeText?: string
  candidateProfile?: CandidateProfile
  evaluationMode?: EvaluationMode
  sixDimensionScore?: SixDimensionScore
  fraudAnalysis?: FraudAnalysis
  goldContent?: GoldContentAnalysis
  recommendation?: Recommendation
  overallScore?: number
  currentTime?: string
  searchResults?: string[]
  errors?: string[]
}
