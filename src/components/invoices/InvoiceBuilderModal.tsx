import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Invoice, InvoiceItem, InvoiceStatus } from '../../types/database';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/Toast';
import { Plus, Trash2, Receipt, DollarSign } from 'lucide-react';
import { formatCurrency } from '../../lib/utils';

interface InvoiceBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultClientId?: string;
  invoiceToEdit?: Invoice | null;
}

export const InvoiceBuilderModal: React.FC<InvoiceBuilderModalProps> = ({
  isOpen,
  onClose,
  defaultClientId,
  invoiceToEdit,
}) => {
  const { clients, addInvoice, updateInvoice } = useCRM();
  const { user, organization } = useAuth();
  const { success, error } = useToast();

  const [clientId, setClientId] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]
  );
  const [status, setStatus] = useState<InvoiceStatus>('pending');
  const [taxRate, setTaxRate] = useState('8.5');
  const [notes, setNotes] = useState('');

  const [items, setItems] = useState<Omit<InvoiceItem, 'id' | 'invoice_id' | 'created_at'>[]>([
    { description: 'SaaS Software Engineering & Implementation', quantity: 1, unit_price: 10000, amount: 10000 },
  ]);

  useEffect(() => {
    if (invoiceToEdit) {
      setClientId(invoiceToEdit.client_id);
      setInvoiceNumber(invoiceToEdit.invoice_number);
      setIssueDate(invoiceToEdit.issue_date);
      setDueDate(invoiceToEdit.due_date);
      setStatus(invoiceToEdit.status);
      setTaxRate(String(invoiceToEdit.tax_rate));
      setNotes(invoiceToEdit.notes || '');
      if (invoiceToEdit.items && invoiceToEdit.items.length > 0) {
        setItems(
          invoiceToEdit.items.map((i) => ({
            description: i.description,
            quantity: i.quantity,
            unit_price: i.unit_price,
            amount: i.amount,
          }))
        );
      }
    } else {
      setClientId(defaultClientId || clients[0]?.id || '');
      setInvoiceNumber(`INV-2026-${Math.floor(100 + Math.random() * 900)}`);
      setIssueDate(new Date().toISOString().split('T')[0]);
      setDueDate(new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]);
      setStatus('pending');
      setTaxRate('8.5');
      setNotes('Thank you for your business. Payment is requested within 15 days.');
      setItems([
        { description: 'SaaS Development & Integration Sprint', quantity: 1, unit_price: 12000, amount: 12000 },
      ]);
    }
  }, [invoiceToEdit, isOpen, defaultClientId, clients]);

  const handleItemChange = (index: number, field: string, val: any) => {
    setItems((prev) => {
      const next = [...prev];
      const item = { ...next[index], [field]: val };
      if (field === 'quantity' || field === 'unit_price') {
        const qty = field === 'quantity' ? parseFloat(val) || 0 : item.quantity;
        const price = field === 'unit_price' ? parseFloat(val) || 0 : item.unit_price;
        item.amount = qty * price;
      }
      next[index] = item;
      return next;
    });
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { description: 'Consulting & Technical Deliverables', quantity: 1, unit_price: 2500, amount: 2500 },
    ]);
  };

  const removeItem = (index: number) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const subtotal = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const taxAmount = (subtotal * (parseFloat(taxRate) || 0)) / 100;
  const totalAmount = subtotal + taxAmount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId) {
      error('Validation Error', 'Select a client account.');
      return;
    }
    if (!invoiceNumber.trim()) {
      error('Validation Error', 'Invoice number is required.');
      return;
    }

    const invoicePayload = {
      organization_id: organization?.id || '',
      client_id: clientId,
      invoice_number: invoiceNumber.trim(),
      issue_date: issueDate,
      due_date: dueDate,
      status,
      subtotal,
      tax_rate: parseFloat(taxRate) || 0,
      tax_amount: taxAmount,
      total_amount: totalAmount,
      notes: notes.trim() || undefined,
      created_by: user?.id,
      items: items.map((it, idx) => ({
        id: `item-${Date.now()}-${idx}`,
        invoice_id: invoiceToEdit ? invoiceToEdit.id : '',
        description: it.description,
        quantity: Number(it.quantity),
        unit_price: Number(it.unit_price),
        amount: Number(it.amount),
        created_at: new Date().toISOString(),
      })),
    };

    if (invoiceToEdit) {
      updateInvoice(invoiceToEdit.id, invoicePayload);
      success('Invoice Updated', `Saved changes for ${invoiceNumber}.`);
    } else {
      addInvoice(invoicePayload);
      success('Invoice Created', `Issued invoice ${invoiceNumber}.`);
    }

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={invoiceToEdit ? `Edit Invoice ${invoiceNumber}` : 'Create Commercial Invoice'}
      description="Issue professional itemized billing invoice with automatic tax calculations."
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-foreground">Client Account *</label>
            <select
              required
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            >
              <option value="">Select client...</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.company} ({c.name})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Invoice Reference # *</label>
            <input
              type="text"
              required
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-semibold text-foreground">Issue Date</label>
            <input
              type="date"
              required
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Payment Due Date</label>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Payment Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
            >
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="partially_paid">Partially Paid</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        {/* Dynamic Line Items */}
        <div className="pt-2 border-t border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-foreground">Itemized Services & Deliverables</span>
            <Button type="button" variant="outline" size="sm" onClick={addItem} className="h-7 text-xs gap-1">
              <Plus className="w-3 h-3" /> Add Item
            </Button>
          </div>

          <div className="space-y-2">
            {items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  placeholder="Service description..."
                  value={item.description}
                  onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                  className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                />
                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Qty"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                  className="w-16 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-center focus:ring-1 focus:ring-primary focus:outline-none"
                />
                <input
                  type="number"
                  min="0"
                  step="50"
                  placeholder="Price"
                  value={item.unit_price}
                  onChange={(e) => handleItemChange(idx, 'unit_price', e.target.value)}
                  className="w-24 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-right focus:ring-1 focus:ring-primary focus:outline-none"
                />
                <div className="w-24 text-right text-xs font-bold text-foreground pr-1">
                  {formatCurrency(item.amount)}
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  disabled={items.length === 1}
                  className="p-1 rounded text-muted-foreground hover:text-rose-500 disabled:opacity-30"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Totals & Tax Calculation */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pt-3 border-t border-border">
          <div className="sm:max-w-xs flex-1">
            <label className="text-xs font-semibold text-foreground">Terms / Remittance Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="w-full sm:w-64 space-y-1.5 text-xs p-3 rounded-xl border border-border bg-muted/20">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span className="font-semibold text-foreground">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Tax Rate (%)</span>
              <input
                type="number"
                min="0"
                step="0.1"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                className="w-14 rounded border border-border bg-background px-1.5 py-0.5 text-xs text-right"
              />
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Tax Amount</span>
              <span className="font-semibold text-foreground">{formatCurrency(taxAmount)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-foreground pt-1.5 border-t border-border">
              <span>Total Due</span>
              <span className="text-primary">{formatCurrency(totalAmount)}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm">
            {invoiceToEdit ? 'Save Invoice' : 'Create Invoice'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
