import React, { useEffect, useState } from 'react'
import { Building2, Plus, MapPin, Users, Globe, Trash2, Edit2, Loader2 } from 'lucide-react'
import type { Company, CompanyNature } from '@candidate-scoring/shared'

const CompanyPage: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newCompany, setNewCompany] = useState<Partial<Company>>({
    name: '',
    nature: 'internet',
    scale: '',
    location: '',
    industry: '',
  })

  const fetchCompanies = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/companies')
      const result = await response.json()
      if (result.success) setCompanies(result.data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCompanies()
  }, [])

  const handleCreate = async () => {
    try {
      const response = await fetch('/api/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCompany),
      })
      const result = await response.json()
      if (result.success) {
        setIsModalOpen(false)
        fetchCompanies()
      }
    } catch (error) {
      console.error(error)
    }
  }

  const natureMap: Record<CompanyNature, string> = {
    foreign: '外企',
    state: '国企/央企',
    outsourcing: '外包/派遣',
    internet: '互联网/平台',
    startup: '初创公司',
    other: '其他性质',
  }

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">公司库管理</h2>
          <p className="text-slate-500">维护招聘主体信息，以便 AI 进行更精准的背景契合度评估</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" /> 新增公司
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies.map((company) => (
            <div key={company._id} className="card-premium p-6 group">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-primary-50 p-3 rounded-2xl text-primary-600 group-hover:bg-primary-500 group-hover:text-white transition-all">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="flex gap-2">
                  <button className="p-1.5 text-slate-300 hover:text-primary-500 transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 text-slate-300 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h3 className="font-bold text-slate-900 text-lg mb-1">{company.name}</h3>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-500 px-2 py-0.5 rounded">
                  {natureMap[company.nature]}
                </span>
                <span className="text-xs text-slate-400">· {company.industry}</span>
              </div>

              <div className="space-y-2 border-t border-slate-50 pt-4 mt-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <MapPin className="w-3.5 h-3.5" /> {company.location || '未知地区'}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Users className="w-3.5 h-3.5" /> {company.scale || '公司规模未填'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Basic Modal Implementation */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl">
            <h3 className="text-xl font-bold mb-6">新增公司信息</h3>
            <div className="space-y-4">
              <Input
                label="公司名称"
                value={newCompany.name}
                onChange={(v: string) => setNewCompany({ ...newCompany, name: v })}
              />
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase block mb-1.5">公司性质</label>
                <select
                  className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm"
                  value={newCompany.nature}
                  onChange={(e) => setNewCompany({ ...newCompany, nature: e.target.value as CompanyNature })}
                >
                  {Object.entries(natureMap).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="所在行业"
                value={newCompany.industry}
                onChange={(v: string) => setNewCompany({ ...newCompany, industry: v })}
              />
              <Input
                label="办公城市"
                value={newCompany.location}
                onChange={(v: string) => setNewCompany({ ...newCompany, location: v })}
              />
              <Input
                label="公司规模"
                value={newCompany.scale}
                onChange={(v: string) => setNewCompany({ ...newCompany, scale: v })}
              />
            </div>
            <div className="flex gap-4 mt-10">
              <button onClick={() => setIsModalOpen(false)} className="btn-secondary flex-1">
                取消
              </button>
              <button onClick={handleCreate} className="btn-primary flex-1">
                立即保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const Input = ({ label, value, onChange }: any) => (
  <div>
    <label className="text-xs font-bold text-slate-400 uppercase block mb-1.5">{label}</label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-1 focus:ring-primary-500"
    />
  </div>
)

export default CompanyPage
