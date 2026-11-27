import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Client, ClientStatus } from '../../types/database';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/Toast';

interface ClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Client, 'id' | 'created_at' | 'updated_at'>) => void;
  clientToEdit?: Client | null;
}

export const ClientModal: React.FC<ClientModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  clientToEdit,
}) => {
  const { organization, user } = useAuth();
  const { error } = useToast();

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState('');
  const [address, setAddress] = useState('');
  const [status, setStatus] = useState<ClientStatus>('active');
  const [internalNotes, setInternalNotes] = useState('');

  useEffect(() => {
    if (clientToEdit) {
      setName(clientToEdit.name);
      setCompany(clientToEdit.company);
      setEmail(clientToEdit.email);
      setPhone(clientToEdit.phone || '');
      setWebsite(clientToEdit.website || '');
      setIndustry(clientToEdit.industry || '');
      setAddress(clientToEdit.address || '');
      setStatus(clientToEdit.status);
      setInternalNotes(clientToEdit.internal_notes || '');
    } else {
      setName('');
      setCompany('');
      setEmail('');
      setPhone('');
      setWebsite('');
      setIndustry('Technology / SaaS');
      setAddress('');
      setStatus('active');
      setInternalNotes('');
    }
  }, [clientToEdit, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      error('Validation Error', 'Primary contact name is required.');
      return;
    }
    if (!company.trim()) {
      error('Validation Error', 'Company name is required.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      error('Validation Error', 'A valid email address is required.');
      return;
    }

    onSubmit({
      organization_id: organization?.id || '',
      name: name.trim(),
      company: company.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      website: website.trim() || undefined,
      industry: industry.trim() || undefined,
      address: address.trim() || undefined,
      status,
      total_revenue: clientToEdit ? clientToEdit.total_revenue : 0,
      internal_notes: internalNotes.trim() || undefined,
      created_by: user?.id,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={clientToEdit ? 'Edit Client Account' : 'Register New Client'}
      description="Maintain high-value customer profile and organization records."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-foreground">Company Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. NovaCloud Dynamics"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Primary Contact *</label>
            <input
              type="text"
              required
              placeholder="e.g. Evelyn Reed"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-foreground">Email Address *</label>
            <input
              type="email"
              required
              placeholder="evelyn@novacloud.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Phone Number</label>
            <input
              type="tel"
              placeholder="+1 (555) 234-8901"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-semibold text-foreground">Industry</label>
            <input
              type="text"
              placeholder="Cloud Infrastructure"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Website</label>
            <input
              type="url"
              placeholder="https://novacloud.com"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Relationship Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ClientStatus)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
            >
              <option value="active">Active Client</option>
              <option value="inactive">Inactive</option>
              <option value="churned">Churned</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-foreground">Office Address</label>
          <input
            type="text"
            placeholder="500 Technology Square, Suite 400, Cambridge, MA"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-foreground">Internal Account Notes</label>
          <textarea
            rows={3}
            placeholder="Executive preferences, contractual SLA, billing details..."
            value={internalNotes}
            onChange={(e) => setInternalNotes(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm">
            {clientToEdit ? 'Save Changes' : 'Register Client'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
