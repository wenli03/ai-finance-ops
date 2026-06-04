import { useEffect, useState } from 'react'
import {
  Button,
  Table,
  Tag,
  Modal,
  Upload,
  Drawer,
  Descriptions,
  Space,
  Spin,
  Input,
  message,
  Card,
  Row,
  Col,
} from 'antd'
import {
  UploadOutlined,
  EyeOutlined,
  CheckOutlined,
  CloseOutlined,
  FileTextOutlined,
} from '@ant-design/icons'
import type { UploadFile } from 'antd'
import dayjs from 'dayjs'
import { listInvoices, uploadInvoice, getInvoice, confirmInvoice, approveInvoice } from '../api/invoice'
import type { Invoice } from '../types'
import EmptyGuide from '../components/EmptyGuide'
import PageGuide from '../components/PageGuide'
import HelpTip from '../components/HelpTip'

const DEMO_USER_ID = '00000000-0000-0000-0000-000000000001'

const getStatusClass = (status: string) => {
  if (status === 'approved') return 'tag-approved'
  if (status === 'rejected' || status === 'error') return 'tag-rejected'
  if (status === 'pending_review' || status === 'pending_approval') return 'tag-pending'
  return ''
}

const statusMap: Record<string, { color: string; label: string; tip: string }> = {
  approved: { color: 'green', label: '已批准', tip: '发票已通过审批，报销流程完成' },
  rejected: { color: 'red', label: '已拒绝', tip: '审批未通过，请查看拒绝原因并重新提交' },
  pending_review: { color: 'orange', label: '待审核', tip: '发票已上传，等待 AI 识别和人工审核' },
  pending_approval: { color: 'orange', label: '待审批', tip: '已通过审核，等待财务主管审批' },
  processing: { color: 'blue', label: '处理中', tip: 'AI 正在识别发票内容，请稍候' },
  error: { color: 'red', label: '错误', tip: '处理过程中出现异常，请检查文件格式' },
}

const statusCountKeys = ['pending_review', 'pending_approval', 'approved', 'rejected'] as const

