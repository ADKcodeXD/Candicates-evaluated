import React from 'react'
import type { Recommendation } from '@candidate-scoring/shared'
import { CheckCircle, XCircle, AlertTriangle, Lightbulb, Trophy, Target } from 'lucide-react'
import { clsx } from 'clsx'

interface RecommendationPanelProps {
  recommendation?: Recommendation | null
}

const RecommendationPanel: React.FC<RecommendationPanelProps> = ({ recommendation }) => {
  const risks = recommendation?.risks ?? []
  const highlights = recommendation?.highlights ?? []
  const suggestions = recommendation?.suggestions ?? []
  const hasRecommendation = recommendation && (recommendation.grade || recommendation.proceedReason != null)

  if (!hasRecommendation) {
    return (
      <div className="card-premium p-8 text-center">
        <h3 className="font-black text-slate-800 mb-2 uppercase text-sm tracking-widest">推荐结论</h3>
        <p className="text-slate-500 font-medium">暂无推荐结论（评估可能未完成或该条记录数据缺失）</p>
        <p className="text-slate-400 text-sm mt-2">请重新对该候选人发起一次评估以生成完整报告。</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Overall Verdict & Grade */}
      <div
        className={clsx(
          'p-8 rounded-3xl border-2 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden',
          recommendation.shouldProceed
            ? 'bg-green-50/50 border-green-100 text-green-900 shadow-sm'
            : 'bg-red-50/50 border-red-100 text-red-900 shadow-sm',
        )}
      >
        <div
          className={clsx(
            'w-24 h-24 rounded-2xl flex flex-col items-center justify-center shrink-0 shadow-lg border-2',
            recommendation.shouldProceed ? 'bg-green-600 border-green-400' : 'bg-red-600 border-red-400',
          )}
        >
          <span className="text-3xl font-black text-white leading-none">
            {recommendation.grade?.split(':')[0] ?? '—'}
          </span>
          <span className="text-[10px] text-white/80 font-bold mt-1 uppercase tracking-tighter">Grade</span>
        </div>

        <div className="flex-1 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
            {recommendation.shouldProceed ? (
              <CheckCircle className="w-6 h-6 text-green-600" />
            ) : (
              <XCircle className="w-6 h-6 text-red-600" />
            )}
            <h3 className="text-2xl font-black">{recommendation.grade || '评估完成'}</h3>
          </div>
          <p className="text-base font-bold opacity-90 leading-relaxed mb-1">{recommendation.proceedReason || '—'}</p>
          <p className="text-xs opacity-60 italic">基于严苛模式审计结论</p>
        </div>

        <div className="flex items-center flex-col shrink-0 bg-white/60 backdrop-blur px-6 py-3 rounded-2xl border border-white/50">
          <span className="text-xs text-slate-400 font-bold uppercase mb-1">Overall Match</span>
          <span className="text-3xl font-black text-slate-900">
            {typeof recommendation.overallScore === 'number' ? `${recommendation.overallScore}%` : '—'}
          </span>
        </div>
      </div>

      {/* Highlights & Risks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-red-50/30 border border-red-100 rounded-2xl p-6">
          <h4 className="flex items-center gap-2 font-black text-red-800 mb-4 uppercase text-sm tracking-widest">
            <AlertTriangle className="w-5 h-5" />
            核心审计风险
          </h4>
          <ul className="space-y-3">
            {risks.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm font-bold text-red-700">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0 mt-2" />
                {item}
              </li>
            ))}
            {risks.length === 0 && <li className="text-xs text-slate-400 italic">未发现显著审计风险</li>}
          </ul>
        </section>

        <section className="bg-green-50/30 border border-green-100 rounded-2xl p-6">
          <h4 className="flex items-center gap-2 font-black text-green-800 mb-4 uppercase text-sm tracking-widest">
            <Trophy className="w-5 h-5" />
            核心竞争优势
          </h4>
          <ul className="space-y-3">
            {highlights.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm font-bold text-green-700">
                <Target className="w-4 h-4 shrink-0 mt-0.5" />
                {item}
              </li>
            ))}
            {highlights.length === 0 && <li className="text-xs text-slate-400 italic">暂无归纳</li>}
          </ul>
        </section>
      </div>

      {/* Interview Suggestions */}
      <section className="bg-slate-900 text-white p-6 rounded-2xl">
        <h4 className="flex items-center gap-2 font-black mb-4 text-sm tracking-widest uppercase">
          <Lightbulb className="w-5 h-5 text-amber-400" />
          CHO 面试提问建议
        </h4>
        <div className="grid grid-cols-1 gap-3">
          {suggestions.map((item, i) => (
            <div
              key={i}
              className="bg-white/5 border border-white/10 rounded-xl p-4 text-sm font-medium leading-relaxed text-slate-300"
            >
              <span className="text-amber-400 mr-2 font-black">Q{i + 1}.</span>
              {item}
            </div>
          ))}
          {suggestions.length === 0 && <p className="text-slate-400 text-sm italic">暂无建议</p>}
        </div>
      </section>
    </div>
  )
}

export default RecommendationPanel
