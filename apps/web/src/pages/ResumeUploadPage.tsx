import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Upload, FileUp, Loader2, User, Mail, School, Building, ArrowRight, Brain } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const ResumeUploadPage: React.FC = () => {
  const { jdId } = useParams()
  const navigate = useNavigate()
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isEvaluating, setIsEvaluating] = useState(false)
  const [evalLogs, setEvalLogs] = useState<{ node: string; msg: string }[]>([])
  const [resumeText, setResumeText] = useState('')
  const [filename, setFilename] = useState('')
  const [evaluationMode, setEvaluationMode] = useState<'strict' | 'relaxed'>('strict')

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleUpload = async () => {
    if (!file) return
    setIsUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/resume/upload', {
        method: 'POST',
        body: formData,
      })
      const result = await response.json()
      if (result.success) {
        setResumeText(result.data.text)
        setFilename(result.data.filename)
      } else {
        alert(result.error)
      }
    } catch (error) {
      console.error(error)
      alert('上传失败，请重试')
    } finally {
      setIsUploading(false)
    }
  }

  const handleEvaluate = async () => {
    if (!resumeText || !jdId) return
    setIsEvaluating(true)
    setEvalLogs([])

    try {
      const response = await fetch(`/api/evaluate?stream=true`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobDescriptionId: jdId,
          resumeText,
          mode: evaluationMode,
        }),
      })

      if (!response.body) return

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const text = line.replace('data: ', '').trim()
              if (!text) continue
              const json = JSON.parse(text)

              if (json.type === 'progress') {
                const nodeMap: Record<string, string> = {
                  analyzeJD: 'JD 深度结构化对标中...',
                  extractResume: '候选人简历实体提取中...',
                  scoreMatch: '六维匹配度严苛计算中...',
                  detectFraud: '简历水分与包装审计中...',
                  analysisGoldContent: '背景含金量深度分析中...',
                  generateRecommendation: '多维汇总与决策生成中...',
                }
                setEvalLogs((prev) => [...prev, { node: json.node, msg: nodeMap[json.node] || json.node }])
              } else if (json.type === 'final') {
                setEvalLogs((prev) => [...prev, { node: 'done', msg: '评估完成，正在跳转...' }])
                await new Promise((r) => setTimeout(r, 600))
                navigate(`/result/${json.result._id}`)
              }
            } catch (e) {
              console.error('Error parsing stream line:', e, line)
            }
          }
        }
      }
    } catch (error) {
      console.error(error)
      alert('评估失败')
    } finally {
      setIsEvaluating(false)
    }
  }

  return (
    <div className="space-y-8 pb-20">
      <div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">人才素质审计与评估</h2>
        <p className="text-slate-500 font-medium">第二步：上传/粘贴候选人履历，启动多维度深度能力建模</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-7xl mx-auto items-stretch">
        <motion.div
          layout
          className={`space-y-6 transition-all duration-500 ease-in-out ${
            isEvaluating ? 'lg:col-span-6' : 'lg:col-span-8'
          }`}
        >
          <AnimatePresence mode="wait">
            {!resumeText ? (
              <motion.div
                key="upload"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-6"
              >
                <div className="card-premium p-12 flex flex-col items-center justify-center border-2 border-dashed border-slate-200">
                  <div className="bg-primary-50 p-6 rounded-full mb-6 text-primary-500">
                    <Upload className="w-12 h-12" />
                  </div>
                  <h3 className="text-xl font-black text-slate-800 mb-2 tracking-tight">解析电子简历</h3>
                  <p className="text-slate-500 mb-8 text-center max-w-sm font-medium">
                    支持分析 PDF, DOCX 格式。AI 将自动识别职业属性并提取核心成果描述。
                  </p>

                  <div className="w-full flex flex-col items-center gap-4">
                    <input
                      type="file"
                      id="resume-upload"
                      className="hidden"
                      accept=".pdf,.docx"
                      onChange={handleFileChange}
                    />
                    <label
                      htmlFor="resume-upload"
                      className="btn-secondary w-full max-w-xs flex items-center justify-center gap-2 cursor-pointer font-bold"
                    >
                      <FileUp className="w-5 h-5" />
                      {file ? file.name : '选择文件'}
                    </label>

                    {file && !isUploading && (
                      <button
                        onClick={handleUpload}
                        className="btn-primary w-full max-w-xs font-bold py-3 rounded-xl shadow-lg shadow-primary-500/20 active:scale-95 transition-all"
                      >
                        上传并提取
                      </button>
                    )}

                    {isUploading && (
                      <div className="flex items-center gap-2 text-primary-600 font-bold animate-pulse">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        文本解析中...
                      </div>
                    )}
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-slate-200 border-dashed"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="bg-slate-50 px-6 text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">
                      OR MANUALLY PASTE
                    </span>
                  </div>
                </div>

                <div className="card-premium p-6 space-y-4">
                  <textarea
                    placeholder="在此粘贴候选人原始履历文本 (如从微信/邮箱复制)..."
                    className="w-full h-40 p-5 bg-white border-2 border-slate-100 rounded-2xl focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all outline-none text-sm text-slate-600 font-medium shadow-inner"
                    onChange={(e) => setResumeText(e.target.value)}
                  ></textarea>
                  <button
                    onClick={() => {
                      if (resumeText) setFilename('手动输入文本')
                    }}
                    disabled={!resumeText}
                    className="btn-secondary w-full flex items-center justify-center gap-2 disabled:opacity-50 py-3 font-bold rounded-xl"
                  >
                    <Brain className="w-5 h-5" /> 解析所贴文本
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="extracted"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card-premium h-full flex flex-col shadow-xl"
              >
                <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                  <div className="flex items-center gap-4">
                    <div className="bg-green-100 p-3 rounded-2xl">
                      <FileUp className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 text-lg tracking-tight">候选人数据加载就绪</h3>
                      <p className="text-sm text-slate-500 font-medium">{filename}</p>
                    </div>
                  </div>
                  {!isEvaluating && (
                    <button
                      onClick={() => setResumeText('')}
                      className="text-xs font-black text-slate-300 hover:text-red-500 transition-colors uppercase tracking-widest"
                    >
                      CLEAR & RESET
                    </button>
                  )}
                </div>

                <div className="p-8 flex-1 flex flex-col space-y-8">
                  <div className="bg-slate-50 rounded-2xl p-6 relative overflow-hidden group border border-slate-100">
                    <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                      <Brain className="w-32 h-32" />
                    </div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">
                      履历文本摘要
                    </h4>
                    <div className="text-sm text-slate-500 leading-relaxed max-h-60 overflow-y-auto pr-4 custom-scrollbar font-medium">
                      {resumeText}
                    </div>
                  </div>

                  <div className="bg-primary-50/30 rounded-3xl p-8 border-2 border-primary-50">
                    <div className="flex items-center gap-3 mb-6 text-primary-900">
                      <Brain className="w-6 h-6" />
                      <span className="font-black text-lg tracking-tight">准备启动专业能力对标审计</span>
                    </div>
                    <ul className="grid grid-cols-2 gap-4 mb-8">
                      <CheckItem text="多维度胜任力矩阵评分" />
                      <CheckItem text="履历合规性及真实性核验" />
                      <CheckItem text="职业路径价值建模与分析" />
                      <CheckItem text="组织适配度研判及建议" />
                    </ul>
                    <div className="flex bg-white/80 p-1.5 rounded-2xl border border-primary-100 mb-8 shadow-sm">
                      <button
                        onClick={() => setEvaluationMode('strict')}
                        className={`flex-1 py-2.5 text-xs font-black rounded-xl transition-all tracking-wider ${
                          evaluationMode === 'strict'
                            ? 'bg-primary-600 text-white shadow-lg'
                            : 'text-primary-600 hover:bg-primary-50'
                        }`}
                      >
                        严格模式 (ADVERSARIAL)
                      </button>
                      <button
                        onClick={() => setEvaluationMode('relaxed')}
                        className={`flex-1 py-2.5 text-xs font-black rounded-xl transition-all tracking-wider ${
                          evaluationMode === 'relaxed'
                            ? 'bg-primary-600 text-white shadow-lg'
                            : 'text-primary-600 hover:bg-primary-50'
                        }`}
                      >
                        均衡模式 (NEUTRAL)
                      </button>
                    </div>

                    <button
                      onClick={handleEvaluate}
                      disabled={isEvaluating}
                      className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl active:scale-95 disabled:opacity-50"
                    >
                      {isEvaluating ? (
                        <>
                          <Loader2 className="w-6 h-6 animate-spin" />
                          深度评估任务执行中...
                        </>
                      ) : (
                        <>
                          执行多维能力对标评估 <ArrowRight className="w-6 h-6" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Sidebar: Agent Console - Always Visible */}
        <motion.div
          layout
          className={`transition-all duration-500 ease-in-out h-[600px] lg:h-auto ${
            isEvaluating ? 'lg:col-span-6' : 'lg:col-span-4'
          }`}
        >
          <div className="card-premium h-full bg-[#0F172A] border-slate-800 shadow-2xl overflow-hidden flex flex-col ring-1 ring-white/10">
            <div className="p-4 bg-slate-800/50 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-[#27C93F]"></div>
                </div>
                <span className="text-[10px] text-slate-400 font-mono ml-3 uppercase tracking-[0.2em] font-black">
                  Intelligence Terminal v2.0
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className={`w-1.5 h-1.5 rounded-full ${isEvaluating ? 'bg-green-500 animate-pulse' : 'bg-slate-600'}`}
                ></div>
                <span className="text-[10px] text-slate-500 font-mono uppercase font-black">
                  {isEvaluating ? 'RUNNING' : 'STANDBY'}
                </span>
              </div>
            </div>
            <div className="p-8 font-mono text-sm space-y-5 flex-1 overflow-y-auto custom-scrollbar bg-gradient-to-b from-slate-900/50 to-transparent">
              {evalLogs.length === 0 && !isEvaluating && (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-30">
                  <Brain className="w-12 h-12 text-slate-600" />
                  <div>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">
                      Awaiting Agent Session
                    </p>
                    <p className="text-slate-600 text-[10px] mt-1">请上传候选人履历以启动评估任务</p>
                  </div>
                </div>
              )}

              {evalLogs.map((log, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex gap-4 group"
                >
                  <div className="w-5 h-5 rounded-full bg-primary-500/10 flex items-center justify-center shrink-0 mt-0.5 border border-primary-500/20">
                    <span className="text-primary-500 text-[10px] font-black">✓</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-primary-400 text-[10px] font-black uppercase tracking-widest bg-primary-500/5 px-2 py-0.5 rounded border border-primary-400/20">
                      {log.node}
                    </span>
                    <p className="text-slate-300 font-medium leading-relaxed">{log.msg}</p>
                  </div>
                </motion.div>
              ))}

              {isEvaluating && (
                <div className="flex gap-4">
                  <div className="w-5 h-5 rounded-full bg-primary-500/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Loader2 className="w-3 h-3 text-primary-400 animate-spin" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest animate-pulse italic">
                      SYSTEM_PROMPT_EXEC
                    </span>
                    <p className="text-slate-500 italic text-xs">正在执行跨维度逻辑审计，计算模型响应中...</p>
                  </div>
                </div>
              )}
            </div>
            <div className="p-4 bg-black/40 border-t border-white/5 backdrop-blur-sm">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest font-black">
                <span className="text-slate-600">Kernel Security Status: SECURE</span>
                <span className="text-primary-500/50">Ready to Deploy</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

const CheckItem = ({ text }: { text: string }) => (
  <li className="flex items-center gap-2 text-xs text-primary-600 font-medium">
    <div className="w-1.5 h-1.5 rounded-full bg-primary-400"></div>
    {text}
  </li>
)

export default ResumeUploadPage
