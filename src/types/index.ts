export interface Project {
  id: number
  name: string
  location: string
  budget: number
  status: 'ACTIVE' | 'COMPLETED' | 'ON_HOLD'
  created_at: string
}

export interface ProjectCreate {
  name: string
  location: string
  budget: number
  status?: 'ACTIVE' | 'COMPLETED' | 'ON_HOLD'
}

export interface Expense {
  id: number
  project_id: number
  date: string
  expense_type: 'LABOUR' | 'MISTRI' | 'OVERTIME_LABOUR' | 'OVERTIME_MISTRI' | 'DAILY_WAGE_LABOUR' | 'DAILY_WAGE_MISTRI' | 'SUPERVISOR_PAYMENT' | 'CONTRACTOR' | 'ENGINEER' | 'MISCELLANEOUS';
  description: string
  amount: number
  payment_mode: 'CASH' | 'ONLINE' | 'CHEQUE' | 'RTGS'
  paid_to: string
  // Conditional fields for rate-based calculation (LABOUR, MISTRI)
  count?: number
  rate_per_head?: number
  // Quantity field for miscellaneous items
  quantity?: string
  // Material tracking fields
  amount_paid?: number
  amount_pending?: number
  // Miscellaneous expense fields
  miscellaneous_type?: string
  material_name?: string
  // Supervisor notes
  notes?: string
  // Issue flagging
  needs_attention?: number
  created_at: string
}

export interface ExpenseCreate {
  project_id: number
  date?: string
  expense_type: 'LABOUR' | 'MISTRI' | 'OVERTIME_LABOUR' | 'OVERTIME_MISTRI' | 'DAILY_WAGE_LABOUR' | 'DAILY_WAGE_MISTRI' | 'SUPERVISOR_PAYMENT' | 'CONTRACTOR' | 'ENGINEER' | 'MISCELLANEOUS';
  description: string
  amount: number
  payment_mode: 'CASH' | 'ONLINE' | 'CHEQUE' | 'RTGS'
  paid_to: string
  // Conditional fields
  count?: number
  rate_per_head?: number
  quantity?: string
  amount_paid?: number
  amount_pending?: number
  // Miscellaneous expense fields
  miscellaneous_type?: string
  material_name?: string
  // Supervisor notes
  notes?: string
  // Issue flagging
  needs_attention?: boolean
}

export interface Material {
  id: number
  project_id: number
  date: string
  material_type: 'CEMENT' | 'SAND' | 'BRICKS' | 'STEEL' | 'GRAVEL' | 'STONE' | 'OTHER'
  quantity: number
  unit: 'BAG' | 'CUBIC_METER' | 'TONNE' | 'BRASS' | 'KG' | 'TRUCK' | 'OTHER'
  rate_per_unit: number
  total_amount: number
  supplier: string
  vehicle_no?: string
  payment_made: number
  balance_pending: number
  photo_url?: string
  created_at: string
}

export interface MaterialCreate {
  project_id: number
  date?: string
  material_type: 'CEMENT' | 'SAND' | 'BRICKS' | 'STEEL' | 'GRAVEL' | 'STONE' | 'OTHER'
  quantity: number
  unit: 'BAG' | 'CUBIC_METER' | 'TONNE' | 'BRASS' | 'KG' | 'TRUCK' | 'OTHER'
  rate_per_unit: number
  supplier: string
  vehicle_no?: string
  payment_made?: number
  photo_url?: string
}

export interface DashboardSummary {
  today_total_expenses: number
  today_materials_count: number
  today_workers_count: number
  today_skilled_count: number
  today_unskilled_count: number
  today_overtime_count: number
  today_overtime_cost: number
}

export interface ContractorPayment {
  id: number
  project_id: number
  date: string
  paid_amount: number
  notes?: string
  created_at: string
}

export interface ContractorPaymentCreate {
  project_id: number
  date?: string
  paid_amount: number
  notes?: string
}

export interface ExpenseSummaryByType {
  expense_type: string
  total_amount: number
}

export interface ExpenseSummaryByProject {
  project_id: number
  project_name: string
  total_expenses: number
  budget: number
  budget_used_percentage: number
}
// ============= PAYMENT STATUS TYPES =============

export interface Payable {
  id: number
  project_id: number
  vendor_name: string
  vendor_type: string
  total_amount: number
  paid_amount: number
  pending_amount: number
  bill_number?: string
  description: string
  due_date?: string
  created_at: string
  updated_at?: string
}

export interface PayableCreate {
  project_id: number
  vendor_name: string
  vendor_type: string
  total_amount: number
  paid_amount?: number
  bill_number?: string
  description: string
  due_date?: string
  payment_mode?: string
  notes?: string
}

export interface Receivable {
  id: number
  project_id: number
  client_name: string
  bill_number: string
  bill_type: string
  total_amount: number
  received_amount: number
  pending_amount: number
  bill_date: string
  expected_date?: string
  status: string
  notes?: string
  created_at: string
  updated_at?: string
}

export interface ReceivableCreate {
  project_id: number
  client_name: string
  bill_number: string
  work_description: string
  total_amount: number
  received_amount?: number
  bill_date?: string
  expected_date?: string
  payment_mode?: string
  notes?: string
}

export interface AdvancePayment {
  id: number
  project_id: number
  recipient_name: string
  recipient_type: string
  advance_amount: number
  used_amount: number
  balance_amount: number
  given_date: string
  payment_mode: string
  purpose: string
  notes?: string
  created_at: string
  updated_at?: string
}

export interface AdvancePaymentCreate {
  project_id: number
  recipient_name: string
  recipient_type: string
  advance_amount: number
  used_amount?: number
  given_date?: string
  payment_mode?: string
  purpose: string
  notes?: string
}

export interface PaymentStatusSummary {
  total_payable: number
  total_receivable: number
  total_advance_balance: number
  net_position: number
  payables_count: number
  receivables_count: number
  advances_count: number
}

// Cash Ledger Types
export interface CashLedger {
  id: number
  project_id: number
  date: string
  opening_balance: number
  cash_received: number
  cash_received_from?: string
  cash_spent: number
  closing_balance: number
  notes?: string
  created_at: string
}

export interface CashReceivedCreate {
  project_id: number
  amount: number
  received_from: string
  notes?: string
}

export interface CashSummary {
  date: string
  opening_balance: number
  cash_received: number
  cash_received_from?: string
  cash_spent: number
  closing_balance: number
  needs_replenishment: boolean
  days_of_cash_available?: number
}

// Flagged Issues Types
export interface FlaggedExpense {
  id: number
  project_id: number
  project_name: string
  date: string
  expense_type: string
  description: string
  amount: number
  paid_to: string
  notes?: string
}