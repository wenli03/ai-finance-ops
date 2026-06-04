import { useEffect, useState } from 'react'
import {
  Button,
  Card,
  Modal,
  Upload,
  Tag,
  Descriptions,
  Spin,
  message,
  Collapse,
  Row,
  Col,
} from 'antd'
import {
  UploadOutlined,
  CheckOutlined,
  CloseOutlined,
  SafetyOutlined,
} from '@ant-design/icons'
import type { UploadFile } from 'antd'
import { listContracts, uploadContract, getContract, approveContract } from '../api/contract'
import type { Contract, ContractClause } from '../types'
import EmptyGuide from '../components/EmptyGuide'
import PageGuide from '../components/PageGuide'
import HelpTip from '../components/HelpTip'

const DEMO_USER_ID = '00000000-0000-0000-0000-000000000001'

const getStatusClass = (status: string) => {
  if (status === 'approved') return 'tag-approved'
  if (status === 'rejected') return 'tag-rejected'
  if (status === 'pending_review' || status === 'processing') return 'tag-pending'
  return ''
}

const statusMap: Record<string, { color: string; label: string }> = {
  pending_review: { color: 'orange', label: '待审核' },
  approved: { color: 'green', label: '已批准' },
  rejected: { color: 'red', label: '已拒绝' },
  processing: { color: 'blue', label: '处理中' },
}

const getRiskStyles = (score: number) => {
  if (score < 3) return { bg: '#ecfdf5', color: '#065f46', border: '#a7f3d0', label: '低风险', tip: '风险评分 <3，可自动批准通过' }
  if (score < 7) return { bg: '#fffbeb', color: '#92400e', border: '#fcd34d', label: '中风险', tip: '风险评分 3-7，需主管审核后批准' }
  return { bg: '#fff1f2', color: '#9f1239', border: '#fecdd3', label: '高风险', tip: '风险评分 >=7，需法务部门审查' }
}

