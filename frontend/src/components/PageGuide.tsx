import { useState, useEffect } from 'react'
import { Collapse } from 'antd'
import { CaretRightOutlined } from '@ant-design/icons'

interface Step {
  number: number
  label: string
  description: string
}

interface PageGuideProps {
  pageKey: string
  title: string
  description: string
  steps: Step[]
}

const PageGuide = ({ pageKey, title, description, steps }: PageGuideProps) => {
  const storageKey = `page_guide_${pageKey}_collapsed`
  const [activeKey, setActiveKey] = useState<string[]>(() => {
    const stored = localStorage.getItem(storageKey)
    if (stored === 'true') return []
    return ['guide']
  })

  useEffect(() => {
    localStorage.setItem(storageKey, String(activeKey.length === 0))
  }, [activeKey, storageKey])

  return (
    <div style={{ marginBottom: 20 }}>
      <Collapse
        activeKey={activeKey}
        onChange={(keys) => setActiveKey(Array.isArray(keys) ? keys as string[] : [])}
        expandIcon={({ isActive }) => (
          <CaretRightOutlined
            rotate={isActive ? 90 : 0}
            style={{ fontSize: 12, color: 'var(--neutral-400)' }}
          />
        )}
        style={{
          background: '#fff',
          border: '1px solid var(--neutral-200)',
          borderRadius: 8,
        }}
        items={[
          {
            key: 'guide',
            label: (
              <span style={{
                fontSize: '0.85rem',
                color: 'var(--neutral-600)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}>
                <span style={{
                  background: 'var(--primary-50)',
                  color: 'var(--primary-600)',
                  padding: '1px 8px',
                  borderRadius: 4,
                  fontSize: '0.7rem',
                  fontWeight: 600,
                }}>
                  帮助
                </span>
                如何使用此页面 — {title}
              </span>
            ),
            children: (
              <div>
                <p style={{
                  color: 'var(--neutral-600)',
                  fontSize: '0.85rem',
                  lineHeight: 1.65,
                  marginBottom: 16,
                }}>
                  {description}
                </p>

                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  {steps.map((step) => (
                    <div
                      key={step.number}
                      style={{
                        flex: '1 1 200px',
                        minWidth: 180,
                        padding: '14px 16px',
                        background: 'var(--neutral-50)',
                        borderRadius: 8,
                        border: '1px solid var(--neutral-200)',
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        marginBottom: 8,
                      }}>
                        <span style={{
                          width: 24,
                          height: 24,
                          borderRadius: 6,
                          background: 'var(--primary-600)',
                          color: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          flexShrink: 0,
                        }}>
                          {step.number}
                        </span>
                        <span style={{
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          color: 'var(--neutral-700)',
                        }}>
                          {step.label}
                        </span>
                      </div>
                      <p style={{
                        fontSize: '0.78rem',
                        color: 'var(--neutral-500)',
                        margin: 0,
                        lineHeight: 1.5,
                        paddingLeft: 34,
                      }}>
                        {step.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ),
            style: {
              border: 'none',
            },
          },
        ]}
      />
    </div>
  )
}

export default PageGuide
