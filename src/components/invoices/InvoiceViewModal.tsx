import React, { useRef } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Invoice, Client } from '../../types/database';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate, getInvoiceStatusColor } from '../../lib/utils';
import { Printer, Download, Building2, CheckCircle2 } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useToast } from '../ui/Toast';

interface InvoiceViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
  onRecordPayment: (invoice: Invoice) => void;
}

export const InvoiceViewModal: React.FC<InvoiceViewModalProps> = ({
  isOpen,
  onClose,
  invoice,
  onRecordPayment,
}) => {
  const { clients } = useCRM();
  const { organization } = useAuth();
  const { success } = useToast();
  const invoiceRef = useRef<HTMLDivElement>(null);

  if (!invoice) return null;

  const client = clients.find((c) => c.id === invoice.client_id);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    try {
      const doc = new jsPDF();

      doc.setFontSize(22);
      doc.text(organization?.name || 'ClientFlow CRM', 14, 20);

      doc.setFontSize(10);
      doc.text(`Invoice: ${invoice.invoice_number}`, 14, 28);
      doc.text(`Issue Date: ${formatDate(invoice.issue_date)}`, 14, 34);
      doc.text(`Due Date: ${formatDate(invoice.due_date)}`, 14, 40);
      doc.text(`Status: ${invoice.status.toUpperCase()}`, 14, 46);

      doc.text('Bill To:', 140, 28);
      doc.setFontSize(11);
      doc.text(client?.company || 'Client Organization', 140, 34);
      doc.setFontSize(9);
      doc.text(`Attn: ${client?.name || ''}`, 140, 40);
      doc.text(client?.email || '', 140, 46);

      // Line items table header
      let y = 60;
      doc.setFillColor(240, 240, 240);
      doc.rect(14, y, 182, 8, 'F');
      doc.setFontSize(10);
      doc.text('Description', 16, y + 6);
      doc.text('Qty', 120, y + 6);
      doc.text('Unit Price', 140, y + 6);
      doc.text('Amount', 170, y + 6);

      y += 14;
      if (invoice.items) {
        invoice.items.forEach((item) => {
          doc.text(item.description, 16, y);
          doc.text(String(item.quantity), 122, y);
          doc.text(formatCurrency(item.unit_price), 140, y);
          doc.text(formatCurrency(item.amount), 170, y);
          y += 8;
        });
      }

      y += 10;
      doc.line(14, y, 196, y);
      y += 8;
      doc.text(`Subtotal: ${formatCurrency(invoice.subtotal)}`, 140, y);
      y += 6;
      doc.text(`Tax (${invoice.tax_rate}%): ${formatCurrency(invoice.tax_amount)}`, 140, y);
      y += 8;
      doc.setFontSize(12);
      doc.text(`Total Due: ${formatCurrency(invoice.total_amount)}`, 140, y);

      doc.save(`${invoice.invoice_number}.pdf`);
      success('PDF Generated', `Downloaded ${invoice.invoice_number}.pdf.`);
    } catch (e) {
      console.error(e);
      window.print();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Invoice ${invoice.invoice_number}`}
      description="Commercial Billing Document"
      maxWidth="4xl"
    >
      <div className="space-y-4">
        {/* Modal Controls */}
        <div className="flex items-center justify-between no-print pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${getInvoiceStatusColor(
                invoice.status
              )}`}
            >
              {invoice.status}
            </span>
            {invoice.status !== 'paid' && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onRecordPayment(invoice)}
                className="gap-1.5 h-7 text-xs text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/10"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Record Payment
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={handlePrint} className="gap-1.5 h-8 text-xs">
              <Printer className="w-3.5 h-3.5" />
              Print
            </Button>
            <Button size="sm" onClick={handleDownloadPDF} className="gap-1.5 h-8 text-xs">
              <Download className="w-3.5 h-3.5" />
              Download PDF
            </Button>
          </div>
        </div>

        {/* Printable Invoice Paper Sheet */}
        <div
          id="printable-invoice"
          ref={invoiceRef}
          className="p-8 rounded-xl border border-border bg-card text-foreground shadow-xs space-y-6"
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-border pb-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                {organization?.name || 'Apex Growth Solutions'}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">{organization?.domain || 'crm.clientflow.io'}</p>
              <p className="text-xs text-muted-foreground">Finance & Billing Department</p>
            </div>

            <div className="text-left sm:text-right">
              <h3 className="text-2xl font-bold text-primary tracking-tight">INVOICE</h3>
              <p className="text-xs font-bold text-foreground mt-1"># {invoice.invoice_number}</p>
              <p className="text-xs text-muted-foreground">Issued: {formatDate(invoice.issue_date)}</p>
              <p className="text-xs text-muted-foreground">Due: {formatDate(invoice.due_date)}</p>
            </div>
          </div>

          {/* Billed To & From */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div>
              <p className="font-semibold text-muted-foreground uppercase text-[10px] tracking-wider mb-1">
                Billed To:
              </p>
              <p className="text-sm font-bold text-foreground">{client?.company || 'Client Organization'}</p>
              <p className="text-muted-foreground">Attn: {client?.name}</p>
              <p className="text-muted-foreground">{client?.email}</p>
              {client?.address && <p className="text-muted-foreground">{client.address}</p>}
            </div>

            <div className="sm:text-right">
              <p className="font-semibold text-muted-foreground uppercase text-[10px] tracking-wider mb-1">
                Payment Remittance Details:
              </p>
              <p className="text-muted-foreground">Bank: J.P. Morgan Chase N.A.</p>
              <p className="text-muted-foreground">Routing: 021000021</p>
              <p className="text-muted-foreground">Account: 8821-9941-2010</p>
              <p className="text-muted-foreground">Reference: {invoice.invoice_number}</p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/40 font-semibold text-muted-foreground">
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3 text-center w-20">Qty</th>
                  <th className="py-2.5 px-3 text-right w-28">Unit Price</th>
                  <th className="py-2.5 px-3 text-right w-28">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {invoice.items && invoice.items.length > 0 ? (
                  invoice.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 px-3 font-medium text-foreground">{item.description}</td>
                      <td className="py-3 px-3 text-center text-muted-foreground">{item.quantity}</td>
                      <td className="py-3 px-3 text-right text-muted-foreground">
                        {formatCurrency(item.unit_price)}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-foreground">
                        {formatCurrency(item.amount)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-muted-foreground">
                      No line items
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Totals Section */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pt-4 border-t border-border">
            <div className="text-xs text-muted-foreground max-w-sm">
              <p className="font-semibold text-foreground mb-1">Payment Terms & Notes:</p>
              <p className="leading-relaxed italic">
                {invoice.notes || 'Payment is requested via wire transfer or credit card.'}
              </p>
            </div>

            <div className="w-full sm:w-60 space-y-1.5 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-semibold text-foreground">{formatCurrency(invoice.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax ({invoice.tax_rate}%)</span>
                <span className="font-semibold text-foreground">{formatCurrency(invoice.tax_amount)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-foreground pt-2 border-t border-border">
                <span>Total Due</span>
                <span className="text-primary">{formatCurrency(invoice.total_amount)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2 no-print">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