const InvoicePage = () => {
  const [data, setData] = useState<Invoice[]>([])
  const [total, setTotal] = useState(0)
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [uploadFile, setUploadFile] = useState<UploadFile | null>(null)
  const [uploading, setUploading] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [detail, setDetail] = useState<Invoice | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [correctText, setCorrectText] = useState('')

  const isEmpty = !loading && data.length === 0

  const fetchList = async (p = page) => {
    setLoading(true)
    try {
      const res = await listInvoices({ page: p, page_size: 10 })
      setData(res.items)
      setTotal(res.total)
      return res
    } catch {
      message.error('获取发票列表失败')
    } finally {
      setLoading(false)
    }
  }

  const fetchStatusCounts = async () => {
    try {
      const results = await Promise.allSettled(
        statusCountKeys.map((s) => listInvoices({ status: s, page_size: 1 }))
      )
      const counts: Record<string, number> = {}
      statusCountKeys.forEach((s, i) => {
        counts[s] = results[i].status === 'fulfilled' ? results[i].value.total : 0
      })
      setStatusCounts(counts)
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    fetchList()
    fetchStatusCounts()
  }, [page])

  const handleUpload = async () => {
    if (!uploadFile?.originFileObj) {
      message.warning('请选择文件')
      return
    }
    setUploading(true)
    try {
      await uploadInvoice(uploadFile.originFileObj, DEMO_USER_ID)
      message.success('上传成功')
      setUploadOpen(false)
      setUploadFile(null)
      fetchList(1)
      fetchStatusCounts()
    } catch {
      message.error('上传失败')
    } finally {
      setUploading(false)
    }
  }

  const showDetail = async (id: string) => {
    setDrawerOpen(true)
    setDetailLoading(true)
    try {
      const res = await getInvoice(id)
      setDetail(res)
      setCorrectText(res.corrected_result ? JSON.stringify(res.corrected_result, null, 2) : '')
    } catch {
      message.error('获取详情失败')
    } finally {
      setDetailLoading(false)
    }
  }

  const handleConfirm = async () => {
    if (!detail || !correctText) return
    try {
      let correctedResult: Record<string, unknown>
      try {
        correctedResult = JSON.parse(correctText)
      } catch {
        message.error('修正结果格式错误，请输入有效JSON')
        return
      }
      const res = await confirmInvoice(detail.id, { corrected_result: correctedResult })
      setDetail(res)
      message.success('确认成功')
      fetchList()
      fetchStatusCounts()
    } catch {
      message.error('确认失败')
    }
  }

  const handleApprove = async (action: string) => {
    if (!detail) return
    try {
      const comment = action === 'approve' ? '批准' : '拒绝'
      const res = await approveInvoice(detail.id, { action, comment })
      setDetail(res)
      message.success(action === 'approve' ? '已批准' : '已拒绝')
      fetchList()
      fetchStatusCounts()
    } catch {
      message.error('操作失败')
    }
  }

  const statusCards = [
    { key: 'pending_review', label: '待审核' },
    { key: 'pending_approval', label: '待审批' },
    { key: 'approved', label: '已批准' },
    { key: 'rejected', label: '已拒绝' },
  ]

  const columns = [
    {
      title: '文件名',
      dataIndex: 'filename',
      key: 'filename',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (s: string) => {
        const info = statusMap[s] || { color: 'default', label: s, tip: '' }
        return (
          <HelpTip title={info.tip}>
            <Tag className={getStatusClass(s)}>{info.label}</Tag>
          </HelpTip>
        )
      },
    },
    {
      title: 'AI 识别结果',
      dataIndex: 'ocr_result',
      key: 'ocr_result',
      ellipsis: true,
      render: (v: Record<string, unknown> | null) =>
        v ? JSON.stringify(v).substring(0, 60) + '...' : '-',
    },
    {
      title: '上传时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (v: string) => (v ? dayjs(v).format('YYYY-MM-DD HH:mm:ss') : '-'),
    },
    {
      title: '操作',
      key: 'actions',
      align: 'right' as const,
      render: (_: unknown, record: Invoice) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => showDetail(record.id)}
        >
          查看详情
        </Button>
      ),
    },
  ]

  return (
    <div>
      <PageGuide
        pageKey="invoice"
        title="发票报销"
        description="上传发票 PDF 或图片文件，AI 自动提取发票信息。审核修正识别结果后提交审批，全程自动化处理。"
        steps={[
          { number: 1, label: '上传发票', description: '点击上传按钮，选择 PDF、JPG 或 PNG 发票文件' },
          { number: 2, label: '审核修正', description: '查看 AI 识别结果，修正有误字段后确认' },
          { number: 3, label: '提交审批', description: '确认后提交主管审批，跟踪审批状态' },
        ]}
      />

      {isEmpty ? (
        <EmptyGuide
          icon={<FileTextOutlined style={{ fontSize: 30, color: 'var(--primary-500)' }} />}
          title="暂无发票数据"
          description="上传发票 PDF 或图片文件，AI 将自动提取发票号码、金额、日期等关键信息，您确认后可提交审批。"
          quickStartLabel="上传第一张发票"
          quickStartAction={() => setUploadOpen(true)}
        />
      ) : (
        <>
          <Row gutter={[12, 8]} style={{ marginBottom: 20 }}>
            {statusCards.map((sc, i) => {
              const treatments = [
                { border: '2px solid var(--primary-200)', shadow: 'none', bg: '#fff' },
                { shadow: '0 2px 8px rgba(0,0,0,0.07)', border: 'none', bg: 'var(--neutral-50)' },
                { border: '1px solid var(--neutral-200)', shadow: 'none', bg: '#fff' },
                { border: `2px solid #fecdd3`, shadow: 'none', bg: '#fff' },
              ]
              const t = treatments[i]
              return (
                <Col xs={12} sm={6} key={sc.key}>
                  <Card
                    style={{
                      borderRadius: 8,
                      cursor: 'default',
                      ...t,
                    }}
                    bodyStyle={{ padding: '14px 16px' }}
                  >
                    <div style={{ fontSize: '0.8rem', color: 'var(--neutral-500)', marginBottom: 4 }}>
                      {sc.label}
                    </div>
                    <div style={{
                      fontSize: '1.5rem', fontWeight: 700,
                      color: 'var(--neutral-800)',
                    }}>
                      {statusCounts[sc.key] ?? 0}
                    </div>
                  </Card>
                </Col>
              )
            })}
          </Row>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <HelpTip title="支持 PDF、JPG、PNG 格式，AI 将自动识别发票号码、金额、日期等关键字段">
              <Button type="primary" icon={<UploadOutlined />} onClick={() => setUploadOpen(true)}>
                上传发票
              </Button>
            </HelpTip>
          </div>

          <h2 className="page-header">发票管理</h2>

          <Table
            dataSource={data}
            columns={columns}
            rowKey="id"
            loading={loading}
            pagination={{
              current: page,
              total,
              pageSize: 10,
              onChange: (p) => setPage(p),
              showTotal: (t) => `共 ${t} 条`,
            }}
          />
        </>
      )}

      <Modal
        title="上传发票"
        open={uploadOpen}
        onCancel={() => {
          setUploadOpen(false)
          setUploadFile(null)
        }}
        onOk={handleUpload}
        confirmLoading={uploading}
        okText="上传"
        cancelText="取消"
      >
        <Upload
          beforeUpload={(file) => {
            setUploadFile({ uid: '-1', name: file.name, originFileObj: file } as UploadFile)
            return false
          }}
          maxCount={1}
          fileList={uploadFile ? [uploadFile] : []}
          onRemove={() => setUploadFile(null)}
        >
          <Button icon={<UploadOutlined />}>选择文件</Button>
        </Upload>
      </Modal>

      <Drawer
        title="发票详情"
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false)
          setDetail(null)
        }}
        width={640}
      >
        {detailLoading ? (
          <Spin style={{ display: 'block', margin: '100px auto' }} />
        ) : detail ? (
          <>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="文件名">{detail.filename}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag className={getStatusClass(detail.status)}>
                  {statusMap[detail.status]?.label || detail.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="上传时间">
                {dayjs(detail.created_at).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
              <Descriptions.Item label="更新时间">
                {dayjs(detail.updated_at).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
            </Descriptions>

            {detail.ocr_result && (
              <Card size="small" style={{ marginTop: 16, borderRadius: 6, background: 'var(--neutral-50)' }}>
                <h4 style={{ marginBottom: 8 }}>AI 识别结果</h4>
                <pre style={{
                  background: '#fff',
                  padding: 12,
                  borderRadius: 4,
                  maxHeight: 300,
                  overflow: 'auto',
                  fontSize: '0.8rem',
                  border: '1px solid var(--neutral-200)',
                }}>
                  {JSON.stringify(detail.ocr_result, null, 2)}
                </pre>
              </Card>
            )}

            {detail.ocr_text && (
              <Card size="small" style={{ marginTop: 16, borderRadius: 6, border: '1px dashed var(--neutral-300)' }}>
                <h4 style={{ marginBottom: 8 }}>OCR 原文</h4>
                <pre style={{
                  background: 'var(--neutral-50)',
                  padding: 12,
                  borderRadius: 4,
                  maxHeight: 200,
                  overflow: 'auto',
                  fontSize: '0.8rem',
                }}>
                  {detail.ocr_text}
                </pre>
              </Card>
            )}

            {detail.status === 'pending_review' && (
              <Card size="small" style={{ marginTop: 16, borderRadius: 6 }}>
                <h4 style={{ marginBottom: 8 }}>修正结果（输入 JSON）</h4>
                <Input.TextArea
                  rows={8}
                  value={correctText}
                  onChange={(e) => setCorrectText(e.target.value)}
                  placeholder='{"invoice_number": "12345", ...}'
                />
                <Button
                  type="primary"
                  style={{ marginTop: 8 }}
                  onClick={handleConfirm}
                >
                  确认修正
                </Button>
              </Card>
            )}

            {detail.corrected_result && (
              <Card size="small" style={{ marginTop: 16, borderRadius: 6, background: 'var(--neutral-50)' }}>
                <h4 style={{ marginBottom: 8 }}>修正后结果</h4>
                <pre style={{
                  background: '#fff',
                  padding: 12,
                  borderRadius: 4,
                  maxHeight: 300,
                  overflow: 'auto',
                  fontSize: '0.8rem',
                  border: '1px solid var(--neutral-200)',
                }}>
                  {JSON.stringify(detail.corrected_result, null, 2)}
                </pre>
              </Card>
            )}

            {detail.status === 'pending_approval' && (
              <Space style={{ marginTop: 16 }}>
                <Button
                  type="primary"
                  icon={<CheckOutlined />}
                  onClick={() => handleApprove('approve')}
                >
                  批准
                </Button>
                <Button
                  danger
                  icon={<CloseOutlined />}
                  onClick={() => handleApprove('reject')}
                >
                  拒绝
                </Button>
              </Space>
            )}

            {detail.error_message && (
              <Card size="small" style={{
                marginTop: 16, borderRadius: 6,
                border: '1px solid #fecdd3',
                background: '#fff1f2',
              }}>
                <h4 style={{ color: '#9f1239', marginBottom: 4 }}>错误信息</h4>
                <pre style={{ color: '#9f1239', fontSize: '0.8rem', margin: 0 }}>
                  {detail.error_message}
                </pre>
              </Card>
            )}
          </>
        ) : null}
      </Drawer>
    </div>
  )
}

export default InvoicePage
