import apiClient from './index'
import type { Invoice, InvoiceListResponse, ConfirmInvoicePayload, ApprovePayload } from '../types'

export async function uploadInvoice(file: File, userId: string): Promise<Invoice> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('user_id', userId)
  const { data } = await apiClient.post<Invoice>('/invoice/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function getInvoice(id: string): Promise<Invoice> {
  const { data } = await apiClient.get<Invoice>(`/invoice/${id}`)
  return data
}

export async function confirmInvoice(id: string, payload: ConfirmInvoicePayload): Promise<Invoice> {
  const { data } = await apiClient.post<Invoice>(`/invoice/${id}/confirm`, payload)
  return data
}

export async function approveInvoice(id: string, payload: ApprovePayload): Promise<Invoice> {
  const { data } = await apiClient.post<Invoice>(`/invoice/${id}/approve`, payload)
  return data
}

export async function listInvoices(params?: {
  status?: string
  page?: number
  page_size?: number
}): Promise<InvoiceListResponse> {
  const { data } = await apiClient.get<InvoiceListResponse>('/invoice/', { params })
  return data
}
