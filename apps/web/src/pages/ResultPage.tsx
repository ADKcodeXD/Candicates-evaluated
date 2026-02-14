import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { clsx } from 'clsx'
import { Loader2, Download, Share2, ChevronLeft, ShieldCheck, Gem, User } from 'lucide-react'
import type { EvaluationResult } from '@candidate-scoring/shared'
import RadarChart from '../components/RadarChart'
import GaugeChart from '../components/GaugeChart'
import RecommendationPanel from '../components/RecommendationPanel'

const ResultPage: React.FC = () => {
  const { id } = useParams()
  const [data, setData] = useState<EvaluationResult | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const response = await fetch(`/api/evaluate/${id}`)
        const result = await response.json()
        if (result.success) {
          setData(result.data)
        }
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    fetchResult()
  }, [id])

  if (loading) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary-500 animate-spin" />
        <p className="text-slate-500 animate-pulse font-medium">深度量化分析中，请稍候...</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center">
        <p className="text-slate-500">未找到评估记录</p>
      </div>
    )
  }

  const overallScore = typeof data.overallScore === 'number' && !Number.isNaN(data.overallScore)
    ? data.overallScore
    : 0
  const strokeOffset = Math.max(0, Math.min(653.4, 653.4 * (1 - overallScore / 100)))
  const isIncomplete = (data.errors?.length ?? 0) > 0 || !data.sixDimensionScore

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      {isIncomplete && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-amber-800 text-sm font-medium">
          本次评估部分数据缺失，可能因服务暂时异常。以下展示已有数据，缺失项已用默认值或占位显示。
        </div>
      )}
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => window.history.back()}
            className="p-2 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-slate-200"
          >
            <ChevronLeft className="w-6 h-6 text-slate-400" />
          </button>
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-1">评估结果报告</h2>
            <div className="flex items-center gap-3 text-slate-500 text-sm">
              <span className="flex items-center gap-1">
                <User className="w-4 h-4" />
                {data.candidateProfile?.name || '未知候选人'}
              </span>
              <span className="w-1 h-1 rounded-full bg-slate-300"></span>
              <span>评估日期：{new Date(data.createdAt!).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-secondary px-4 py-2 flex items-center gap-2 text-sm">
            <Share2 className="w-4 h-4" /> 分享
          </button>
          <button className="btn-primary px-6 py-2 flex items-center gap-2 text-sm">
            <Download className="w-4 h-4" /> 导出专案 PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Column (3 units) */}
        <div className="lg:col-span-3 space-y-8">
          {/* Main Visualizations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
            <div className="card-premium p-8">
              <h3 className="font-black text-slate-800 mb-6 flex items-center gap-2 uppercase text-sm tracking-widest border-b border-slate-50 pb-4">
                六维能力对标模型
              </h3>
              {data.sixDimensionScore ? (
                <RadarChart score={data.sixDimensionScore} />
              ) : (
                <div className="h-[350px] flex flex-col items-center justify-center text-slate-400">
                  <p className="font-medium">暂无六维评分数据</p>
                  <p className="text-sm mt-1">请重新发起评估以生成完整报告</p>
                </div>
              )}
            </div>

            <div className="card-premium p-0 overflow-hidden flex flex-col bg-slate-50 shadow-inner">
              <div className="p-8 pb-0">
                <h3 className="font-black text-slate-800 mb-2 uppercase text-sm tracking-widest">审计关键指标</h3>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center p-8">
                <div className="relative">
                  <svg className="w-56 h-56 transform -rotate-90">
                    <circle
                      cx="112"
                      cy="112"
                      r="104"
                      stroke="currentColor"
                      strokeWidth="16"
                      fill="transparent"
                      className="text-slate-200"
                    />
                    <circle
                      cx="112"
                      cy="112"
                      r="104"
                      stroke="currentColor"
                      strokeWidth="16"
                      fill="transparent"
                      strokeDasharray={653.4}
                      strokeDashoffset={strokeOffset}
                      className={clsx(
                        'transition-all duration-1000 ease-out',
                        data.recommendation?.shouldProceed ? 'text-green-500' : 'text-red-500',
                      )}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-6xl font-black text-slate-900">{overallScore}</span>
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-1">
                      {data.recommendation?.grade ? data.recommendation.grade.split(':')[1]?.trim() || '综合得分' : '综合得分'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="bg-slate-900 p-4 grid grid-cols-2 gap-px">
                <div className="text-center p-2 border-r border-slate-800">
                  <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">经历含金量</p>
                  <p className="text-xl font-black text-amber-500">{data.goldContent?.score || 0}%</p>
                </div>
                <div className="text-center p-2">
                  <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">简历真实性</p>
                  <p className="text-xl font-black text-red-500">{100 - (data.fraudAnalysis?.score || 0)}%</p>
                </div>
              </div>
            </div>
          </div>

          {/* AI Recommendation */}
          <RecommendationPanel recommendation={data.recommendation} />
        </div>

        {/* Sidebar Column (1 unit) */}
        <div className="space-y-6">
          {/* Candidate Profile Summary */}
          <div className="card-premium p-6">
            <h3 className="font-black text-slate-800 mb-4 flex items-center gap-2 uppercase text-xs tracking-widest border-b border-slate-50 pb-3">
              候选人画像
            </h3>
            <div className="space-y-4 font-bold">
              <div>
                <p className="text-[10px] text-slate-400 uppercase mb-1">核心背景</p>
                <p className="text-sm text-slate-800">{data.candidateProfile?.education?.[0]?.school || '未知'}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {data.candidateProfile?.education?.[0]?.degree} / {data.candidateProfile?.education?.[0]?.major}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase mb-1">意向薪资</p>
                <p className="text-sm text-primary-600">{data.candidateProfile?.expectedSalary || '面议'}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase mb-1">标签</p>
                <div className="flex flex-wrap gap-1 mt-1.5 font-bold">
                  {(data.candidateProfile?.skills ?? []).slice(0, 6).map((skill, i) => (
                    <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[9px] rounded uppercase">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Special Audits - Highly Simplified */}
          <div className="bg-red-50/50 border border-red-100 rounded-2xl p-6">
            <h3 className="font-black text-red-900 mb-4 flex items-center gap-2 uppercase text-xs tracking-widest">
              <ShieldCheck className="w-4 h-4" />
              水分探测摘要
            </h3>
            <div className="space-y-4">
              {(data.fraudAnalysis?.details?.length ?? 0) > 0 ? (
                (data.fraudAnalysis?.details ?? []).slice(0, 3).map((detail, i) => (
                  <div key={i} className="text-[11px] leading-relaxed">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={clsx(
                          'w-1.5 h-1.5 rounded-full',
                          detail.severity === 'high' ? 'bg-red-500' : 'bg-amber-500',
                        )}
                      />
                      <span className="font-black text-slate-700 uppercase">{detail.category}</span>
                    </div>
                    <p className="text-slate-500 font-medium pl-3.5">{detail.description}</p>
                  </div>
                ))
              ) : (
                <p className="text-slate-500 text-sm italic">暂无审计详情</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default ResultPage
