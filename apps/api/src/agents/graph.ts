import { StateGraph, END } from '@langchain/langgraph'
import { extractJD } from './nodes/jdAnalysis.js'
import { extractResume } from './nodes/resumeExtraction.js'
import { scoreMatch } from './nodes/matchScoring.js'
import { detectFraud } from './nodes/fraudDetection.js'
import { analysisGoldContent } from './nodes/goldContent.js'
import { generateRecommendation } from './nodes/recommendation.js'
import type { AgentState, EvaluationResult, EvaluationMode } from '@candidate-scoring/shared'

// Define helper nodes for the graph
const analyzeJDNode = async (state: AgentState) => {
  try {
    const jd = await extractJD(state.jdRawText || '')
    return { jobDescription: jd }
  } catch (error: any) {
    console.error('[analyzeJD]', error?.message ?? error)
    return { errors: [...(state.errors || []), `JD Analysis Error: ${error.message}`] }
  }
}

const extractResumeNode = async (state: AgentState) => {
  try {
    const profile = await extractResume(state.resumeText || '')
    return { candidateProfile: profile }
  } catch (error: any) {
    console.error('[extractResume]', error?.message ?? error)
    return { errors: [...(state.errors || []), `Resume Extraction Error: ${error.message}`] }
  }
}

const scoreNode = async (state: AgentState) => {
  if (!state.jobDescription || !state.candidateProfile) return {}
  try {
    const score = await scoreMatch(
      state.jobDescription as any,
      state.candidateProfile,
      state.evaluationMode || 'strict',
      state.currentTime,
    )
    return { sixDimensionScore: score }
  } catch (error: any) {
    return { errors: [...(state.errors || []), `Scoring Error: ${error.message}`] }
  }
}

const fraudNode = async (state: AgentState) => {
  if (!state.candidateProfile) return {}
  try {
    const fraud = await detectFraud(state.candidateProfile, state.evaluationMode || 'strict', state.currentTime)
    return { fraudAnalysis: fraud }
  } catch (error) {
    console.error('Fraud detection node failed:', error)
    return {
      fraudAnalysis: {
        score: 0,
        details: [{ category: '系统错误', description: '数据分析引擎暂时不可用', severity: 'low' }],
        overallAssessment: '该评估维度暂时不可用',
      },
    }
  }
}

const goldNode = async (state: AgentState) => {
  if (!state.candidateProfile) return {}
  try {
    const gold = await analysisGoldContent(state.candidateProfile, state.evaluationMode || 'strict', state.currentTime)
    return { goldContent: gold }
  } catch (error) {
    console.error('Gold content node failed:', error)
    return {
      goldContent: {
        score: 0,
        educationQuality: 0,
        experienceQuality: 0,
        details: [],
        assessments: [{ category: '系统错误', description: '数据分析引擎暂时不可用', impact: 'neutral' }],
      },
    }
  }
}

const recommendNode = async (state: AgentState) => {
  if (!state.jobDescription || !state.sixDimensionScore) return {}

  // Provide defaults for missing analysis to allow recommendation to proceed
  const fraud = state.fraudAnalysis || {
    score: 0,
    details: [],
    overallAssessment: '审计模块执行异常，暂无详细评价。',
  }
  const gold = state.goldContent || {
    score: 0,
    educationQuality: 0,
    experienceQuality: 0,
    details: [],
    assessments: [],
  }

  try {
    const rec = await generateRecommendation(
      state.jobDescription as any,
      state.sixDimensionScore,
      fraud,
      gold,
      state.evaluationMode || 'strict',
      state.currentTime,
    )
    return { recommendation: rec, overallScore: rec.overallScore }
  } catch (error: any) {
    console.error('[generateRecommendation]', error?.message ?? error)
    return { errors: [...(state.errors || []), `Recommendation Error: ${error.message}`] }
  }
}

// Define the graph state
const graph = new StateGraph<AgentState>({
  channels: {
    jdRawText: null,
    jobDescription: null,
    resumeText: null,
    candidateProfile: null,
    evaluationMode: null,
    sixDimensionScore: null,
    fraudAnalysis: null,
    goldContent: null,
    recommendation: null,
    overallScore: null,
    searchResults: null,
    errors: {
      reducer: (a: string[] | undefined, b: string[] | undefined) => [...(a || []), ...(b || [])],
      default: () => [],
    },
  },
} as any)
  .addNode('analyzeJD', analyzeJDNode as any)
  .addNode('extractResume', extractResumeNode as any)
  .addNode('scoreMatch', scoreNode as any)
  .addNode('detectFraud', fraudNode as any)
  .addNode('analysisGoldContent', goldNode as any)
  .addNode('generateRecommendation', recommendNode as any)
  .addEdge('__start__', 'analyzeJD')
  .addEdge('analyzeJD', 'extractResume')
  .addEdge('extractResume', 'scoreMatch')
  .addEdge('scoreMatch', 'detectFraud')
  .addEdge('detectFraud', 'analysisGoldContent')
  .addEdge('analysisGoldContent', 'generateRecommendation')
  .addEdge('generateRecommendation', END)
  .compile()

/**
 * Entry point to run the full evaluation pipeline
 */
export async function runEvaluation(
  jdRawText: string,
  resumeText: string,
  evaluationMode: EvaluationMode = 'strict',
): Promise<EvaluationResult> {
  const initialState: AgentState = {
    jdRawText,
    resumeText,
    evaluationMode,
    currentTime: new Date().toISOString(),
    errors: [],
  }

  const result = await graph.invoke(initialState)

  // Ensure mandatory fields are present
  if (!result.jobDescription || !result.candidateProfile || !result.sixDimensionScore) {
    const errorMsg = result.errors?.length ? result.errors.join('; ') : 'Pipeline failed to gather core data.'
    throw new Error(errorMsg)
  }

  // Ensure recommendation is present (might be missing if recommendNode failed)
  if (!result.recommendation) {
    const errorMsg = result.errors?.length ? result.errors.join('; ') : 'Recommendation could not be generated.'
    throw new Error(errorMsg)
  }

  return {
    jobDescriptionId: '', // Filled by route
    companyId: '', // Filled by route
    overallScore: result.recommendation.overallScore,
    evaluationMode: result.evaluationMode!,
    candidateProfile: result.candidateProfile!,
    sixDimensionScore: result.sixDimensionScore!,
    fraudAnalysis: result.fraudAnalysis || { score: 0, details: [], overallAssessment: 'N/A' },
    goldContent: result.goldContent || {
      score: 0,
      educationQuality: 0,
      experienceQuality: 0,
      details: [],
      assessments: [],
    },
    recommendation: result.recommendation,
    errors: result.errors,
    createdAt: new Date().toISOString(),
  }
}

export async function* streamEvaluation(
  jdRawText: string,
  resumeText: string,
  evaluationMode: EvaluationMode = 'strict',
) {
  const initialState: AgentState = {
    jdRawText,
    resumeText,
    evaluationMode,
    currentTime: new Date().toISOString(),
    errors: [],
  }
  const stream = await graph.stream(initialState)
  for await (const chunk of stream) {
    yield chunk
  }
}
