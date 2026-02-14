import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sparkles,
  FileText,
  ArrowRight,
  Loader2,
  Save,
  ChevronLeft,
  Building2,
  Briefcase,
  Landmark,
  MapPin,
  DollarSign,
  Clock,
  Users,
  Target,
  ShieldCheck,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import type { JobDescription, JobType, WorkSystem } from '@candidate-scoring/shared'

const JDInputPage: React.FC = () => {
  const navigate = useNavigate()
  const [step, setStep] = useState<'input' | 'form'>('input')
  const [rawText, setRawText] = useState('')
  const [isExtracting, setIsExtracting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState<Partial<JobDescription>>({
    currency: 'CNY',
    jobType: 'full-time',
    workSystem: 'onsite',
    isManagement: false,
    isTechnical: true,
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.title) newErrors.title = '职位名称必填'
    if (!formData.salaryMin || formData.salaryMin <= 0) newErrors.salary = '薪资下限需大于0'
    if (!formData.salaryMax || formData.salaryMax <= 0) newErrors.salary = '薪资上限需大于0'
    if (formData.salaryMin && formData.salaryMax && formData.salaryMin > formData.salaryMax) {
      newErrors.salary = '薪资下限不能大于薪资上限'
    }
    if (!formData.yearsRequired) newErrors.yearsRequired = '工作年限必填'
    if (!formData.jobType) newErrors.jobType = '职位类型必填'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleExtract = async () => {
    if (!rawText.trim()) return
    setIsExtracting(true)
    try {
      const response = await fetch('/api/jd/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText }),
      })
      const result = await response.json()
      if (result.success) {
        setFormData({ ...formData, ...result.data, rawText })
        setStep('form')
      } else {
        alert(result.error)
      }
    } catch (error) {
      console.error(error)
      alert('AI提取失败，请重试')
    } finally {
      setIsExtracting(false)
    }
  }

  const handleSave = async () => {
    if (!validate()) {
      alert('请补充必填信息')
      return
    }
    setIsSaving(true)
    try {
      const response = await fetch('/api/jd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const result = await response.json()
      if (result.success) {
        navigate(`/upload/${result.data._id}`)
      } else {
        alert(result.error)
      }
    } catch (error) {
      console.error(error)
      alert('保存失败')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* progress bar */}
      <div className="flex items-center gap-4 px-4 overflow-hidden">
        <div className={`flex flex-col gap-2 transition-all ${step === 'input' ? 'flex-1' : 'w-12 opacity-50'}`}>
          <div className={`h-1.5 rounded-full ${step === 'input' ? 'bg-primary-500' : 'bg-slate-200'}`}></div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Step 01: JD Input</span>
        </div>
        <div className={`flex flex-col gap-2 transition-all ${step === 'form' ? 'flex-1' : 'w-12 opacity-50'}`}>
          <div className={`h-1.5 rounded-full ${step === 'form' ? 'bg-primary-500' : 'bg-slate-200'}`}></div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Step 02: Verification</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 'input' ? (
          <motion.div
            key="input-step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="text-center space-y-2">
              <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">导入岗位描述</h2>
              <p className="text-lg text-slate-500">粘贴您想要评估的岗位需求，AI 为您自动构建结构化标准</p>
            </div>

            <div className="card-premium p-8 shadow-2xl shadow-primary-500/5">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary-500/20 to-purple-500/20 rounded-2xl blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative">
                  <div className="absolute top-4 left-4 flex items-center gap-2 text-slate-400 pointer-events-none">
                    <FileText className="w-5 h-5" />
                    <span className="text-sm font-medium">JD 原始内容</span>
                  </div>
                  <textarea
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    placeholder="例如：我们正在寻找一名资深前端开发工程师，负责公司核心 B 端产品的 UI 架构..."
                    className="w-full h-96 p-8 pt-12 rounded-2xl bg-slate-50/50 border-2 border-slate-100 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all resize-none text-base leading-relaxed text-slate-700 shadow-inner"
                  />
                </div>
              </div>

              <div className="flex justify-center mt-8">
                <button
                  onClick={handleExtract}
                  disabled={isExtracting || !rawText.trim()}
                  className="px-12 py-4 btn-primary rounded-2xl flex items-center gap-3 text-lg font-bold shadow-xl shadow-primary-500/20 active:scale-95 group transition-all"
                >
                  {isExtracting ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      AI 深度分析中...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                      立即开始智能提取
                      <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="form-step"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <button
                onClick={() => setStep('input')}
                className="flex items-center gap-2 text-slate-500 hover:text-primary-600 transition-colors font-medium"
              >
                <ChevronLeft className="w-5 h-5" /> 返回修改 JD
              </button>
              <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                <ShieldCheck className="w-8 h-8 text-green-500" />
                核对结构化信息
              </h3>
              <div className="w-24"></div> {/* spacer */}
            </div>

            <div className="card-premium p-10 space-y-10 border-t-4 border-t-primary-500">
              {/* Basic Info */}
              <section className="space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                  <div className="p-2 bg-primary-50 text-primary-600 rounded-lg">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-slate-800">基础岗位信息</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <FormField
                    label="职位名称"
                    required
                    error={errors.title}
                    value={formData.title}
                    onChange={(v) => setFormData({ ...formData, title: v })}
                  />
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase">职位类型 *</label>
                    <select
                      value={formData.jobType}
                      onChange={(e) => setFormData({ ...formData, jobType: e.target.value as JobType })}
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-sm focus:border-primary-500 focus:ring-0"
                    >
                      <option value="full-time">全职</option>
                      <option value="part-time">兼职</option>
                      <option value="contract">合同制</option>
                      <option value="internship">实习</option>
                      <option value="other">其他</option>
                    </select>
                  </div>
                  <FormField
                    label="工作年限 *"
                    error={errors.yearsRequired}
                    value={formData.yearsRequired ?? formData.yearsMin}
                    onChange={(v) => setFormData({ ...formData, yearsRequired: v, yearsMin: v })}
                  />
                  <FormField
                    label="最低学历要求"
                    value={formData.educationMin ?? formData.educationRequired}
                    onChange={(v) => setFormData({ ...formData, educationMin: v, educationRequired: v })}
                  />
                  <FormField
                    label="所在部门"
                    value={formData.department}
                    onChange={(v) => setFormData({ ...formData, department: v })}
                  />
                  <div className="flex items-center gap-6 pt-4 flex-wrap">
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={formData.isManagement}
                        onChange={(e) => setFormData({ ...formData, isManagement: e.target.checked })}
                        className="w-5 h-5 rounded border-2 border-slate-200 text-primary-600 focus:ring-primary-500 cursor-pointer"
                      />
                      <span className="text-sm font-bold text-slate-600 group-hover:text-slate-900 transition-colors">
                        管理岗
                      </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={formData.isTechnical}
                        onChange={(e) => setFormData({ ...formData, isTechnical: e.target.checked })}
                        className="w-5 h-5 rounded border-2 border-slate-200 text-primary-600 focus:ring-primary-500 cursor-pointer"
                      />
                      <span className="text-sm font-bold text-slate-600 group-hover:text-slate-900 transition-colors">
                        技术岗
                      </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={formData.requiresManagementExperience}
                        onChange={(e) => setFormData({ ...formData, requiresManagementExperience: e.target.checked })}
                        className="w-5 h-5 rounded border-2 border-slate-200 text-primary-600 focus:ring-primary-500 cursor-pointer"
                      />
                      <span className="text-sm font-bold text-slate-600 group-hover:text-slate-900 transition-colors">
                        要求管理经验
                      </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={formData.requiresForeignLanguage}
                        onChange={(e) => setFormData({ ...formData, requiresForeignLanguage: e.target.checked })}
                        className="w-5 h-5 rounded border-2 border-slate-200 text-primary-600 focus:ring-primary-500 cursor-pointer"
                      />
                      <span className="text-sm font-bold text-slate-600 group-hover:text-slate-900 transition-colors">
                        要求外语
                      </span>
                    </label>
                  </div>
                  <div className="col-span-full">
                    <FormField
                      label="语言要求"
                      value={formData.languageRequirements ?? formData.languageRequired}
                      onChange={(v) => setFormData({ ...formData, languageRequirements: v, languageRequired: v })}
                      placeholder="如：英语六级、雅思6.5"
                    />
                  </div>
                </div>
              </section>

              {/* 薪酬：仅保留薪资与工作制度 */}
              <section className="space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                  <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-slate-800">薪酬</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="col-span-1 lg:col-span-2 flex gap-4">
                    <div className="flex-1">
                      <FormField
                        label="薪资下限 *"
                        type="number"
                        error={errors.salary}
                        value={formData.salaryMin}
                        onChange={(v) => setFormData({ ...formData, salaryMin: Number(v) })}
                      />
                    </div>
                    <div className="pt-8 text-slate-300">-</div>
                    <div className="flex-1">
                      <FormField
                        label="薪资上限 *"
                        type="number"
                        error={errors.salary}
                        value={formData.salaryMax}
                        onChange={(v) => setFormData({ ...formData, salaryMax: Number(v) })}
                      />
                    </div>
                    <div className="w-24">
                      <label className="text-xs font-bold text-slate-400 uppercase">货币 *</label>
                      <select
                        value={formData.currency}
                        onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                        className="w-full bg-slate-100 border-none rounded-xl px-2 py-3 text-sm font-bold focus:ring-0 mt-1"
                      >
                        <option value="CNY">CNY (¥)</option>
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="HKD">HKD ($)</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase">工作制度</label>
                    <select
                      value={formData.workSystem}
                      onChange={(e) => setFormData({ ...formData, workSystem: e.target.value as WorkSystem })}
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 text-sm focus:border-primary-500 focus:ring-0"
                    >
                      <option value="onsite">现场办公 (坐班)</option>
                      <option value="remote">远程办公</option>
                      <option value="hybrid">混合办公</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Requirements */}
              <section className="space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                  <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                    <Target className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-slate-800">核心要求与亮点</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">其他经验要求（每行一条）</label>
                      <textarea
                        value={formData.otherExperienceRequirements?.join('\n')}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            otherExperienceRequirements: e.target.value.split('\n').filter((s) => s.trim()),
                          })
                        }
                        placeholder="如：有大型项目交付经验"
                        className="w-full h-20 bg-slate-50 border-2 border-slate-100 rounded-xl p-4 text-sm focus:border-primary-500 focus:ring-0 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">专业技能要求 (逗号分隔，将显示为标签)</label>
                      <textarea
                        value={formData.skillsRequired?.join(',')}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            skillsRequired: e.target.value.split(',').filter((s) => s.trim()),
                          })
                        }
                        className="w-full h-24 bg-slate-50 border-2 border-slate-100 rounded-xl p-4 text-sm focus:border-primary-500 focus:ring-0 transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase">工作亮点及备注</label>
                    <textarea
                      value={formData.jobHighlights}
                      onChange={(e) => setFormData({ ...formData, jobHighlights: e.target.value })}
                      placeholder="输入该职位最具有吸引力的地方..."
                      className="w-full h-44 bg-slate-50 border-2 border-slate-100 rounded-xl p-4 text-sm focus:border-primary-500 focus:ring-0 transition-all"
                    />
                  </div>
                </div>
              </section>

              <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                <div className="text-slate-400 text-sm italic">* 标志的项目为必填项</div>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-16 py-5 bg-slate-900 text-white rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-black transition-all shadow-2xl hover:shadow-black/20 active:scale-95 disabled:opacity-50"
                >
                  {isSaving ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <>
                      保存并开始候选人评估 <ArrowRight className="w-6 h-6" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// --- Specialized Form Components ---
interface FormFieldProps {
  label: string
  value?: string | number
  onChange: (v: string) => void
  type?: string
  placeholder?: string
  required?: boolean
  error?: string
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  required,
  error,
}) => (
  <div className="space-y-1 my-1">
    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="relative">
      <input
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full bg-slate-50 border-2 rounded-xl px-4 py-3 text-sm font-medium transition-all outline-none
          ${error ? 'border-red-500 bg-red-50/20' : 'border-slate-100 focus:border-primary-500 focus:bg-white'}
        `}
      />
      {error && <p className="absolute -bottom-5 left-1 text-[10px] font-bold text-red-500 uppercase">{error}</p>}
    </div>
  </div>
)

export default JDInputPage
