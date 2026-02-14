import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  History,
  Search,
  Calendar,
  User,
  ExternalLink,
  Trash2,
  Loader2,
} from 'lucide-react'
import type { EvaluationResult } from '@candidate-scoring/shared'
import { clsx } from 'clsx'

const HistoryPage: React.FC = () => {
  const [history, setHistory] = useState<EvaluationResult[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch('/api/evaluate')
        const result = await response.json()
        if (result.success) setHistory(result.data)
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filteredHistory = history.filter((item) =>
    (item?.candidateProfile?.name?.toLowerCase() ?? '').includes(searchTerm.toLowerCase()),
  )

  const handleDeleteEvaluation = async (e: React.MouseEvent, evalId: string) => {
    e.preventDefault()
    e.stopPropagation()
    if (!window.confirm('确定要删除这条评测记录吗？')) return
    setDeletingId(evalId)
    try {
      const resp = await fetch(`/api/evaluate/${evalId}`, { method: 'DELETE' })
      const result = await resp.json()
      if (result.success) {
        setHistory((prev) => prev.filter((item) => item._id !== evalId))
      } else {
        alert(result.error || '删除失败')
      }
    } catch (err) {
      console.error(err)
      alert('删除失败')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">历史评估记录</h2>
          <p className="text-slate-500">查看及管理过往的所有 AI 深度评估报告</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="搜索候选人姓名..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 transition-all outline-none w-64 shadow-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-8 h-8 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin"></div>
          <p className="text-sm text-slate-400">加载历史记录...</p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="card-premium p-20 flex flex-col items-center justify-center text-center">
          <div className="bg-slate-50 p-6 rounded-3xl mb-4">
            <History className="w-12 h-12 text-slate-200" />
          </div>
          <h3 className="text-lg font-bold text-slate-400">暂无评估记录</h3>
          <p className="text-sm text-slate-300 mt-2">点击左侧"岗位评估"开始您的第一次 AI 招聘助手之旅</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredHistory.map((item) => (
            <Link key={item._id} to={`/result/${item._id}`} className="card-premium p-6 group hover:border-primary-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  {/* Score circle */}
                  <div
                    className={clsx(
                      'w-14 h-14 rounded-2xl flex flex-col items-center justify-center border-2',
                      item.overallScore >= 80
                        ? 'border-green-100 bg-green-50 text-green-600'
                        : item.overallScore >= 60
                          ? 'border-amber-100 bg-amber-50 text-amber-600'
                          : 'border-red-100 bg-red-50 text-red-600',
                    )}
                  >
                    <span className="text-lg font-black leading-none">{item.overallScore}</span>
                    <span className="text-[10px] font-bold opacity-70 uppercase tracking-tighter">Score</span>
                  </div>

                  {/* Info */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-bold text-slate-900 group-hover:text-primary-600 transition-colors">
                        {item.candidateProfile?.name || '未知候选人'}
                      </h4>
                      <div className="flex gap-1">
                        {item.recommendation?.shouldProceed ? (
                          <span className="bg-green-100 text-green-700 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase">
                            推荐
                          </span>
                        ) : (
                          <span className="bg-slate-100 text-slate-500 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase">
                            待定
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" /> {item.candidateProfile?.education?.[0]?.school || '未知学校'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {new Date(item.createdAt!).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-8">
                  <div className="hidden md:flex flex-col items-end gap-1">
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-400 uppercase leading-none">虚假度</p>
                        <p
                          className={clsx(
                            'text-xs font-bold',
                            (item.fraudAnalysis?.score ?? 0) > 50 ? 'text-red-500' : 'text-slate-600',
                          )}
                        >
                          {item.fraudAnalysis?.score ?? 0}%
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-400 uppercase leading-none">含金量</p>
                        <p className="text-xs font-bold text-slate-600">{item.goldContent?.score ?? 0}%</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => handleDeleteEvaluation(e, item._id!)}
                      disabled={deletingId === item._id}
                      className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors disabled:opacity-50"
                      title="删除记录"
                    >
                      {deletingId === item._id ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Trash2 className="w-5 h-5" />
                      )}
                    </button>
                    <div className="p-2 bg-slate-50 text-slate-400 rounded-lg group-hover:bg-primary-500 group-hover:text-white transition-all">
                      <ExternalLink className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default HistoryPage
