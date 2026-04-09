import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BarChart2, ArrowLeftRight, Shield } from 'lucide-react'

const tabs = [
  { path: '/analytics', label: 'Analytics', Icon: BarChart2 },
  { path: '/transactions', label: 'Txns', Icon: ArrowLeftRight },
  { path: '/multisig', label: 'Vault', Icon: Shield },
]

export default function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <div className="bg-vault-card border-t border-vault-border safe-bottom">
      <div className="flex items-stretch">
        {tabs.map(({ path, label, Icon }) => {
          const active = location.pathname === path
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 transition-all duration-200 ${
                active
                  ? 'text-vault-yellow'
                  : 'text-vault-text hover:text-vault-dim'
              }`}
            >
              <Icon
                size={20}
                strokeWidth={active ? 2 : 1.5}
                className={active ? 'drop-shadow-[0_0_6px_rgba(252,163,17,0.6)]' : ''}
              />
              <span
                className={`text-[10px] tracking-wider uppercase font-medium ${
                  active ? 'text-vault-yellow' : ''
                }`}
              >
                {label}
              </span>
              {active && (
                <div className="absolute bottom-0 w-8 h-0.5 bg-vault-yellow rounded-full opacity-80" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
