import type { ReactNode } from 'react'
import { Tooltip } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'

interface HelpTipProps {
  title: ReactNode
  children?: ReactNode
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight' | 'leftTop' | 'leftBottom' | 'rightTop' | 'rightBottom'
}

const HelpTip = ({ title, children, placement = 'top' }: HelpTipProps) => {
  return (
    <Tooltip title={title} placement={placement}>
      {children ? (
        <span style={{ cursor: 'help', borderBottom: '1px dotted var(--neutral-400)' }}>
          {children}
        </span>
      ) : (
        <QuestionCircleOutlined
          style={{
            color: 'var(--neutral-400)',
            cursor: 'help',
            fontSize: 14,
            marginLeft: 4,
          }}
        />
      )}
    </Tooltip>
  )
}

export default HelpTip
