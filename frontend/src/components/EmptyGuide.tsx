import type { ReactNode } from 'react'
import { Button } from 'antd'
import { ArrowRightOutlined, InfoCircleOutlined } from '@ant-design/icons'

interface EmptyGuideProps {
  icon?: ReactNode
  title: string
  description: string
  quickStartLabel: string
  quickStartAction: () => void
  learnMoreLabel?: string
  learnMoreAction?: () => void
}

const EmptyGuide = ({
  icon,
  title,
  description,
  quickStartLabel,
  quickStartAction,
  learnMoreLabel,
  learnMoreAction,
}: EmptyGuideProps) => {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '60px 32px',
        maxWidth: 460,
        margin: '0 auto',
      }}
    >
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: 20,
          background: 'var(--primary-50)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px',
          boxShadow: '0 2px 12px rgba(76,110,245,0.08)',
        }}
      >
        {icon || (
          <div style={{
            fontSize: 28,
            color: 'var(--primary-500)',
            fontFamily: 'Georgia, serif',
            fontWeight: 700,
            lineHeight: 1,
          }}>
            ?
          </div>
        )}
      </div>

      <h3
        style={{
          fontFamily: 'Georgia, serif',
          fontSize: '1.1rem',
          color: 'var(--neutral-800)',
          marginBottom: 10,
        }}
      >
        {title}
      </h3>

      <p
        style={{
          color: 'var(--neutral-500)',
          fontSize: '0.85rem',
          lineHeight: 1.65,
          marginBottom: 24,
        }}
      >
        {description}
      </p>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Button
          type="primary"
          icon={<ArrowRightOutlined />}
          onClick={quickStartAction}
          style={{ borderRadius: 10 }}
        >
          {quickStartLabel}
        </Button>

        {learnMoreLabel && learnMoreAction && (
          <Button
            type="default"
            icon={<InfoCircleOutlined />}
            onClick={learnMoreAction}
            style={{ borderRadius: 4 }}
          >
            {learnMoreLabel}
          </Button>
        )}
      </div>
    </div>
  )
}

export default EmptyGuide
