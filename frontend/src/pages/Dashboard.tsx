import { useEffect, useState } from 'react'
import { Card, Col, Row, Statistic, Spin } from 'antd'
import {
  FileTextOutlined,
  ClockCircleOutlined,
  SafetyOutlined,
  SwapOutlined,
} from '@ant-design/icons'
import { listInvoices } from '../api/invoice'
import { listContracts } from '../api/contract'
import PageGuide from '../components/PageGuide'
import HelpTip from '../components/HelpTip'

const stats = [
  { key: 'total', icon: <FileTextOutlined />, label: '发票总数', color: '#4c6ef5', tip: '显示所有状态下的发票总数，包括待审核、待审批、已批准和已拒绝' },
  { key: 'pending', icon: <ClockCircleOutlined />, label: '待审批', color: '#f59e0b', tip: '当前等待审批的发票数量，需要财务或主管人员操作' },
  { key: 'contracts', icon: <SafetyOutlined />, label: '合同审核', color: '#0891b2', tip: '上传的合同文档数量，包含待审核和已完成风险评分的合同' },
  { key: 'reconcile', icon: <SwapOutlined />, label: '对账任务', color: '#059669', tip: '待处理或已完成的财务对账任务总数' },
]

const Dashboard = () => {
  const [loading, setLoading] = useState(true)
  const [counts, setCounts] = useState<Record<string, number>>({
    total: 0, pending: 0, contracts: 0, reconcile: 0,
  })

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    setLoading(true)
    try {
      const [invoiceRes, pendingRes, contractRes] = await Promise.allSettled([
        listInvoices({ page_size: 1 }),
        listInvoices({ status: 'pending_approval', page_size: 1 }),
        listContracts(),
      ])
      setCounts({
        total: invoiceRes.status === 'fulfilled' ? invoiceRes.value.total : 0,
        pending: pendingRes.status === 'fulfilled' ? pendingRes.value.total : 0,
        contracts: contractRes.status === 'fulfilled' ? contractRes.value.total : 0,
        reconcile: 0,
      })
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />

  return (
    <div>
      <PageGuide
        pageKey="dashboard"
        title="运营概览"
        description="仪表盘提供各模块的汇总统计数据，帮助您快速了解系统的整体运营状况。点击快捷操作可直接跳转到对应模块开始工作。"
        steps={[
          { number: 1, label: '查看统计', description: '顶部展示发票、合同、对账的关键指标' },
          { number: 2, label: '快捷操作', description: '通过快捷模块进入发票、合同或对账流程' },
          { number: 3, label: '系统状态', description: '右下角查看各 AI 服务的运行状态' },
        ]}
      />

      <div className="color-block">
        <Row gutter={[24, 16]} align="middle">
          <Col xs={24} md={14}>
            <h1 style={{ fontSize: '1.85rem', color: '#fff', marginBottom: 8, fontFamily: 'Georgia, serif' }}>
              运营概览
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.75)', margin: 0, fontSize: '0.9rem' }}>
              实时追踪发票、合同及对账状态
            </p>
          </Col>
          <Col xs={24} md={10} style={{ textAlign: 'right' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'rgba(255,255,255,0.12)',
              borderRadius: 8,
              padding: '10px 20px',
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: '#fff', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <FileTextOutlined style={{ color: '#4c6ef5', fontSize: 16 }} />
              </div>
              <div>
                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.75rem' }}>总记录数</div>
                <div style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.1 }}>
                  {counts.total + counts.contracts}
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </div>

      <Row gutter={[20, 16]} style={{ marginBottom: 32 }}>
        {stats.map((s, idx) => {
          const isLarge = idx === 0
          return (
            <Col xs={12} md={isLarge ? 12 : 4} key={s.key}>
              <Card
                hoverable
                style={{
                  borderRadius: isLarge ? 10 : 6,
                  borderLeft: `3px solid ${s.color}`,
                  boxShadow: isLarge
                    ? '0 1px 8px rgba(0,0,0,0.06)'
                    : 'none',
                  transition: 'transform 150ms ease',
                }}
                className={isLarge ? 'stat-large' : 'stat-small'}
              >
                <Statistic
                  title={
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ color: s.color }}>{s.icon}</span>
                      {s.label}
                      <HelpTip title={s.tip} />
                    </span>
                  }
                  value={counts[s.key]}
                  valueStyle={{
                    color: s.color,
                    fontSize: isLarge ? '2.2rem' : '1.6rem',
                    fontWeight: 700,
                  }}
                />
              </Card>
            </Col>
          )
        })}
      </Row>

      <Row gutter={[20, 16]}>
        <Col xs={24} md={16}>
          <Card
            style={{
              background: 'var(--neutral-50)',
              border: '1px solid var(--neutral-200)',
              borderRadius: 8,
              boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
            }}
          >
            <h3 style={{ fontFamily: 'Georgia, serif', marginBottom: 12 }}>
              快捷操作
            </h3>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {['上传发票', '新建合同审查', '执行对账', '生成报表'].map((label, i) => (
                <div
                  key={i}
                  style={{
                    padding: '14px 22px',
                    background: '#fff',
                    borderRadius: 8,
                    border: '1px solid var(--neutral-200)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    color: 'var(--neutral-700)',
                    transition: 'all 150ms ease',
                  }}
                  onMouseEnter={(e) => {
                    (e.target as HTMLElement).style.borderColor = 'var(--primary-400)'
                    ;(e.target as HTMLElement).style.color = 'var(--primary-600)'
                    ;(e.target as HTMLElement).style.transform = 'scale(0.98)'
                  }}
                  onMouseLeave={(e) => {
                    (e.target as HTMLElement).style.borderColor = 'var(--neutral-200)'
                    ;(e.target as HTMLElement).style.color = 'var(--neutral-700)'
                    ;(e.target as HTMLElement).style.transform = 'scale(1)'
                  }}
                >
                  {label}
                </div>
              ))}
            </div>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card
            style={{
              background: 'linear-gradient(135deg, var(--primary-700), var(--primary-500))',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              boxShadow: '0 2px 12px rgba(76, 110, 245, 0.3)',
            }}
          >
            <div style={{ fontSize: '0.75rem', opacity: 0.8, marginBottom: 4 }}>系统状态</div>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              marginBottom: 12,
            }}>
              <div style={{
                width: 8, height: 8, borderRadius: '50%',
                background: '#34d399',
                boxShadow: '0 0 6px rgba(52,211,153,0.6)',
              }} />
              <span style={{ fontWeight: 600 }}>所有服务正常运行</span>
            </div>
            <div style={{ fontSize: '0.8rem', opacity: 0.75, lineHeight: 1.5 }}>
              OCR 识别 · 风险分析 · 对账引擎 · AI 助手
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard
