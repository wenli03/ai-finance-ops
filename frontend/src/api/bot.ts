import apiClient from './index'
import type { BotResponse } from '../types'

export async function sendBotMessage(message: string): Promise<BotResponse> {
  const { data } = await apiClient.post<BotResponse>('/bot/notify/test', { message })
  return data
}
