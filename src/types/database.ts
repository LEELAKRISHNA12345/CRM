export type UserRole = 'owner' | 'admin' | 'member' | 'viewer';
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'proposal_sent' | 'negotiation' | 'won' | 'lost';
export type LeadSource = 'website' | 'referral' | 'linkedin' | 'cold_outreach' | 'event' | 'inbound' | 'other';
export type ClientStatus = 'active' | 'inactive' | 'churned';
export type DealStage = 'lead' | 'contacted' | 'demo_scheduled' | 'proposal_sent' | 'negotiation' | 'closed_won' | 'closed_lost';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';
export type TaskRelatedType = 'lead' | 'client' | 'deal' | 'project' | 'general';
export type ProjectStatus = 'planning' | 'in_progress' | 'in_review' | 'completed' | 'on_hold';
export type ActivityType = 'call' | 'email' | 'meeting' | 'whatsapp' | 'note' | 'status_change';
export type InvoiceStatus = 'paid' | 'pending' | 'overdue' | 'partially_paid' | 'draft';
export type PaymentMethod = 'bank_transfer' | 'stripe' | 'credit_card' | 'cash' | 'paypal';
export type NotificationType = 'info' | 'success' | 'warning' | 'reminder';

export interface Profile {
  id: string;
  organization_id: string;
  full_name: string;
  email: string;
  avatar_url?: string;
  phone?: string;
  role: UserRole;
  department?: string;
  status: 'active' | 'inactive' | 'invited';
  created_at: string;
  updated_at: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  domain?: string;
  logo_url?: string;
  plan: string;
  currency: string;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  organization_id: string;
  name: string;
  company: string;
  email: string;
  phone?: string;
  website?: string;
  address?: string;
  industry?: string;
  status: ClientStatus;
  total_revenue: number;
  internal_notes?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface Lead {
  id: string;
  organization_id: string;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  source: LeadSource;
  budget: number;
  requirements?: string;
  notes?: string;
  status: LeadStatus;
  assigned_to?: string;
  converted_to_client_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Deal {
  id: string;
  organization_id: string;
  title: string;
  client_id?: string;
  lead_id?: string;
  value: number;
  stage: DealStage;
  probability: number;
  expected_close_date?: string;
  assigned_to?: string;
  lost_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  organization_id: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  due_date?: string;
  assigned_to?: string;
  related_type?: TaskRelatedType;
  related_id?: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectMilestone {
  id: string;
  project_id: string;
  title: string;
  due_date?: string;
  completed: boolean;
  order_index: number;
  created_at: string;
}

export interface Project {
  id: string;
  organization_id: string;
  client_id: string;
  name: string;
  description?: string;
  budget: number;
  deadline?: string;
  status: ProjectStatus;
  progress: number;
  created_by?: string;
  milestones?: ProjectMilestone[];
  created_at: string;
  updated_at: string;
}

export interface Activity {
  id: string;
  organization_id: string;
  type: ActivityType;
  title: string;
  description?: string;
  duration_minutes?: number;
  outcome?: string;
  related_type: 'lead' | 'client' | 'deal' | 'project';
  related_id: string;
  performed_by?: string;
  created_at: string;
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
  created_at: string;
}

export interface Invoice {
  id: string;
  organization_id: string;
  client_id: string;
  invoice_number: string;
  issue_date: string;
  due_date: string;
  status: InvoiceStatus;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
  notes?: string;
  created_by?: string;
  items?: InvoiceItem[];
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  organization_id: string;
  invoice_id: string;
  amount: number;
  payment_date: string;
  payment_method: PaymentMethod;
  reference_number?: string;
  notes?: string;
  created_at: string;
}

export interface Notification {
  id: string;
  organization_id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  link?: string;
  created_at: string;
}
