import { Button } from 'antd'
import {
  DashboardOutlined,
  FileTextOutlined,
  DollarOutlined,
  SafetyOutlined,
  RobotOutlined,
  ArrowRightOutlined,
  ThunderboltOutlined,
  CheckCircleOutlined,
  SwapOutlined,
} from '@ant-design/icons'

const features = [
  {
    icon: <FileTextOutlined style={{ fontSize: 24 }} />,
    title: '发票报销',
    description: '上传发票 PDF 或图片，AI 自动识别并提取关键字段。支持批量处理、智能纠错和一键提交审批。',
    color: '#f59e0b',
    bg: '#fffbeb',
    border: '#fcd34d',
  },
  {
    icon: <DollarOutlined style={{ fontSize: 24 }} />,
    title: '财务对账',
    description: '上传银行流水与内部账本，AI 引擎自动匹配交易。差异项高亮标注，生成可视化对账报告。',
    color: '#059669',
    bg: '#ecfdf5',
    border: '#a7f3d0',
  },
  {
    icon: <SafetyOutlined style={{ fontSize: 24 }} />,
    title: '合同审批',
    description: '上传合同文档，AI 解析条款并生成风险评分。低风险自动通过，高风险自动升级法务审核。',
    color: '#0891b2',
    bg: '#ecfeff',
    border: '#67e8f9',
  },
  {
    icon: <RobotOutlined style={{ fontSize: 24 }} />,
    title: 'AI 助手',
    description: '自然语言交互的智能助手，查询状态、审批任务、提交报销、分析数据，一句话完成。',
    color: '#6366f1',
    bg: '#eef2ff',
    border: '#c7d2fe',
  },
]

const highlights = [
  { icon: <ThunderboltOutlined />, text: 'AI 驱动的 OCR 识别，秒级提取发票信息' },
  { icon: <CheckCircleOutlined />, text: '智能规则引擎，合同风险自动评级分流' },
  { icon: <SwapOutlined />, text: '多源对账引擎，银行流水与内部账本秒级匹配' },
]

interface WelcomeProps {
  onStart: () => void
}

