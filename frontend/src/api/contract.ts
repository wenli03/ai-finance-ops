import apiClient from './index'
import type { Contract, ContractListResponse, ApprovePayload } from '../types'

export async function uploadContract(file: File, userId: string): Promise<Contract> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('user_id', userId)
  const { data } = await apiClient.post<Contract>('/contract/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function getContract(id: string): Promise<Contract> {
  const { data } = await apiClient.get<Contract>(`/contract/${id}`)
  return data
}

export async function approveContract(id: string, payload: ApprovePayload): Promise<Contract> {
  const { data } = await apiClient.post<Contract>(`/contract/${id}/approve`, payload)
  return data
}

export async function listContracts(): Promise<ContractListResponse> {
  const { data } = await apiClient.get<ContractListResponse>('/contract/')
  return data
}
