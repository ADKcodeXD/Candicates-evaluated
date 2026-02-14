import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Plus,
  Search,
  Briefcase,
  MapPin,
  ChevronRight,
  Loader2,
  Calendar,
  Building2,
  DollarSign,
  Trash2,
} from 'lucide-react'
import { motion } from 'framer-motion'
import type { JobDescription } from '@candidate-scoring/shared'

const JobsPage: React.FC = () => {
  const [jds, setJds] = useState<JobDescription[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchJds()
  }, [])

  const fetchJds = async () => {
    try {
      const resp = await fetch('/api/jd')
      const result = await resp.json()
      if (result.success) {
        setJds(result.data)
      }
    } catch (err) {
      console.error('Failed to fetch JDs:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteJob = async (e: React.MouseEvent, jdId: string) => {
    e.preventDefault()
    e.stopPropagation()
    if (!window.confirm('确定要删除该岗位吗？删除后关联的评测记录仍会保留。')) return
    setDeletingId(jdId)
    try {
      const resp = await fetch(`/api/jd/${jdId}`, { method: 'DELETE' })
      const result = await resp.json()
      if (result.success) {
        setJds((prev) => prev.filter((j) => j._id !== jdId))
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

  const filteredJds = jds.filter(
    (jd) =>
      jd.title.toLowerCase().includes(search.toLowerCase()) ||
      jd.department?.toLowerCase().includes(search.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary-500" />
        <p className="text-slate-400 font-medium">加载岗位列表中...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">岗位列表</h2>
          <p className="text-slate-500 font-medium">管理您的现有岗位并开启人才评估</p>
        </div>
        <Link
          to="/jd"
          className="btn-primary px-6 py-3 rounded-xl flex items-center gap-2 font-bold shadow-lg shadow-primary-500/20 active:scale-95 transition-all text-sm"
        >
          <Plus className="w-5 h-5" /> 新增岗位
        </Link>
      </div>

      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
        <input
          type="text"
          placeholder="搜索岗位名称或部门..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-4 bg-white border-2 border-slate-100 rounded-2xl focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all outline-none text-slate-700 font-medium shadow-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredJds.map((jd, idx) => (
          <motion.div
            key={jd._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="card-premium group cursor-pointer hover:border-primary-500/30 transition-all flex flex-col h-full"
            onClick={() => navigate(`/job/${jd._id}`)}
          >
            <div className="p-6 flex-1 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="p-2.5 bg-primary-50 text-primary-600 rounded-xl group-hover:bg-primary-500 group-hover:text-white transition-colors">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div className="flex items-center gap-1">
                  <div className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded uppercase tracking-wider">
                    {jd.jobType === 'full-time' ? '全职' : jd.jobType}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteJob(e, jd._id!)}
                    disabled={deletingId === jd._id}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors disabled:opacity-50"
                    title="删除岗位"
                  >
                    {deletingId === jd._id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <h4 className="text-lg font-black text-slate-900 group-hover:text-primary-600 transition-colors line-clamp-1">
                  {jd.title}
                </h4>
                <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold mt-1">
                  <Building2 className="w-3.5 h-3.5" />
                  {jd.department || '默认部门'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="flex items-center gap-2 text-slate-500 text-sm">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span className="truncate">{jd.location || '远程'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500 text-sm">
                  <DollarSign className="w-4 h-4 text-slate-400" />
                  <span className="truncate">
                    {jd.salaryMin}-{jd.salaryMax}
                    {jd.currency}
                  </span>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between group-hover:bg-primary-50/30 transition-colors rounded-b-2xl">
              <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-tighter">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(jd.createdAt || '').toLocaleDateString()}
              </div>
              <div className="flex items-center gap-1 text-primary-600 text-sm font-bold opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                开始评估 <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </motion.div>
        ))}

        {filteredJds.length === 0 && (
          <div className="col-span-full py-20 text-center space-y-4 bg-white rounded-3xl border-2 border-dashed border-slate-100">
            <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-slate-300">
              <Briefcase className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <p className="text-slate-500 font-bold">未找到相关岗位</p>
              <p className="text-slate-400 text-sm">您可以尝试搜索其他关键词或新增岗位</p>
            </div>
            <Link
              to="/jd"
              className="inline-flex items-center gap-2 text-primary-600 font-bold hover:text-primary-700 transition-colors"
            >
              <Plus className="w-4 h-4" /> 立即新增岗位
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default JobsPage
