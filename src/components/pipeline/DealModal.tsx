import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Deal, DealStage } from '../../types/database';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/Toast';

interface DealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Deal, 'id' | 'created_at' | 'updated_at'>) => void;
  dealToEdit?: Deal | null;
}

export const DealModal: React.FC<DealModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  dealToEdit,
}) => {
  const { clients, leads } = useCRM();
  const { teamProfiles, organization } = useAuth();
  const { error } = useToast();

  const [title, setTitle] = useState('');
  const [clientId, setClientId] = useState('');
  const [leadId, setLeadId] = useState('');
  const [value, setValue] = useState('25000');
  const [stage, setStage] = useState<DealStage>('lead');
  const [probability, setProbability] = useState(50);
  const [expectedCloseDate, setExpectedCloseDate] = useState(
    new Date(Date.now() + 21 * 86400000).toISOString().split('T')[0]
  );
  const [assignedTo, setAssignedTo] = useState('');

  useEffect(() => {
    if (dealToEdit) {
      setTitle(dealToEdit.title);
      setClientId(dealToEdit.client_id || '');
      setLeadId(dealToEdit.lead_id || '');
      setValue(String(dealToEdit.value));
      setStage(dealToEdit.stage);
      setProbability(dealToEdit.probability);
      setExpectedCloseDate(
        dealToEdit.expected_close_date || new Date().toISOString().split('T')[0]
      );
      setAssignedTo(dealToEdit.assigned_to || '');
    } else {
      setTitle('');
      setClientId('');
      setLeadId('');
      setValue('25000');
      setStage('lead');
      setProbability(50);
      setExpectedCloseDate(new Date(Date.now() + 21 * 86400000).toISOString().split('T')[0]);
      setAssignedTo(teamProfiles[0]?.id || '');
    }
  }, [dealToEdit, isOpen, teamProfiles]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      error('Validation Error', 'Deal title is required.');
      return;
    }

    onSubmit({
      organization_id: organization?.id || '',
      title: title.trim(),
      client_id: clientId || undefined,
      lead_id: leadId || undefined,
      value: parseFloat(value) || 0,
      stage,
      probability: Number(probability),
      expected_close_date: expectedCloseDate,
      assigned_to: assignedTo || undefined,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={dealToEdit ? 'Edit Pipeline Deal' : 'Add Deal to Pipeline'}
      description="Track expected revenue, closing probability, and deal stages."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-foreground">Deal Title *</label>
          <input
            type="text"
            required
            placeholder="e.g. Enterprise SLA Migration Contract"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-foreground">Deal Value ($)</label>
            <input
              type="number"
              min="0"
              step="500"
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Probability ({probability}%)</label>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={probability}
              onChange={(e) => setProbability(Number(e.target.value))}
              className="mt-3 w-full accent-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-foreground">Current Stage</label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value as DealStage)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
            >
              <option value="lead">Lead</option>
              <option value="contacted">Contacted</option>
              <option value="demo_scheduled">Demo Scheduled</option>
              <option value="proposal_sent">Proposal Sent</option>
              <option value="negotiation">Negotiation</option>
              <option value="closed_won">Closed Won 🎉</option>
              <option value="closed_lost">Closed Lost</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Expected Close Date</label>
            <input
              type="date"
              required
              value={expectedCloseDate}
              onChange={(e) => setExpectedCloseDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-foreground">Linked Client (Optional)</label>
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            >
              <option value="">None (Prospect stage)</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.company} ({c.name})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Deal Owner</label>
            <select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            >
              <option value="">Unassigned</option>
              {teamProfiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm">
            {dealToEdit ? 'Save Deal' : 'Create Deal'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
