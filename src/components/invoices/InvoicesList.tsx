import React, { useState, useMemo } from 'react';
import {
  Receipt,
  Plus,
  Search,
  Download,
  Printer,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Edit,
  Trash2,
  Building,
} from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { InvoiceBuilderModal } from './InvoiceBuilderModal';
import { InvoiceViewModal } from './InvoiceViewModal';
import { RecordPaymentModal } from './RecordPaymentModal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { useCRM } from '../../context/CRMContext';
import { useToast } from '../ui/Toast';
import { Invoice, InvoiceStatus } from '../../types/database';
import { formatCurrency, formatDate, getInvoiceStatusColor, exportToCSV } from '../../lib/utils';

export const InvoicesList: React.FC = () => {
  const { invoices, clients, deleteInvoice } = useCRM();
  const { success } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [recordingPaymentInvoice, setRecordingPaymentInvoice] = useState<Invoice | null>(null);
  const [deletingInvoiceId, setDeletingInvoiceId] = useState<string | null>(null);

  // Financial aggregates
  const totalInvoiced = invoices.reduce((sum, i) => sum + Number(i.total_amount), 0);
  const totalPaid = invoices
    .filter((i) => i.status === 'paid')
    .reduce((sum, i) => sum + Number(i.total_amount), 0);
  const totalPending = invoices
    .filter((i) => i.status === 'pending')
    .reduce((sum, i) => sum + Number(i.total_amount), 0);
  const totalOverdue = invoices
    .filter((i) => i.status === 'overdue')
    .reduce((sum, i) => sum + Number(i.total_amount), 0);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const client = clients.find((c) => c.id === inv.client_id);
      const matchesSearch =
        inv.invoice_number.toLowerCase().includes(search.toLowerCase()) ||
        (client && client.company.toLowerCase().includes(search.toLowerCase()));

      const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [invoices, clients, search, statusFilter]);

  const handleExportCSV = () => {
    exportToCSV('invoices-export', invoices);
    success('Export Complete', 'Exported invoices list to CSV.');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Invoices & Billing</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Issue commercial invoices, track overdue payments, export PDFs, and record wire receipts.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-1.5">
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>

          <Button size="sm" onClick={() => setIsBuilderOpen(true)} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            New Invoice
          </Button>
        </div>
      </div>

      {/* Financial Health Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-border bg-card">
          <p className="text-xs text-muted-foreground">Total Invoiced</p>
          <p className="text-xl font-bold text-foreground mt-1">{formatCurrency(totalInvoiced)}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">{invoices.length} invoices generated</p>
        </div>

        <div className="p-4 rounded-xl border border-border bg-card">
          <p className="text-xs text-muted-foreground">Collected Revenue</p>
          <p className="text-xl font-bold text-emerald-600 mt-1">{formatCurrency(totalPaid)}</p>
          <p className="text-[11px] text-emerald-600/80 font-medium mt-0.5">Cleared in account</p>
        </div>

        <div className="p-4 rounded-xl border border-border bg-card">
          <p className="text-xs text-muted-foreground">Pending Payment</p>
          <p className="text-xl font-bold text-amber-600 mt-1">{formatCurrency(totalPending)}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Awaiting due dates</p>
        </div>

        <div className="p-4 rounded-xl border border-border bg-card">
          <p className="text-xs text-muted-foreground">Overdue Balance</p>
          <p className="text-xl font-bold text-rose-600 mt-1">{formatCurrency(totalOverdue)}</p>
          <p className="text-[11px] text-rose-600/80 font-medium mt-0.5">Action required</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by invoice # or client name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-muted/40 border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-card border border-border text-foreground rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="partially_paid">Partially Paid</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Invoices Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 font-semibold text-muted-foreground uppercase text-[11px] tracking-wider">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Issue Date</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-muted-foreground">
                    <Receipt className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="font-semibold">No invoices found matching criteria</p>
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const client = clients.find((c) => c.id === inv.client_id);

                  return (
                    <tr key={inv.id} className="hover:bg-muted/30 transition-colors">
                      {/* Invoice # */}
                      <td className="py-3 px-4 font-bold text-foreground">
                        <button
                          onClick={() => setViewingInvoice(inv)}
                          className="hover:text-primary transition-colors text-left"
                        >
                          {inv.invoice_number}
                        </button>
                      </td>

                      {/* Client */}
                      <td className="py-3 px-4 font-semibold text-foreground">
                        {client ? client.company : 'Client Account'}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${getInvoiceStatusColor(
                            inv.status
                          )}`}
                        >
                          {inv.status}
                        </span>
                      </td>

                      {/* Issue Date */}
                      <td className="py-3 px-4 text-muted-foreground">{formatDate(inv.issue_date)}</td>

                      {/* Due Date */}
                      <td className="py-3 px-4 text-muted-foreground font-medium">
                        {formatDate(inv.due_date)}
                      </td>

                      {/* Amount */}
                      <td className="py-3 px-4 text-right font-bold text-foreground">
                        {formatCurrency(inv.total_amount)}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {inv.status !== 'paid' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setRecordingPaymentInvoice(inv)}
                              className="h-7 px-2 text-[11px] gap-1 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/10"
                              title="Record Payment"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              Pay
                            </Button>
                          )}
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setViewingInvoice(inv)}
                            className="h-7 w-7 text-muted-foreground hover:text-foreground"
                            title="View / PDF"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setEditingInvoice(inv)}
                            className="h-7 w-7 text-muted-foreground hover:text-foreground"
                            title="Edit"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setDeletingInvoiceId(inv.id)}
                            className="h-7 w-7 text-muted-foreground hover:text-rose-500"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Invoice Builder Modal */}
      <InvoiceBuilderModal
        isOpen={isBuilderOpen}
        onClose={() => setIsBuilderOpen(false)}
      />

      {/* Edit Invoice Modal */}
      {editingInvoice && (
        <InvoiceBuilderModal
          isOpen={Boolean(editingInvoice)}
          onClose={() => setEditingInvoice(null)}
          invoiceToEdit={editingInvoice}
        />
      )}

      {/* View Printable / PDF Invoice */}
      {viewingInvoice && (
        <InvoiceViewModal
          isOpen={Boolean(viewingInvoice)}
          onClose={() => setViewingInvoice(null)}
          invoice={viewingInvoice}
          onRecordPayment={(inv) => {
            setViewingInvoice(null);
            setRecordingPaymentInvoice(inv);
          }}
        />
      )}

      {/* Record Payment Modal */}
      {recordingPaymentInvoice && (
        <RecordPaymentModal
          isOpen={Boolean(recordingPaymentInvoice)}
          onClose={() => setRecordingPaymentInvoice(null)}
          invoice={recordingPaymentInvoice}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingInvoiceId)}
        onClose={() => setDeletingInvoiceId(null)}
        title="Delete Invoice"
        description="Are you sure you want to delete this invoice? Recorded payments will remain in ledger."
        onConfirm={() => {
          if (deletingInvoiceId) {
            deleteInvoice(deletingInvoiceId);
            success('Invoice Removed', 'Invoice was deleted.');
          }
        }}
      />
    </div>
  );
};