const Welcome = ({ onStart }: WelcomeProps) => {
  return (
    <div style={{ margin: '-24px', minHeight: '100vh' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          minHeight: '70vh',
        }}
      >
        <div
          style={{
            flex: '1 1 60%',
            minWidth: 320,
            padding: '80px 56px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div style={{ maxWidth: 540 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: 'var(--primary-50)',
                border: '1px solid var(--primary-200)',
                padding: '5px 14px',
                borderRadius: 20,
                fontSize: '0.78rem',
                color: 'var(--primary-600)',
                fontWeight: 500,
                marginBottom: 24,
              }}
            >
              <ThunderboltOutlined style={{ fontSize: 14 }} />
              AI 驱动的智能财务运营平台
            </div>

            <h1
              style={{
                fontFamily: 'Georgia, serif',
                fontSize: '2.6rem',
                lineHeight: 1.15,
                color: 'var(--neutral-900)',
                marginBottom: 16,
                letterSpacing: '-0.01em',
              }}
            >
              企业财务运营
              <br />
              <span style={{ color: 'var(--primary-600)' }}>智能自动化</span> 平台
            </h1>

            <p
              style={{
                fontSize: '1rem',
                color: 'var(--neutral-500)',
                lineHeight: 1.7,
                marginBottom: 36,
                maxWidth: 480,
              }}
            >
              AI Finance Ops 整合发票报销、财务对账、合同审批与 AI 助手四大模块，
              通过人工智能实现财务运营全流程的自动化与智能化。
            </p>

            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <Button
                type="primary"
                size="large"
                icon={<ArrowRightOutlined />}
                onClick={onStart}
                style={{
                  borderRadius: 12,
                  padding: '0 32px',
                  height: 48,
                  fontSize: '0.95rem',
                  fontWeight: 600,
                }}
              >
                开始使用
              </Button>
              <Button
                size="large"
                style={{
                  borderRadius: 4,
                  padding: '0 24px',
                  height: 48,
                  fontSize: '0.9rem',
                  color: 'var(--neutral-600)',
                }}
                onClick={onStart}
              >
                查看演示
              </Button>
            </div>

            <div style={{
              display: 'flex',
              gap: 16,
              marginTop: 40,
              flexWrap: 'wrap',
            }}>
              {highlights.map((h, i) => (
                <div key={i} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.82rem',
                  color: 'var(--neutral-600)',
                }}>
                  <span style={{ color: 'var(--primary-500)', fontSize: 16 }}>
                    {h.icon}
                  </span>
                  <span>{h.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          style={{
            flex: '1 1 40%',
            minWidth: 280,
            background: 'var(--primary-700)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '60px 40px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{
            position: 'absolute',
            top: '15%',
            right: '-8%',
            width: 260,
            height: 260,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.04)',
          }} />
          <div style={{
            position: 'absolute',
            bottom: '10%',
            left: '-5%',
            width: 200,
            height: 200,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.03)',
          }} />
          <div style={{
            position: 'absolute',
            top: '40%',
            left: '30%',
            width: 120,
            height: 120,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.05)',
          }} />

          <div style={{ width: '100%', maxWidth: 320 }}>
            <div style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 10,
              marginBottom: 32,
            }}>
              <DashboardOutlined style={{ fontSize: 22, color: 'rgba(255,255,255,0.9)' }} />
              <span style={{
                fontFamily: 'Georgia, serif',
                fontSize: '1.3rem',
                color: '#fff',
              }}>
                AI Finance Ops
              </span>
            </div>

            {[
              { label: '发票识别准确率', value: '99.7%' },
              { label: '对账处理速度', value: '< 3 秒' },
              { label: '合同风险覆盖率', value: '100%' },
            ].map((stat, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px 0',
                  borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.1)' : 'none',
                }}
              >
                <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem' }}>
                  {stat.label}
                </span>
                <span style={{
                  color: '#fff',
                  fontFamily: 'Georgia, serif',
                  fontSize: '1.3rem',
                  fontWeight: 700,
                }}>
                  {stat.value}
                </span>
              </div>
            ))}

            <div style={{
              marginTop: 32,
              background: 'rgba(255,255,255,0.08)',
              borderRadius: 10,
              padding: '16px 20px',
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 8,
              }}>
                <div style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#34d399',
                  boxShadow: '0 0 8px rgba(52,211,153,0.5)',
                }} />
                <span style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 500 }}>
                  所有服务正常运行
                </span>
              </div>
              <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem' }}>
                OCR · 风险分析 · 对账引擎 · AI 对话
              </span>
            </div>
          </div>
        </div>
      </div>

      <div style={{
        background: 'var(--neutral-900)',
        padding: '64px 56px',
        marginTop: 0,
      }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{
            fontFamily: 'Georgia, serif',
            fontSize: '1.5rem',
            color: '#fff',
            marginBottom: 8,
          }}>
            四大核心模块
          </h2>
          <p style={{
            fontSize: '0.9rem',
            color: 'rgba(255,255,255,0.5)',
            margin: 0,
          }}>
            覆盖企业财务运营的全流程智能化管理
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 20,
          maxWidth: 1100,
          margin: '0 auto',
        }}>
          {features.map((f, idx) => (
            <div
              key={f.title}
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: idx % 2 === 0 ? 12 : 6,
                padding: '28px 24px',
                transition: 'all 180ms ease',
                cursor: 'default',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.07)'
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)'
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
              }}
            >
              <div style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: f.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
                color: f.color,
                border: `1px solid ${f.border}`,
              }}>
                {f.icon}
              </div>
              <h3 style={{
                fontFamily: 'Georgia, serif',
                fontSize: '1.05rem',
                color: '#fff',
                marginBottom: 8,
              }}>
                {f.title}
              </h3>
              <p style={{
                fontSize: '0.82rem',
                color: 'rgba(255,255,255,0.5)',
                lineHeight: 1.6,
                margin: 0,
              }}>
                {f.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div style={{
        padding: '64px 56px',
        textAlign: 'center',
        background: '#fff',
      }}>
        <div style={{
          height: 2,
          background: 'linear-gradient(90deg, var(--primary-600), var(--primary-300), transparent)',
          marginBottom: 56,
          maxWidth: 600,
          margin: '0 auto 56px',
        }} />

        <h2 style={{
          fontFamily: 'Georgia, serif',
          fontSize: '1.5rem',
          color: 'var(--neutral-900)',
          marginBottom: 8,
        }}>
          立即开启智能财务运营
        </h2>
        <p style={{
          fontSize: '0.9rem',
          color: 'var(--neutral-500)',
          marginBottom: 28,
        }}>
          无需配置，上传文件即可体验 AI 驱动的自动化流程
        </p>
        <Button
          type="primary"
          size="large"
          icon={<ArrowRightOutlined />}
          onClick={onStart}
          style={{
            borderRadius: 12,
            padding: '0 36px',
            height: 48,
            fontSize: '0.95rem',
            fontWeight: 600,
          }}
        >
          进入工作台
        </Button>
      </div>

      <footer style={{
        padding: '24px 56px',
        borderTop: '1px solid var(--neutral-200)',
        background: 'var(--neutral-50)',
        textAlign: 'center',
        fontSize: '0.78rem',
        color: 'var(--neutral-400)',
      }}>
        AI Finance Ops — 企业财务运营智能自动化平台
      </footer>
    </div>
  )
}

export default Welcome