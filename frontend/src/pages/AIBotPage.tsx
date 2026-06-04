import { useState, useRef, useEffect } from 'react'
import { Button, Input, message, Spin } from 'antd'
import { SendOutlined, RobotOutlined, UserOutlined } from '@ant-design/icons'
import { sendBotMessage } from '../api/bot'
import PageGuide from '../components/PageGuide'
import EmptyGuide from '../components/EmptyGuide'

interface ChatMessage {
  role: 'user' | 'bot'
  content: string
  timestamp: string
}

const AIBotPage = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState('')
  const [sending, setSending] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const isEmpty = messages.length === 0

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    const text = inputValue.trim()
    if (!text) return

    const userMsg: ChatMessage = {
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, userMsg])
    setInputValue('')
    setSending(true)

    try {
      const res = await sendBotMessage(text)
      const botMsg: ChatMessage = {
        role: 'bot',
        content: res.response || res.message || '收到消息',
        timestamp: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, botMsg])
    } catch {
      message.error('发送失败')
    } finally {
      setSending(false)
    }
  }

  const quickPrompts = [
    '帮我查询最近的发票状态',
    '审批待处理的合同',
    '分析本月对账差异',
    '提交一笔差旅报销',
  ]

  return (
    <div>
      <PageGuide
        pageKey="aibot"
        title="AI 助手"
        description="与 AI 对话完成各种任务，包括查询发票状态、审批待办、提交报销、获取合同风险分析等。支持自然语言交互，无需手动操作菜单。"
        steps={[
          { number: 1, label: '输入问题', description: '在聊天框输入您的需求，支持中文自然语言' },
          { number: 2, label: '发送消息', description: '点击发送或按 Enter 键提交问题' },
          { number: 3, label: '查看回复', description: 'AI 将分析并回复，支持多轮对话' },
        ]}
      />

      <div style={{ height: 'calc(100vh - 220px)', display: 'flex', flexDirection: 'column' }}>
        <div style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: 12,
          marginBottom: 16,
        }}>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '1.35rem', margin: 0 }}>
            AI 助手
          </h2>
          <span style={{
            fontSize: '0.75rem',
            color: 'var(--neutral-400)',
            fontFamily: 'var(--font-sans)',
          }}>
            智能问答 · 数据分析 · 合规建议
          </span>
        </div>

        <div
          style={{
            flex: 1,
            overflow: 'auto',
            background: '#fff',
            borderRadius: 8,
            border: '1px solid var(--neutral-200)',
            padding: 16,
            marginBottom: 14,
          }}
        >
          {isEmpty && (
            <EmptyGuide
              icon={<RobotOutlined style={{ fontSize: 28, color: 'var(--primary-500)' }} />}
              title="与 AI 助手开始对话"
              description="输入消息与 AI 助手交互。支持多轮对话，可以查询发票状态、审批任务、提交流程、分析数据等。"
              quickStartLabel="尝试询问"
              quickStartAction={() => {
                setInputValue('帮我查询最近的发票状态')
              }}
            />
          )}

          {!isEmpty && quickPrompts.length > 0 && (
            <div style={{
              display: 'flex',
              gap: 8,
              flexWrap: 'wrap',
              marginBottom: 16,
            }}>
              {quickPrompts.map((prompt, idx) => (
                <div
                  key={idx}
                  onClick={() => setInputValue(prompt)}
                  style={{
                    padding: '6px 14px',
                    background: 'var(--primary-50)',
                    border: '1px solid var(--primary-200)',
                    borderRadius: 20,
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                    color: 'var(--primary-600)',
                    transition: 'all 150ms ease',
                  }}
                  onMouseEnter={(e) => {
                    (e.target as HTMLElement).style.background = 'var(--primary-100)'
                    ;(e.target as HTMLElement).style.transform = 'scale(0.97)'
                  }}
                  onMouseLeave={(e) => {
                    (e.target as HTMLElement).style.background = 'var(--primary-50)'
                    ;(e.target as HTMLElement).style.transform = 'scale(1)'
                  }}
                >
                  {prompt}
                </div>
              ))}
            </div>
          )}

          {messages.map((msg, idx) => {
            const isBot = msg.role === 'bot'
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: isBot ? 'row' : 'row-reverse',
                  gap: 10,
                  marginBottom: 16,
                }}
              >
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: isBot ? 'var(--primary-50)' : 'var(--neutral-200)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: 2,
                }}>
                  {isBot ? (
                    <RobotOutlined style={{ fontSize: 14, color: 'var(--primary-600)' }} />
                  ) : (
                    <UserOutlined style={{ fontSize: 14, color: 'var(--neutral-600)' }} />
                  )}
                </div>
                <div style={{
                  maxWidth: isBot ? '68%' : '55%',
                }}>
                  <div style={{
                    fontSize: '0.75rem',
                    color: 'var(--neutral-400)',
                    marginBottom: 4,
                    textAlign: isBot ? 'left' : 'right',
                  }}>
                    {isBot ? 'AI 助手' : '你'}
                  </div>
                  <div style={{
                    background: isBot
                      ? 'var(--neutral-50)'
                      : 'var(--primary-600)',
                    color: isBot ? 'var(--neutral-800)' : '#fff',
                    padding: '10px 14px',
                    borderRadius: isBot ? '4px 10px 10px 10px' : '10px 4px 10px 10px',
                    fontSize: '0.875rem',
                    lineHeight: 1.55,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}>
                    {msg.content}
                  </div>
                </div>
              </div>
            )
          })}

          {sending && (
            <div style={{ display: 'flex', gap: 10, padding: '8px 0' }}>
              <div style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'var(--primary-50)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <RobotOutlined style={{ fontSize: 14, color: 'var(--primary-600)' }} />
              </div>
              <div style={{
                background: 'var(--neutral-100)',
                borderRadius: '4px 10px 10px 10px',
                padding: '10px 14px',
              }}>
                <Spin size="small" />
                <span style={{ marginLeft: 8, fontSize: '0.8rem', color: 'var(--neutral-500)' }}>
                  AI 思考中...
                </span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <Input.TextArea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onPressEnter={(e) => {
              if (!e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            placeholder="输入消息..."
            autoSize={{ minRows: 2, maxRows: 4 }}
            disabled={sending}
            style={{
              flex: 1,
              borderRadius: 8,
            }}
          />
          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={handleSend}
            loading={sending}
            style={{
              alignSelf: 'flex-end',
              height: 44,
              minWidth: 44,
              borderRadius: 10,
              padding: '0 16px',
            }}
          >
            发送
          </Button>
        </div>
      </div>
    </div>
  )
}

export default AIBotPage
