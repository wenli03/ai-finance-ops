export interface Invoice {
  id: string
  filename: string
  status: string
  file_path: string
  ocr_result: Record<string, unknown> | null
  ocr_text: string | null
  corrected_result: Record<string, unknown> | null
  uploaded_by: string
  created_at: string
  updated_at: string
  error_message: string | null
}

export interface InvoiceListResponse {
  items: Invoice[]
  total: number
  page: number
  page_size: number
}

export interface FinanceSource {
  id: string
  name: string
  source_type: string
  file_path: string
  data: Record<string, unknown> | null
  rows: number
  balance: number | null
  uploaded_by: string
  created_at: string
}

export interface ReconciliationResult {
  id: string
  source_a_id: string
  source_b_id: string
  status: string
  matches: unknown[]
  unmatched_a: unknown[]
  unmatched_b: unknown[]
  diff_details: unknown[]
  totals: Record<string, unknown>
  created_at: string
}

export interface ContractClause {
  clause: string
  risk_level: string
  risk_score: number
  suggestion: string
}

export interface Contract {
  id: string
  filename: string
  status: string
  file_path: string
  risk_score: number
  risk_analysis: string | null
  clauses: ContractClause[]
  uploaded_by: string
  created_at: string
  updated_at: string
}

export interface ContractListResponse {
  items: Contract[]
  total: number
}

export interface BotResponse {
  message: string
  response: string
  timestamp: string
}

export interface ApiResponse {
  detail?: string
  message?: string
  [key: string]: unknown
}

export interface ConfirmInvoicePayload {
  corrected_result: Record<string, unknown>
}

export interface ApprovePayload {
  action: string
  comment: string
}

export interface ReconcilePayload {
  source_a_id: string
  source_b_id: string
}
