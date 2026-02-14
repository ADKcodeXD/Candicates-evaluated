import { clsx } from 'clsx'
import React, { useState } from 'react'
import { ShieldAlert, CheckCircle2, AlertCircle, FileText } from 'lucide-react'
import { motion } from 'framer-motion'

interface ConsentPageProps {
  onConsent: () => void
}

const ConsentPage: React.FC<ConsentPageProps> = ({ onConsent }) => {
  const [checked, setChecked] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-xl w-full card-premium p-8 md:p-10"
      >
        <div className="flex items-center gap-4 mb-8">
          <div className="bg-amber-100 p-3 rounded-2xl">
            <ShieldAlert className="w-8 h-8 text-amber-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">使用协议与免责声明</h1>
            <p className="text-sm text-slate-500">在开始使用 AI 候选人评分系统前，请阅读以下内容</p>
          </div>
        </div>

        <div className="space-y-6 overflow-y-auto max-h-[60vh] pr-4 custom-scrollbar">
          <section>
            <h2 className="flex items-center gap-2 font-semibold text-slate-800 mb-2">
              <CheckCircle2 className="w-4 h-4 text-primary-500" />
              个人信息保密同意
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              本系统将处理您上传的候选人简历及岗位描述信息。我们承诺仅将此类信息用于为您生成评估报告。请确保您在上传个人信息前已获得相关候选人的授权。
            </p>
          </section>

          <section>
            <h2 className="flex items-center gap-2 font-semibold text-slate-800 mb-2">
              <AlertCircle className="w-4 h-4 text-primary-500" />
              LLM 模型不可控告知
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              本系统采用大语言模型（LLM）进行分析。模型输出可能存在偶然性、不准确性或偏见。所有的评分、含金量判断、虚假度分析结果均基于概率生成，仅供辅助参考，不应作为录用或淘汰的唯一决策依据。
            </p>
          </section>

          <section>
            <h2 className="flex items-center gap-2 font-semibold text-slate-800 mb-2">
              <FileText className="w-4 h-4 text-primary-500" />
              高风险提示
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              人事决策属于敏感风险领域。本 App 提供的任何 AI
              建议（包括"是否推进"等）不代表专业的人事建议。用户需自行承担因使用本系统输出而产生的一切后果。
            </p>
          </section>
        </div>

        <div className="mt-10 border-t border-slate-100 pt-8">
          <label className="flex items-start gap-4 cursor-pointer group mb-6">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="mt-1.5 w-5 h-5 rounded border-slate-300 text-primary-500 focus:ring-primary-500"
            />
            <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors leading-relaxed">
              我已阅读并完全理解上述《个人信息保密同意书》及《免责声明》，同意系统处理相关信息并自行承担决策风险。
            </span>
          </label>

          <button
            onClick={onConsent}
            disabled={!checked}
            className={clsx(
              'w-full py-4 rounded-xl font-bold transition-all duration-300 shadow-md flex items-center justify-center gap-2',
              checked
                ? 'bg-slate-900 text-white hover:bg-slate-800 active:scale-[0.98]'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed',
            )}
          >
            开始使用
          </button>
        </div>
      </motion.div>

      <p className="mt-8 text-xs text-slate-400">Candidate Evaluation Assistant v1.0.0</p>
    </div>
  )
}

export default ConsentPage
