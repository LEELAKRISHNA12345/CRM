import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Activity, ActivityType } from '../../types/database';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/Toast';
import { Phone, Mail, Users, MessageSquare, StickyNote } from 'lucide-react';

interface LogInteractionModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultClientId?: string;
  defaultLeadId?: string;
}

export const LogInteractionModal: React.FC<LogInteractionModalProps> = ({
  isOpen,
  onClose,
  defaultClientId,
  defaultLeadId,
}) => {
  const { clients, leads, addActivity } = useCRM();
  const { user, organization } = useAuth();
  const { success, error } = useToast();

  const [type, setType] = useState<ActivityType>('call');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('20');
  const [outcome, setOutcome] = useState('');
  const [relatedType, setRelatedType] = useState<'client' | 'lead'>(defaultLeadId ? 'lead' : 'client');
  const [relatedId, setRelatedId] = useState(defaultLeadId || defaultClientId || '');

  useEffect(() => {
    if (defaultLeadId) {
      setRelatedType('lead');
      setRelatedId(defaultLeadId);
    } else if (defaultClientId) {
      setRelatedType('client');
      setRelatedId(defaultClientId);
    } else if (clients.length > 0) {
      setRelatedType('client');
      setRelatedId(clients[0].id);
    }
  }, [defaultLeadId, defaultClientId, clients, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      error('Validation Error', 'Interaction summary title is required.');
      return;
    }
    if (!relatedId) {
      error('Validation Error', 'Please select a linked client or lead.');
      return;
    }

    addActivity({
      organization_id: organization?.id || '',
      type,
      title: title.trim(),
      description: description.trim() || undefined,
      duration_minutes: parseInt(durationMinutes) || 0,
      outcome: outcome.trim() || undefined,
      related_type: relatedType,
      related_id: relatedId,
      performed_by: user?.id,
    });

    success('Touchpoint Logged', `Recorded ${type} interaction.`);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Log Customer Touchpoint"
      description="Record calls, meetings, WhatsApp exchanges, or email correspondence."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Interaction Type Selector */}
        <div>
          <label className="text-xs font-semibold text-foreground mb-1.5 block">Channel Type</label>
          <div className="grid grid-cols-5 gap-1.5">
            {[
              { id: 'call', label: 'Call', icon: Phone },
              { id: 'email', label: 'Email', icon: Mail },
              { id: 'meeting', label: 'Meeting', icon: Users },
              { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
              { id: 'note', label: 'Note', icon: StickyNote },
            ].map((ch) => {
              const Icon = ch.icon;
              const isSelected = type === ch.id;
              return (
                <button
                  type="button"
                  key={ch.id}
                  onClick={() => setType(ch.id as ActivityType)}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg border text-xs transition-colors ${
                    isSelected
                      ? 'border-primary bg-primary/10 text-primary font-bold'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <Icon className="w-4 h-4 mb-1" />
                  <span className="text-[11px]">{ch.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Link Target */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-foreground">Link To</label>
            <select
              value={relatedType}
              onChange={(e) => {
                setRelatedType(e.target.value as 'client' | 'lead');
                setRelatedId('');
              }}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
            >
              <option value="client">Client Account</option>
              <option value="lead">Sales Lead</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Select Record</label>
            <select
              required
              value={relatedId}
              onChange={(e) => setRelatedId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            >
              <option value="">Choose...</option>
              {relatedType === 'client' &&
                clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.company} ({c.name})
                  </option>
                ))}
              {relatedType === 'lead' &&
                leads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} - {l.company || 'Lead'}
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-foreground">Topic / Title *</label>
          <input
            type="text"
            required
            placeholder="e.g. Discussed Q3 contract renewal and telemetry specs"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-foreground">Duration (Minutes)</label>
            <input
              type="number"
              min="0"
              step="5"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Outcome / Resolution</label>
            <input
              type="text"
              placeholder="e.g. Sent updated SLA document"
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-foreground">Conversation Summary & Notes</label>
          <textarea
            rows={3}
            placeholder="Detailed meeting minutes, objections, commitments, or action items discussed..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm">
            Save Touchpoint
          </Button>
        </div>
      </form>
    </Modal>
  );
};
