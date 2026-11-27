import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO, isValid } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return '—';
  try {
    const d = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
    if (!isValid(d)) return '—';
    return format(d, 'MMM d, yyyy');
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString?: string | null): string {
  if (!dateString) return '—';
  try {
    const d = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
    if (!isValid(d)) return '—';
    return format(d, 'MMM d, yyyy h:mm a');
  } catch {
    return dateString;
  }
}

export function exportToCSV(filename: string, rows: Record<string, any>[]) {
  if (!rows || !rows.length) return;
  const separator = ',';
  const keys = Object.keys(rows[0]);
  const csvContent =
    keys.join(separator) +
    '\n' +
    rows
      .map((row) => {
        return keys
          .map((k) => {
            let cell = row[k] === null || row[k] === undefined ? '' : row[k];
            cell = cell instanceof Date ? cell.toLocaleString() : cell.toString();
            cell = cell.replace(/"/g, '""');
            if (cell.search(/("|,|\n)/g) >= 0) {
              cell = `"${cell}"`;
            }
            return cell;
          })
          .join(separator);
      })
      .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export function getLeadStatusColor(status: string) {
  switch (status) {
    case 'new':
      return 'bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-400';
    case 'contacted':
      return 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20 dark:text-indigo-400';
    case 'qualified':
      return 'bg-purple-500/10 text-purple-600 border-purple-500/20 dark:text-purple-400';
    case 'proposal_sent':
      return 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400';
    case 'negotiation':
      return 'bg-orange-500/10 text-orange-600 border-orange-500/20 dark:text-orange-400';
    case 'won':
      return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400';
    case 'lost':
      return 'bg-rose-500/10 text-rose-600 border-rose-500/20 dark:text-rose-400';
    default:
      return 'bg-slate-500/10 text-slate-600 border-slate-500/20 dark:text-slate-400';
  }
}

export function getDealStageColor(stage: string) {
  switch (stage) {
    case 'lead':
      return 'border-t-blue-500';
    case 'contacted':
      return 'border-t-indigo-500';
    case 'demo_scheduled':
      return 'border-t-cyan-500';
    case 'proposal_sent':
      return 'border-t-amber-500';
    case 'negotiation':
      return 'border-t-orange-500';
    case 'closed_won':
      return 'border-t-emerald-500';
    case 'closed_lost':
      return 'border-t-rose-500';
    default:
      return 'border-t-slate-400';
  }
}

export function getPriorityBadgeColor(priority: string) {
  switch (priority) {
    case 'urgent':
      return 'bg-rose-500/10 text-rose-600 border-rose-500/20 dark:text-rose-400 font-semibold';
    case 'high':
      return 'bg-orange-500/10 text-orange-600 border-orange-500/20 dark:text-orange-400';
    case 'medium':
      return 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400';
    case 'low':
      return 'bg-slate-500/10 text-slate-600 border-slate-500/20 dark:text-slate-400';
    default:
      return 'bg-slate-500/10 text-slate-600 border-slate-500/20';
  }
}

export function getInvoiceStatusColor(status: string) {
  switch (status) {
    case 'paid':
      return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400';
    case 'pending':
      return 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400';
    case 'overdue':
      return 'bg-rose-500/10 text-rose-600 border-rose-500/20 dark:text-rose-400 font-medium';
    case 'partially_paid':
      return 'bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-400';
    case 'draft':
      return 'bg-slate-500/10 text-slate-600 border-slate-500/20 dark:text-slate-400';
    default:
      return 'bg-slate-500/10 text-slate-600 border-slate-500/20';
  }
}
