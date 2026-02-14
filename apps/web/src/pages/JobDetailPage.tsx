import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  Briefcase,
  MapPin,
  DollarSign,
  Building2,
  Calendar,
  Loader2,
  ChevronLeft,
  UserPlus,
  ExternalLink,
  FileText,
} from 'lucide-react'
import { motion } from 'framer-motion'
import type { JobDescription } from '@candidate-scoring/shared'
import type { EvaluationResult } from '@candidate-scoring/shared'
import { clsx } from 'clsx'

const JobDetailPage: React.FC = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [jd, setJd] = useState<JobDescription | null>(null)
  const [evaluations, setEvaluations] = useState<EvaluationResult[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingEvals, setLoadingEvals] = useState(true)

  useEffect(() => {
    if (!id) return
    const fetchJd = async () => {
      try {
        const resp = await fetch(`/api/jd/${id}`)
        const result = await resp.json()
        if (result.success) setJd(result.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchJd()
  }, [id])

  useEffect(() => {
    if (!id) return
    const fetchEvals = async () => {
      try {
        const resp = await fetch(`/api/evaluate?jobDescriptionId=${id}`)
        const result = await resp.json()
        if (result.success) setEvaluations(result.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoadingEvals(false)
      }
    }
    fetchEvals()
  }, [id])

  if (loading || !id) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary-500" />
        <p className="text-slate-400 font-medium">加载岗位详情...</p>
      </div>
    )
  }

  if (!jd) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-slate-500">未找到该岗位</p>
        <button onClick={() => navigate('/')} className="btn-secondary px-4 py-2">
          返回岗位列表
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header: back + title + 去评测 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-700 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">{jd.title}</h2>
            <div className="flex items-center gap-2 text-slate-500 text-sm mt-0.5">
              <Building2 className="w-4 h-4 text-slate-400" />
              {jd.department || '默认部门'}
            </div>
          </div>
        </div>
        <Link
          to={`/upload/${jd._id}`}
          className="btn-primary px-6 py-3 rounded-xl flex items-center gap-2 font-bold shadow-lg shadow-primary-500/20 active:scale-95 transition-all text-sm shrink-0"
        >
          <UserPlus className="w-5 h-5" /> 去评测
        </Link>
      </div>

      {/* Job details card */}
      <div className="card-premium p-6 space-y-6">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-primary-500" />
          岗位详细信息
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jd.location && (
            <div className="flex items-center gap-3 text-slate-600">
              <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
              <span>{jd.location}</span>
            </div>
          )}
          <div className="flex items-center gap-3 text-slate-600">
            <DollarSign className="w-5 h-5 text-slate-400 shrink-0" />
            <span>
              {jd.salaryMin}-{jd.salaryMax} {jd.currency}
              {jd.salaryRange ? `（${jd.salaryRange}）` : ''}
            </span>
          </div>
          {(jd.yearsRequired || jd.yearsMin) && (
            <div className="flex items-center gap-3 text-slate-600">
              <Calendar className="w-5 h-5 text-slate-400 shrink-0" />
              <span>工作年限：{jd.yearsMin || jd.yearsRequired}</span>
            </div>
          )}
          {(jd.educationRequired || jd.educationMin) && (
            <div className="flex items-center gap-3 text-slate-600">
              <FileText className="w-5 h-5 text-slate-400 shrink-0" />
              <span>最低学历：{jd.educationMin || jd.educationRequired}</span>
            </div>
          )}
          {jd.requiresManagementExperience != null && (
            <div className="flex items-center gap-3 text-slate-600">
              <span className="text-slate-400 text-sm">管理经验要求</span>
              <span>{jd.requiresManagementExperience ? '是' : '否'}</span>
            </div>
          )}
          {jd.requiresForeignLanguage != null && (
            <div className="flex items-center gap-3 text-slate-600">
              <span className="text-slate-400 text-sm">外语要求</span>
              <span>{jd.requiresForeignLanguage ? '是' : '否'}</span>
            </div>
          )}
          {(jd.languageRequirements || jd.languageRequired) && (
            <div className="flex items-center gap-3 text-slate-600">
              <span className="text-slate-400 text-sm">语言要求</span>
              <span>{jd.languageRequirements || jd.languageRequired}</span>
            </div>
          )}
        </div>
        {(jd.otherExperienceRequirements?.length ?? 0) > 0 && (
          <div>
            <h4 className="text-sm font-bold text-slate-500 mb-2">其他经验要求</h4>
            <ul className="list-disc list-inside text-slate-600 text-sm space-y-1">
              {jd.otherExperienceRequirements!.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}
        {(jd.skillsRequired?.length ?? 0) > 0 && (
          <div>
            <h4 className="text-sm font-bold text-slate-500 mb-2">专业技能要求</h4>
            <div className="flex flex-wrap gap-2">
              {jd.skillsRequired!.map((skill, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 bg-primary-50 text-primary-700 rounded-lg text-sm font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
        {(jd.requirements?.length ?? 0) > 0 && (
          <div>
            <h4 className="text-sm font-bold text-slate-500 mb-2">岗位职责</h4>
            <ul className="list-disc list-inside text-slate-600 text-sm space-y-1">
              {jd.requirements!.slice(0, 10).map((r, i) => (
                <li key={i}>{r}</li>
              ))}
              {(jd.requirements?.length ?? 0) > 10 && (
                <li className="text-slate-400">…共 {jd.requirements!.length} 条</li>
              )}
            </ul>
          </div>
        )}
      </div>

      {/* Evaluated candidates list */}
      <div className="card-premium p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4">该岗位已评测候选人（按匹配度排序）</h3>
        {loadingEvals ? (
          <div className="flex items-center justify-center py-12 gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
            <span className="text-slate-500 text-sm">加载中...</span>
          </div>
        ) : evaluations.length === 0 ? (
          <div className="py-12 text-center text-slate-500">
            <p className="font-medium">暂无评测记录</p>
            <p className="text-sm mt-1">点击右上角「去评测」为该岗位添加候选人评估</p>
            <Link
              to={`/upload/${jd._id}`}
              className="inline-flex items-center gap-2 mt-4 text-primary-600 font-bold hover:text-primary-700"
            >
              <UserPlus className="w-4 h-4" /> 去评测
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {evaluations.map((item, idx) => (
              <Link
                key={item._id}
                to={`/result/${item._id}`}
                className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={clsx(
                      'w-12 h-12 rounded-xl flex flex-col items-center justify-center border-2 font-black text-lg',
                      item.overallScore >= 80
                        ? 'border-green-200 bg-green-50 text-green-600'
                        : item.overallScore >= 60
                          ? 'border-amber-200 bg-amber-50 text-amber-600'
                          : 'border-red-200 bg-red-50 text-red-600',
                    )}
                  >
                    {item.overallScore}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 group-hover:text-primary-600">
                      {item.candidateProfile?.name || '未知候选人'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.candidateProfile?.education?.[0]?.school || '—'} · 匹配度 {item.overallScore} 分
                    </p>
                  </div>
                  {item.recommendation?.shouldProceed && (
                    <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded font-bold uppercase">
                      推荐
                    </span>
                  )}
                </div>
                <div className="p-2 bg-slate-50 text-slate-400 rounded-lg group-hover:bg-primary-500 group-hover:text-white transition-all">
                  <ExternalLink className="w-5 h-5" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default JobDetailPage
