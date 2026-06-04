import { useState } from 'react'
import {
  Button,
  Card,
  Form,
  Input,
  Select,
  Upload,
  Table,
  Tag,
  message,
  Spin,
  Row,
  Col,
} from 'antd'
import { UploadOutlined, SwapOutlined, DollarOutlined } from '@ant-design/icons'
import type { UploadFile } from 'antd'
import { uploadFinanceSource, reconcile, getReconciliation } from '../api/finance'
import type { ReconciliationResult } from '../types'
import EmptyGuide from '../components/EmptyGuide'
import PageGuide from '../components/PageGuide'
import HelpTip from '../components/HelpTip'

const DEMO_USER_ID = '00000000-0000-0000-0000-000000000001'

const FinancePage = () => {
  const [uploadLoading, setUploadLoading] = useState(false)
  const [uploadFile, setUploadFile] = useState<UploadFile | null>(null)
  const [sourceAId, setSourceAId] = useState('')
  const [sourceBId, setSourceBId] = useState('')
  const [reconciling, setReconciling] = useState(false)
  const [reconciliationId, setReconciliationId] = useState('')
  const [result, setResult] = useState<ReconciliationResult | null>(null)
  const [resultLoading, setResultLoading] = useState(false)

  const isEmpty = !result && !reconciling

  const handleUploadSource = async (values: { name: string; source_type: string }) => {
    if (!uploadFile?.originFileObj) {
      message.warning('请选择文件')
      return
    }
    setUploadLoading(true)
    try {
      const res = await uploadFinanceSource(
        uploadFile.originFileObj,
        values.name,
        values.source_type,
        DEMO_USER_ID
      )
      message.success(`上传成功，ID: ${res.id}`)
      setUploadFile(null)
    } catch {
      message.error('上传失败')
    } finally {
      setUploadLoading(false)
    }
  }

  const handleReconcile = async () => {
    if (!sourceAId || !sourceBId) {
      message.warning('请输入两个源 ID')
      return
    }
    setReconciling(true)
    try {
      const res = await reconcile({ source_a_id: sourceAId, source_b_id: sourceBId })
      setReconciliationId(res.id)
      message.success('对账完成')
      fetchResult(res.id)
    } catch {
      message.error('对账失败')
    } finally {
      setReconciling(false)
    }
  }

  const fetchResult = async (id: string) => {
    setResultLoading(true)
    try {
      const res = await getReconciliation(id)
      setResult(res)
    } catch {
      message.error('获取对账结果失败')
    } finally {
      setResultLoading(false)
    }
  }

  return (
    <div>
      <PageGuide
        pageKey="finance"
        title="财务对账"
        description="上传两个数据源（银行流水和内部账本），AI 引擎自动匹配交易记录。查看对账报告了解匹配项、差异项和异常数据。"
        steps={[
          { number: 1, label: '上传数据源', description: '上传银行流水 CSV 和内部账本 CSV 文件' },
          { number: 2, label: '执行对账', description: '输入两个数据源 ID，点击执行对账按钮' },
          { number: 3, label: '查看报告', description: '检查匹配项和差异项，导出对账报告' },
        ]}
      />

      <Row gutter={[20, 16]}>
        <Col xs={24} lg={12}>
          <Card
            title={
              <span style={{ fontFamily: 'Georgia, serif', fontSize: '1.05rem' }}>
                上传财务数据源
              </span>
            }
            style={{ borderRadius: 6, border: '1px solid var(--neutral-200)' }}
            headStyle={{ borderBottomColor: 'var(--neutral-200)' }}
          >
            <Form onFinish={handleUploadSource} layout="vertical">
              <Form.Item
                label={<span style={{ fontSize: '0.8rem', color: 'var(--neutral-600)', fontWeight: 500 }}>数据源名称</span>}
                name="name"
                rules={[{ required: true, message: '请输入名称' }]}
              >
                <Input
                  placeholder="例如: 2024年Q1银行流水"
                  style={{
                    border: 'none',
                    borderBottom: '1px solid var(--neutral-300)',
                    borderRadius: 0,
                    paddingLeft: 0,
                    transition: 'border-color 150ms ease',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderBottom = '2px solid var(--primary-500)'
                  }}
                  onBlur={(e) => {
                    e.target.style.borderBottom = '1px solid var(--neutral-300)'
                  }}
                />
              </Form.Item>
              <Form.Item
                label={<span style={{ fontSize: '0.8rem', color: 'var(--neutral-600)', fontWeight: 500 }}>数据源类型</span>}
                name="source_type"
                rules={[{ required: true, message: '请选择类型' }]}
              >
                <Select
                  placeholder="请选择数据源类型"
                  options={[
                    { label: '银行流水', value: 'bank_statement' },
                    { label: '内部账本', value: 'internal_ledger' },
                    { label: '发票汇总', value: 'invoice_summary' },
                    { label: '支付记录', value: 'payment_record' },
                  ]}
                  style={{
                    borderBottom: '1px solid var(--neutral-300)',
                    borderRadius: 0,
                  }}
                />
              </Form.Item>
              <Form.Item
                label={<span style={{ fontSize: '0.8rem', color: 'var(--neutral-600)', fontWeight: 500 }}>文件</span>}
              >
                <HelpTip title="支持 CSV、XLSX 格式的数据文件">
                  <Upload
                    beforeUpload={(file) => {
                      setUploadFile({ uid: '-1', name: file.name, originFileObj: file } as UploadFile)
                      return false
                    }}
                    maxCount={1}
                    fileList={uploadFile ? [uploadFile] : []}
                    onRemove={() => setUploadFile(null)}
                  >
                    <Button icon={<UploadOutlined />} style={{ borderRadius: 4 }}>选择文件</Button>
                  </Upload>
                </HelpTip>
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" loading={uploadLoading}>
                  上传
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title={
              <span style={{ fontFamily: 'Georgia, serif', fontSize: '1.05rem' }}>
                对账操作
              </span>
            }
            style={{
              borderRadius: 6,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              border: 'none',
              background: 'var(--neutral-50)',
            }}
          >
            <div style={{ marginBottom: 16 }}>
              <div style={{ marginBottom: 6, fontSize: '0.8rem', color: 'var(--neutral-600)', fontWeight: 500 }}>
                数据源 A ID
              </div>
              <Input
                placeholder="输入数据源 A 的 ID"
                value={sourceAId}
                onChange={(e) => setSourceAId(e.target.value)}
                style={{
                  border: 'none',
                  borderBottom: '1px solid var(--neutral-300)',
                  borderRadius: 0,
                  paddingLeft: 0,
                }}
                onFocus={(e) => {
                  e.target.style.borderBottom = '2px solid var(--primary-500)'
                }}
                onBlur={(e) => {
                  e.target.style.borderBottom = '1px solid var(--neutral-300)'
                }}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ marginBottom: 6, fontSize: '0.8rem', color: 'var(--neutral-600)', fontWeight: 500 }}>
                数据源 B ID
              </div>
              <Input
                placeholder="输入数据源 B 的 ID"
                value={sourceBId}
                onChange={(e) => setSourceBId(e.target.value)}
                style={{
                  border: 'none',
                  borderBottom: '1px solid var(--neutral-300)',
                  borderRadius: 0,
                  paddingLeft: 0,
                }}
                onFocus={(e) => {
                  e.target.style.borderBottom = '2px solid var(--primary-500)'
                }}
                onBlur={(e) => {
                  e.target.style.borderBottom = '1px solid var(--neutral-300)'
                }}
              />
            </div>
            <HelpTip title="AI 自动比较两个数据源，查找金额、日期匹配的交易记录，并标注差异项">
              <Button
                type="primary"
                icon={<SwapOutlined />}
                loading={reconciling}
                onClick={handleReconcile}
                block
              >
                执行对账
              </Button>
            </HelpTip>
            {reconciliationId && (
              <Button
                type="link"
                style={{ marginTop: 8 }}
                onClick={() => fetchResult(reconciliationId)}
              >
                查看最近对账结果
              </Button>
            )}
          </Card>
        </Col>
      </Row>

      <hr className="gradient-divider" />

      {resultLoading ? (
        <Spin style={{ display: 'block', margin: '24px auto' }} />
      ) : result ? (
        <Card
          title={
            <span style={{ fontFamily: 'Georgia, serif', fontSize: '1.05rem' }}>
              对账结果
            </span>
          }
          style={{
            borderRadius: 8,
            border: '1px solid var(--neutral-200)',
          }}
        >
          <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
            <Col span={8}>
              <div
                style={{
                  textAlign: 'center',
                  padding: '20px 12px',
                  borderRadius: 8,
                  background: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                }}
              >
                <div style={{ fontSize: '2rem', fontWeight: 700, color: '#065f46', fontFamily: 'Georgia, serif' }}>
                  {result.matches?.length ?? 0}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#065f46' }}>匹配项</div>
              </div>
            </Col>
            <Col span={8}>
              <div
                style={{
                  textAlign: 'center',
                  padding: '20px 12px',
                  borderRadius: 8,
                  background: '#fff1f2',
                  border: '1px solid #fecdd3',
                }}
              >
                <div style={{ fontSize: '2rem', fontWeight: 700, color: '#9f1239', fontFamily: 'Georgia, serif' }}>
                  {result.unmatched_a?.length ?? 0}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#9f1239' }}>源A未匹配</div>
              </div>
            </Col>
            <Col span={8}>
              <div
                style={{
                  textAlign: 'center',
                  padding: '20px 12px',
                  borderRadius: 8,
                  background: '#fff1f2',
                  border: '1px solid #fecdd3',
                }}
              >
                <div style={{ fontSize: '2rem', fontWeight: 700, color: '#9f1239', fontFamily: 'Georgia, serif' }}>
                  {result.unmatched_b?.length ?? 0}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#9f1239' }}>源B未匹配</div>
              </div>
            </Col>
          </Row>

          <Tag
            className={result.status === 'completed' ? 'tag-approved' : 'tag-pending'}
          >
            {result.status}
          </Tag>

          {result.matches && result.matches.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <h4 style={{ marginBottom: 8 }}>匹配明细</h4>
              <Table
                dataSource={result.matches.map((m, i) => ({ ...(m as Record<string, unknown>), key: i }))}
                columns={[
                  { title: '#', key: 'idx', render: (_: unknown, __: unknown, i: number) => i + 1 },
                  {
                    title: '内容',
                    key: 'content',
                    render: (_: unknown, r: Record<string, unknown>) => JSON.stringify(r),
                  },
                ]}
                size="small"
              />
            </div>
          )}

          {result.diff_details && result.diff_details.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <h4 style={{ marginBottom: 8 }}>差异明细</h4>
              <Table
                dataSource={result.diff_details.map((d, i) => ({ ...(d as Record<string, unknown>), key: i }))}
                columns={[
                  { title: '#', key: 'idx', render: (_: unknown, __: unknown, i: number) => i + 1 },
                  {
                    title: '内容',
                    key: 'content',
                    render: (_: unknown, r: Record<string, unknown>) => JSON.stringify(r),
                  },
                ]}
                size="small"
              />
            </div>
          )}
        </Card>
      ) : !isEmpty ? null : (
        <EmptyGuide
          icon={<DollarOutlined style={{ fontSize: 30, color: 'var(--primary-500)' }} />}
          title="暂无对账数据"
          description="上传银行流水和内部账本文件，然后输入两个数据源 ID 执行对账。AI 会自动匹配交易并生成对账报告。"
          quickStartLabel="开始上传数据源"
          quickStartAction={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        />
      )}
    </div>
  )
}

export default FinancePage
