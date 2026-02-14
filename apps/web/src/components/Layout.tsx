import React, { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, History, Building2, LayoutDashboard, BrainCircuit, Briefcase } from 'lucide-react'
import { clsx } from 'clsx'

interface LayoutProps {
  children: ReactNode
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation()

  const navItems = [
    { name: '岗位列表', path: '/', icon: Briefcase },
    { name: '历史记录', path: '/history', icon: History },
    // { name: '公司管理', path: '/companies', icon: Building2 },
    // { name: '数据看板', path: '/stats', icon: LayoutDashboard },
  ]

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col fixed h-full z-10">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-primary-500 p-2 rounded-lg">
            <BrainCircuit className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
            人才评分指北
          </h1>
        </div>

        <nav className="flex-1 px-4 py-2 space-y-1">
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))
            return (
              <Link
                key={item.path}
                to={item.path}
                className={clsx(
                  'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group',
                  isActive
                    ? 'bg-primary-50 text-primary-600 font-semibold'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900',
                )}
              >
                <item.icon
                  className={clsx(
                    'w-5 h-5',
                    isActive ? 'text-primary-500' : 'text-slate-400 group-hover:text-slate-600',
                  )}
                />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-2">企业版功能</p>
            <button className="w-full bg-slate-900 text-white text-sm font-medium py-2 rounded-lg hover:bg-slate-800 transition-colors">
              解锁批量评判
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>

      {/* Footer / Legal */}
      <footer className="fixed bottom-0 right-0 p-4 pointer-events-none">
        <p className="text-[10px] text-slate-400 bg-white/50 backdrop-blur px-2 py-1 rounded shadow-sm border border-slate-100">
          * 以上结论由 AI 提供，仅供辅助参考
        </p>
      </footer>
    </div>
  )
}

export default Layout
