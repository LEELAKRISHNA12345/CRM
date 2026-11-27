import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Lead } from '../../types/database';
import { formatCurrency } from '../../lib/utils';
import { Building2, TrendingUp, CheckCircle } from 'lucide-react';

interface ConvertLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead | null;
  onConvert: (leadId: string, dealValue?: number, expectedClose?: string) => void;
}

export const ConvertLeadModal: React.FC<ConvertLeadModalProps> = ({
  isOpen,
  onClose,
  lead,
  onConvert,
}) => {
  const [createDeal, setCreateDeal] = useState(true);
  const [dealValue, setDealValue] = useState(lead ? String(lead.budget) : '25000');
  const [expectedClose, setExpectedClose] = useState(
    new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  );

  if (!lead) return null;

  const handleConvert = (e: React.FormEvent) => {
    e.preventDefault();
    onConvert(
      lead.id,
      createDeal ? parseFloat(dealValue) || 0 : undefined,
      createDeal ? expectedClose : undefined
    );
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Convert Lead to Official Client"
      description={`Promote ${lead.name} from prospect to active customer account.`}
      maxWidth="md"
    >
      <form onSubmit={handleConvert} className="space-y-4">
        {/* Info card */}
        <div className="p-3.5 rounded-xl border border-border bg-muted/30 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <Building2 className="w-4 h-4 text-primary" />
            <span>{lead.company || lead.name}</span>
          </div>
          <p className="text-xs text-muted-foreground">{lead.email} | {lead.phone || 'No phone'}</p>
          <p className="text-xs text-muted-foreground">Original Source: <span className="capitalize font-medium text-foreground">{lead.source}</span></p>
        </div>

        {/* Create Deal Checkbox */}
        <div className="pt-2 border-t border-border">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={createDeal}
              onChange={(e) => setCreateDeal(e.target.checked)}
              className="mt-0.5 rounded border-border text-primary focus:ring-primary h-4 w-4"
            />
            <div>
              <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                Create associated Deal in Sales Pipeline
              </p>
              <p className="text-[11px] text-muted-foreground">
                Automatically places a deal in the Negotiation stage for this client.
              </p>
            </div>
          </label>
        </div>

        {createDeal && (
          <div className="grid grid-cols-2 gap-3 pl-6">
            <div>
              <label className="text-xs font-semibold text-foreground">Deal Value ($)</label>
              <input
                type="number"
                min="0"
                step="500"
                value={dealValue}
                onChange={(e) => setDealValue(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground">Expected Close</label>
              <input
                type="date"
                value={expectedClose}
                onChange={(e) => setExpectedClose(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" className="gap-1.5 bg-emerald-600 hover:bg-emerald-700">
            <CheckCircle className="w-3.5 h-3.5" />
            Confirm Conversion
          </Button>
        </div>
      </form>
    </Modal>
  );
};
