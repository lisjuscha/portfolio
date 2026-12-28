import { LayoutDashboard, TrendingUp, FileText, Wallet, MoreHorizontal } from 'lucide-react'

export type Tab = 'dashboard' | 'anlagen' | 'vertraege' | 'budget' | 'mehr'

const TABS: { id: Tab; icon: typeof LayoutDashboard; label: string }[] = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'anlagen', icon: TrendingUp, label: 'Anlagen' },
  { id: 'vertraege', icon: FileText, label: 'Verträge' },
  { id: 'budget', icon: Wallet, label: 'Budget' },
  { id: 'mehr', icon: MoreHorizontal, label: 'Mehr' },
]

interface Props {
  active: Tab
  onChange: (tab: Tab) => void
}

export function BottomNav({ active, onChange }: Props) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 pointer-events-none"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 8px)' }}
    >
      {/* Liquid-glass floating bar: translucent surface + backdrop blur. */}
      <div className="pointer-events-auto mx-3 flex rounded-[22px] border border-white/50 dark:border-white/10 bg-white/70 dark:bg-[#1c1c1e]/60 shadow-lg shadow-black/10 backdrop-blur-xl backdrop-saturate-150">
        {TABS.map(tab => {
          const Icon = tab.icon
          const isActive = tab.id === active
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-[9px] font-medium transition-colors ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 dark:text-[#8e8e93]'
              }`}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
              {tab.label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
