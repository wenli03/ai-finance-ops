import { Tour } from 'antd'
import type { TourProps } from 'antd'
import {
  DashboardOutlined,
  FileTextOutlined,
  DollarOutlined,
  SafetyOutlined,
  RobotOutlined,
} from '@ant-design/icons'

const ONBOARDING_KEY = 'ai_finance_ops_onboarded'

const steps: TourProps['steps'] = [
  {
    title: '仪表盘概览',
    description: '这里是运营总览页面，实时查看发票、合同和对账的核心数据。四个统计卡片展示关键指标，快捷操作区可快速开始工作。',
    cover: (
      <div style={{
        background: 'linear-gradient(135deg, #4c6ef5, #748ffc)',
        padding: '24px 32px',
        borderRadius: '8px 8px 0 0',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}>
        <DashboardOutlined style={{ fontSize: 28, color: '#fff' }} />
        <span style={{ color: '#fff', fontSize: '1rem', fontFamily: 'Georgia, serif' }}>
          仪表盘
        </span>
      </div>
    ),
    target: () => document.querySelector('.ant-pro-layout-content') as HTMLElement,
    placement: 'bottom',
  },
  {
    title: '发票报销',
    description: '上传发票 PDF 或图片 → AI 自动提取关键字段 → 确认修正 → 提交审批。支持批量上传和状态追踪，整个报销流程自动化处理。',
    cover: (
      <div style={{
        background: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
        padding: '24px 32px',
        borderRadius: '8px 8px 0 0',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}>
        <FileTextOutlined style={{ fontSize: 28, color: '#fff' }} />
        <span style={{ color: '#fff', fontSize: '1rem', fontFamily: 'Georgia, serif' }}>
          发票管理
        </span>
      </div>
    ),
    target: () => {
      const items = document.querySelectorAll('.ant-menu-item')
      for (const el of items) {
        if (el.textContent?.includes('发票')) return el as HTMLElement
      }
      return document.body
    },
    placement: 'right',
  },
  {
    title: '财务对账',
    description: '上传银行流水 / 内部账本 CSV → AI 智能匹配交易记录 → 查看对账报告。自动识别匹配项、差异项和异常数据。',
    cover: (
      <div style={{
        background: 'linear-gradient(135deg, #059669, #34d399)',
        padding: '24px 32px',
        borderRadius: '8px 8px 0 0',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}>
        <DollarOutlined style={{ fontSize: 28, color: '#fff' }} />
        <span style={{ color: '#fff', fontSize: '1rem', fontFamily: 'Georgia, serif' }}>
          财务管理
        </span>
      </div>
    ),
    target: () => {
      const items = document.querySelectorAll('.ant-menu-item')
      for (const el of items) {
        if (el.textContent?.includes('财务')) return el as HTMLElement
      }
      return document.body
    },
    placement: 'right',
  },
  {
    title: '合同审批',
    description: '上传合同文档 → AI 提取条款并评估风险评分 → 自动路由审批。风险 <3 自动通过，3-7 需主管审核，≥7 需法务审查。',
    cover: (
      <div style={{
        background: 'linear-gradient(135deg, #0891b2, #22d3ee)',
        padding: '24px 32px',
        borderRadius: '8px 8px 0 0',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}>
        <SafetyOutlined style={{ fontSize: 28, color: '#fff' }} />
        <span style={{ color: '#fff', fontSize: '1rem', fontFamily: 'Georgia, serif' }}>
          合同管理
        </span>
      </div>
    ),
    target: () => {
      const items = document.querySelectorAll('.ant-menu-item')
      for (const el of items) {
        if (el.textContent?.includes('合同')) return el as HTMLElement
      }
      return document.body
    },
    placement: 'right',
  },
  {
    title: 'AI 助手',
    description: '与 AI 对话完成各种任务 — 查询发票状态、审批待办、提交报销、获取合同风险分析。自然语言交互，无需菜单操作。',
    cover: (
      <div style={{
        background: 'linear-gradient(135deg, #6366f1, #a78bfa)',
        padding: '24px 32px',
        borderRadius: '8px 8px 0 0',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}>
        <RobotOutlined style={{ fontSize: 28, color: '#fff' }} />
        <span style={{ color: '#fff', fontSize: '1rem', fontFamily: 'Georgia, serif' }}>
          AI 助手
        </span>
      </div>
    ),
    target: () => {
      const items = document.querySelectorAll('.ant-menu-item')
      for (const el of items) {
        if (el.textContent?.includes('AI')) return el as HTMLElement
      }
      return document.body
    },
    placement: 'right',
  },
]

interface OnboardingTourProps {
  open: boolean
  onClose: () => void
}

const OnboardingTour = ({ open, onClose }: OnboardingTourProps) => {
  const handleClose = () => {
    localStorage.setItem(ONBOARDING_KEY, 'true')
    onClose()
  }

  return (
    <Tour
      open={open}
      onClose={handleClose}
      steps={steps}
      type="default"
      mask={{
        style: {
          boxShadow: 'inset 0 0 15px rgba(76,110,245,0.15)',
        },
        color: 'rgba(0,0,0,0.45)',
      }}
      indicatorsRender={(current, total) => (
        <span style={{ fontSize: '0.8rem', color: 'var(--neutral-500)' }}>
          {current + 1} / {total}
        </span>
      )}
    />
  )
}

export { ONBOARDING_KEY }
export default OnboardingTour
