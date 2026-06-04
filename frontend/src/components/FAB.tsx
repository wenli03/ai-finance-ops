import { useState } from 'react'
import {
  PlusOutlined,
} from '@ant-design/icons'

interface FABAction {
  key: string
  label: string
  icon: React.ReactNode
  shortcut: string
  onClick: () => void
}

interface FABProps {
  actions: FABAction[]
}

const FAB = ({ actions }: FABProps) => {
  const [expanded, setExpanded] = useState(false)
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 32,
        right: 32,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column-reverse',
        alignItems: 'flex-end',
        gap: 10,
      }}
      onMouseLeave={() => {
        setExpanded(false)
        setHoveredKey(null)
      }}
    >
      {expanded &&
        actions.map((action, idx) => (
          <div
            key={action.key}
            onClick={() => {
              action.onClick()
              setExpanded(false)
            }}
            onMouseEnter={() => setHoveredKey(action.key)}
            onMouseLeave={() => setHoveredKey(null)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: hoveredKey === action.key ? 'var(--primary-600)' : '#fff',
              color: hoveredKey === action.key ? '#fff' : 'var(--neutral-700)',
              padding: '10px 16px',
              borderRadius: 8,
              cursor: 'pointer',
              boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
              transition: 'all 150ms ease',
              transform: hoveredKey === action.key ? 'translateX(-4px)' : 'none',
              animation: `fabSlideIn 200ms ${idx * 50}ms ease both`,
              fontSize: '0.85rem',
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{
              fontSize: '0.65rem',
              color: hoveredKey === action.key ? 'rgba(255,255,255,0.6)' : 'var(--neutral-400)',
              background: hoveredKey === action.key ? 'rgba(255,255,255,0.15)' : 'var(--neutral-100)',
              padding: '1px 6px',
              borderRadius: 3,
              fontFamily: 'monospace',
            }}>
              {action.shortcut}
            </span>
            <span>{action.label}</span>
            <span style={{ fontSize: 16 }}>
              {action.icon}
            </span>
          </div>
        ))
      }

      <style>{`
        @keyframes fabSlideIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div
        onClick={() => setExpanded(!expanded)}
        style={{
          width: 50,
          height: 50,
          borderRadius: 14,
          background: expanded ? 'var(--neutral-700)' : 'var(--primary-600)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(76,110,245,0.35)',
          transition: 'all 180ms ease',
          transform: expanded ? 'rotate(45deg)' : 'rotate(0deg)',
          fontSize: 22,
        }}
      >
        <PlusOutlined />
      </div>
    </div>
  )
}

export type { FABAction }
export default FAB
