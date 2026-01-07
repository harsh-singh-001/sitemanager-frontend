import axios from 'axios'
import type { Payable, PayableCreate, Receivable, ReceivableCreate, AdvancePayment, AdvancePaymentCreate, PaymentStatusSummary } from '../types'

const API_URL = 'http://127.0.0.1:8000/payment-status'

// ========== PAYABLES (We Owe) ==========

export const getPayables = async (projectId?: number): Promise<Payable[]> => {
  const params = projectId ? { project_id: projectId } : {}
  const response = await axios.get(`${API_URL}/payables`, { params })
  return response.data
}

export const createPayable = async (payable: PayableCreate): Promise<Payable> => {
  const response = await axios.post(`${API_URL}/payables`, payable)
  return response.data
}

export const updatePayable = async (id: number, update: { paid_amount: number }): Promise<Payable> => {
  const response = await axios.patch(`${API_URL}/payables/${id}`, update)
  return response.data
}

export const deletePayable = async (id: number): Promise<void> => {
  await axios.delete(`${API_URL}/payables/${id}`)
}

// ========== RECEIVABLES (They Owe Us) ==========

export const getReceivables = async (projectId?: number): Promise<Receivable[]> => {
  const params = projectId ? { project_id: projectId } : {}
  const response = await axios.get(`${API_URL}/receivables`, { params })
  return response.data
}

export const createReceivable = async (receivable: ReceivableCreate): Promise<Receivable> => {
  const response = await axios.post(`${API_URL}/receivables`, receivable)
  return response.data
}

export const updateReceivable = async (id: number, update: { received_amount: number; status?: string }): Promise<Receivable> => {
  const response = await axios.patch(`${API_URL}/receivables/${id}`, update)
  return response.data
}

export const deleteReceivable = async (id: number): Promise<void> => {
  await axios.delete(`${API_URL}/receivables/${id}`)
}

// ========== ADVANCES ==========

export const getAdvancePayments = async (projectId?: number): Promise<AdvancePayment[]> => {
  const params = projectId ? { project_id: projectId } : {}
  const response = await axios.get(`${API_URL}/advances`, { params })
  return response.data
}

export const createAdvancePayment = async (advance: AdvancePaymentCreate): Promise<AdvancePayment> => {
  const response = await axios.post(`${API_URL}/advances`, advance)
  return response.data
}

export const updateAdvancePayment = async (id: number, update: { used_amount: number }): Promise<AdvancePayment> => {
  const response = await axios.patch(`${API_URL}/advances/${id}`, update)
  return response.data
}

export const deleteAdvancePayment = async (id: number): Promise<void> => {
  await axios.delete(`${API_URL}/advances/${id}`)
}

// ========== SUMMARY ==========

export const getPaymentStatusSummary = async (projectId?: number): Promise<PaymentStatusSummary> => {
  const params = projectId ? { project_id: projectId } : {}
  const response = await axios.get(`${API_URL}/summary`, { params })
  return response.data
}
