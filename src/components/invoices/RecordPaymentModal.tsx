import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Invoice, PaymentMethod } from '../../types/database';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/Toast';
import { CheckCircle2, DollarSign } from 'lucide-react';
import { formatCurrency } from '../../lib/utils';

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  isOpen,
  onClose,
  invoice,
}) => {
  const { recordPayment } = useCRM();
  const { organization } = useAuth();
  const { success, error } = useToast();

  const [amount, setAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank_transfer');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (invoice) {
      setAmount(String(invoice.total_amount));
      setReferenceNumber(`WIRE-${Math.floor(100000 + Math.random() * 900000)}`);
    }
  }, [invoice, isOpen]);

  if (!invoice) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const paidAmount = parseFloat(amount);
    if (!paidAmount || paidAmount <= 0) {
      error('Validation Error', 'Enter a valid payment amount.');
      return;
    }

    recordPayment({
      organization_id: organization?.id || '',
      invoice_id: invoice.id,
      amount: paidAmount,
      payment_date: paymentDate,
      payment_method: paymentMethod,
      reference_number: referenceNumber.trim() || undefined,
      notes: notes.trim() || undefined,
    });

    success('Payment Recorded! 💰', `Logged ${formatCurrency(paidAmount)} for ${invoice.invoice_number}.`);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Record Payment for ${invoice.invoice_number}`}
      description={`Total invoice balance: ${formatCurrency(invoice.total_amount)}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-foreground">Payment Amount ($) *</label>
            <input
              type="number"
              min="1"
              step="any"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none font-bold"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Date Received *</label>
            <input
              type="date"
              required
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-foreground">Payment Channel</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
            >
              <option value="bank_transfer">Wire / Bank Transfer</option>
              <option value="stripe">Stripe</option>
              <option value="credit_card">Credit Card</option>
              <option value="paypal">PayPal</option>
              <option value="cash">Cash / Check</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Transaction Reference #</label>
            <input
              type="text"
              placeholder="e.g. WIRE-88194"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-foreground">Remittance Notes</label>
          <textarea
            rows={2}
            placeholder="Deposit notes, bank confirmation..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" className="bg-emerald-600 hover:bg-emerald-700 gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Confirm Payment
          </Button>
        </div>
      </form>
    </Modal>
  );
};