const ContractsPage = () => {
  const [contracts, setContracts] = useState<Contract[]>([])
  const [loading, setLoading] = useState(false)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [uploadFile, setUploadFile] = useState<UploadFile | null>(null)
  const [uploading, setUploading] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [detail, setDetail] = useState<Contract | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const isEmpty = !loading && contracts.length === 0

  const fetchList = async () => {
    setLoading(true)
    try {
      const res = await listContracts()
      setContracts(res.items)
    } catch {
      message.error('获取合同列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchList()
  }, [])

  const handleUpload = async () => {
    if (!uploadFile?.originFileObj) {
      message.warning('请选择文件')
      return
    }
    setUploading(true)
    try {
      await uploadContract(uploadFile.originFileObj, DEMO_USER_ID)
      message.success('上传成功')
      setUploadOpen(false)
      setUploadFile(null)
      fetchList()
    } catch {
      message.error('上传失败')
    } finally {
      setUploading(false)
    }
  }

  const toggleExpand = async (id: string) => {
    if (expandedId === id) {
      setExpandedId(null)
      setDetail(null)
      return
    }
    setExpandedId(id)
    setDetailLoading(true)
    try {
      const res = await getContract(id)
      setDetail(res)
    } catch {
      message.error('获取合同详情失败')
    } finally {
      setDetailLoading(false)
    }
  }

  const handleApprove = async (id: string, action: string) => {
    try {
      const comment = action === 'approve' ? '合同审查通过' : '合同审查不通过'
      await approveContract(id, { action, comment })
      message.success(action === 'approve' ? '已批准' : '已拒绝')
      fetchList()
    } catch {
      message.error('操作失败')
    }
  }

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />

  const cardStyles = [
    { border: '2px solid var(--primary-200)', shadow: 'none' },
    { shadow: '0 2px 12px rgba(0,0,0,0.07)', border: 'none' },
    { border: '1px solid var(--neutral-200)', shadow: 'none' },
  ]

  return (
    <div>
      <PageGuide
        pageKey="contracts"
        title="合同审批"
        description="上传合同文档，AI 自动提取条款并进行风险评分。根据风险等级自动路由审批流程，确保合规高效。"
        steps={[
          { number: 1, label: '上传合同', description: '上传 PDF 或 DOCX 合同文件' },
          { number: 2, label: '查看风险评分', description: 'AI 分析条款并生成 0-10 的风险评分' },
          { number: 3, label: '审批决策', description: '根据风险等级决定批准或拒绝' },
        ]}
      />

      {isEmpty ? (
        <EmptyGuide
          icon={<SafetyOutlined style={{ fontSize: 30, color: 'var(--primary-500)' }} />}
          title="暂无合同数据"
          description="上传合同文档（PDF 或 DOCX），AI 将自动提取条款、评估风险等级并给出修改建议。低风险合同可自动批准。"
          quickStartLabel="上传第一份合同"
          quickStartAction={() => setUploadOpen(true)}
        />
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, alignItems: 'center' }}>
            <h2 className="page-header" style={{ margin: 0 }}>合同管理</h2>
            <HelpTip title="上传 PDF 或 DOCX 合同文件，AI 将自动提取条款并评估风险">
              <Button type="primary" icon={<UploadOutlined />} onClick={() => setUploadOpen(true)}>
                上传合同
              </Button>
            </HelpTip>
          </div>

          <Row gutter={[16, 16]}>
            {contracts.map((contract, idx) => {
              const cs = cardStyles[idx % 3]
              const risk = getRiskStyles(contract.risk_score)
              return (
                <Col xs={24} sm={12} lg={8} key={contract.id}>
                  <Card
                    hoverable
                    onClick={() => toggleExpand(contract.id)}
                    style={{
                      borderRadius: idx % 2 === 0 ? 10 : 6,
                      cursor: 'pointer',
                      borderTop: `3px solid var(--primary-${idx % 2 === 0 ? '500' : '300'})`,
                      transition: 'transform 150ms ease, box-shadow 150ms ease',
                      ...cs,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <SafetyOutlined style={{ fontSize: 22, color: 'var(--primary-600)' }} />
                      <Tag className={getStatusClass(contract.status)}>
                        {statusMap[contract.status]?.label || contract.status}
                      </Tag>
                    </div>
                    <div style={{
                      marginTop: 14,
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      color: 'var(--neutral-800)',
                    }}>
                      {contract.filename}
                    </div>
                    <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--neutral-500)' }}>风险评分:</span>
                      <HelpTip title={risk.tip}>
                        <Tag
                          style={{
                            background: risk.bg,
                            color: risk.color,
                            border: `1px solid ${risk.border}`,
                            borderRadius: '9999px',
                          }}
                        >
                          {contract.risk_score} - {risk.label}
                        </Tag>
                      </HelpTip>
                    </div>
                  </Card>
                </Col>
              )
            })}
          </Row>
        </>
      )}

      <Modal
        title="上传合同"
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

      <Modal
        title={detail?.filename || '合同详情'}
        open={!!expandedId}
        onCancel={() => {
          setExpandedId(null)
          setDetail(null)
        }}
        footer={detail?.status === 'pending_review' ? (
          <>
            <Button danger icon={<CloseOutlined />} onClick={() => handleApprove(detail!.id, 'reject')}>
              拒绝
            </Button>
            <Button type="primary" icon={<CheckOutlined />} onClick={() => handleApprove(detail!.id, 'approve')}>
              批准
            </Button>
          </>
        ) : null}
        width={720}
      >
        {detailLoading ? (
          <Spin style={{ display: 'block', margin: '60px auto' }} />
        ) : detail ? (
          <>
            <Descriptions column={2} bordered size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="文件名">{detail.filename}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag className={getStatusClass(detail.status)}>
                  {statusMap[detail.status]?.label || detail.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="风险评分">
                <HelpTip title={getRiskStyles(detail.risk_score).tip}>
                  <Tag
                    style={{
                      background: getRiskStyles(detail.risk_score).bg,
                      color: getRiskStyles(detail.risk_score).color,
                      border: `1px solid ${getRiskStyles(detail.risk_score).border}`,
                      borderRadius: '9999px',
                    }}
                  >
                    {detail.risk_score}
                  </Tag>
                </HelpTip>
              </Descriptions.Item>
            </Descriptions>

            {detail.risk_analysis && (
              <Card size="small" style={{ marginTop: 16, borderRadius: 6, background: 'var(--neutral-50)' }}>
                <h4 style={{ marginBottom: 8 }}>风险分析</h4>
                <pre style={{
                  background: '#fff',
                  padding: 14,
                  borderRadius: 4,
                  maxHeight: 200,
                  overflow: 'auto',
                  whiteSpace: 'pre-wrap',
                  fontSize: '0.85rem',
                  border: '1px solid var(--neutral-200)',
                  margin: 0,
                }}>
                  {detail.risk_analysis}
                </pre>
              </Card>
            )}

            {detail.clauses && detail.clauses.length > 0 && (
              <Card size="small" style={{ marginTop: 16, borderRadius: 6 }}>
                <h4 style={{ marginBottom: 8 }}>条款分析</h4>
                <Collapse
                  items={detail.clauses.map((clause: ContractClause, idx: number) => {
                    const risk = getRiskStyles(clause.risk_score)
                    return {
                      key: String(idx),
                      label: (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.85rem' }}>
                            {clause.clause?.substring(0, 60) || `条款 ${idx + 1}`}
                          </span>
                          <HelpTip title={risk.tip}>
                            <Tag
                              style={{
                                background: risk.bg,
                                color: risk.color,
                                border: `1px solid ${risk.border}`,
                                borderRadius: '9999px',
                              }}
                            >
                              {clause.risk_score}
                            </Tag>
                          </HelpTip>
                        </div>
                      ),
                      children: (
                        <div style={{ fontSize: '0.85rem' }}>
                          <p><strong>原文:</strong> {clause.clause}</p>
                          <p><strong>风险等级:</strong> {clause.risk_level}</p>
                          <p><strong>建议:</strong> {clause.suggestion}</p>
                        </div>
                      ),
                    }
                  })}
                />
              </Card>
            )}
          </>
        ) : null}
      </Modal>
    </div>
  )
}

export default ContractsPage
