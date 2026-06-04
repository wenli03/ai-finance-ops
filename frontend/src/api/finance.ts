import apiClient from './index'
import type { FinanceSource, ReconciliationResult, ReconcilePayload } from '../types'

export async function uploadFinanceSource(
  file: File,
  name: string,
  sourceType: string,
  userId: string
): Promise<FinanceSource> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('name', name)
  formData.append('source_type', sourceType)
  formData.append('user_id', userId)
  const { data } = await apiClient.post<FinanceSource>('/finance/upload-source', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function reconcile(payload: ReconcilePayload): Promise<ReconciliationResult> {
  const { data } = await apiClient.post<ReconciliationResult>('/finance/reconcile', payload)
  return data
}

export async function getReconciliation(id: string): Promise<ReconciliationResult> {
  const { data } = await apiClient.get<ReconciliationResult>(`/finance/reconciliation/${id}`)
  return data
}
