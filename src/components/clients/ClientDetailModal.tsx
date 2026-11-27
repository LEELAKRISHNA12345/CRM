import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Client, Activity, Project, Invoice } from '../../types/database';
import { useCRM } from '../../context/CRMContext';
import { formatCurrency, formatDate, getInvoiceStatusColor } from '../../lib/utils';
import {
  Building2,
  Mail,
  Phone,
  Globe,
  MapPin,
  Briefcase,
  Receipt,
  Clock,
  Plus,
  MessageSquare,
  FileText,
} from 'lucide-react';

interface ClientDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  client: Client | null;
  onOpenLogInteraction: (clientId: string) => void;
  onOpenCreateInvoice: (clientId: string) => void;
}

export const ClientDetailModal: React.FC<ClientDetailModalProps> = ({
  isOpen,
  onClose,
  client,
  onOpenLogInteraction,
  onOpenCreateInvoice,
}) => {
  const { activities, projects, invoices } = useCRM();
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'invoices' | 'timeline'>('overview');

  if (!client) return null;

  const clientActivities = activities.filter(
    (a) => a.related_type === 'client' && a.related_id === client.id
  );
  const clientProjects = projects.filter((p) => p.client_id === client.id);
  const clientInvoices = invoices.filter((i) => i.client_id === client.id);

  const totalBilled = clientInvoices.reduce((sum, inv) => sum + Number(inv.total_amount), 0);
  const totalPaid = clientInvoices
    .filter((inv) => inv.status === 'paid')
    .reduce((sum, inv) => sum + Number(inv.total_amount), 0);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={client.company}
      description={`Customer Account 360° View • Managed by ClientFlow`}
      maxWidth="4xl"
    >
      <div className="space-y-5">
        {/* Top Header Card */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-border bg-muted/20">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-primary/10 text-primary shrink-0 mt-0.5">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-foreground">{client.company}</h3>
                <Badge variant={client.status === 'active' ? 'success' : 'secondary'} size="sm">
                  {client.status.toUpperCase()}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Primary Contact: <span className="font-semibold text-foreground">{client.name}</span> • {client.industry || 'Enterprise'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onOpenLogInteraction(client.id)}
              className="gap-1.5 text-xs"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Log Touchpoint
            </Button>
            <Button
              size="sm"
              onClick={() => onOpenCreateInvoice(client.id)}
              className="gap-1.5 text-xs"
            >
              <Receipt className="w-3.5 h-3.5" />
              Issue Invoice
            </Button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-border text-xs font-medium">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-2.5 px-4 transition-colors border-b-2 ${
              activeTab === 'overview'
                ? 'border-primary text-primary font-bold'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Overview & Contacts
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={`pb-2.5 px-4 transition-colors border-b-2 ${
              activeTab === 'projects'
                ? 'border-primary text-primary font-bold'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Projects ({clientProjects.length})
          </button>
          <button
            onClick={() => setActiveTab('invoices')}
            className={`pb-2.5 px-4 transition-colors border-b-2 ${
              activeTab === 'invoices'
                ? 'border-primary text-primary font-bold'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Invoices & Billing ({clientInvoices.length})
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`pb-2.5 px-4 transition-colors border-b-2 ${
              activeTab === 'timeline'
                ? 'border-primary text-primary font-bold'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Touchpoint Timeline ({clientActivities.length})
          </button>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Contact details */}
            <div className="p-4 rounded-xl border border-border bg-card space-y-3">
              <h4 className="font-semibold text-foreground text-sm border-b border-border pb-2">
                Contact & Office Details
              </h4>
              <div className="space-y-2 text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary shrink-0" />
                  <a href={`mailto:${client.email}`} className="text-foreground hover:underline">
                    {client.email}
                  </a>
                </div>
                {client.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-primary shrink-0" />
                    <span>{client.phone}</span>
                  </div>
                )}
                {client.website && (
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-primary shrink-0" />
                    <a
                      href={client.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:underline"
                    >
                      {client.website}
                    </a>
                  </div>
                )}
                {client.address && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary shrink-0" />
                    <span>{client.address}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Financial & Internal Notes */}
            <div className="p-4 rounded-xl border border-border bg-card space-y-3">
              <h4 className="font-semibold text-foreground text-sm border-b border-border pb-2">
                Financial Summary & Account Notes
              </h4>
              <div className="grid grid-cols-2 gap-2 pb-2">
                <div className="p-2.5 rounded-lg bg-muted/30">
                  <span className="text-[11px] text-muted-foreground">Total Paid Revenue</span>
                  <p className="text-base font-bold text-emerald-600 mt-0.5">
                    {formatCurrency(totalPaid || client.total_revenue)}
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-muted/30">
                  <span className="text-[11px] text-muted-foreground">Lifetime Billed</span>
                  <p className="text-base font-bold text-foreground mt-0.5">{formatCurrency(totalBilled)}</p>
                </div>
              </div>
              <div>
                <p className="font-semibold text-foreground mb-1">Internal Notes:</p>
                <p className="p-2.5 rounded-lg bg-muted/30 text-muted-foreground leading-relaxed italic">
                  {client.internal_notes || 'No internal account notes logged.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Projects */}
        {activeTab === 'projects' && (
          <div className="space-y-3">
            {clientProjects.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">
                No active projects for this client yet.
              </p>
            ) : (
              clientProjects.map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl border border-border bg-card flex items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-foreground">{p.name}</p>
                      <Badge variant="outline" size="sm" className="capitalize">
                        {p.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                      {p.description || 'No description provided'}
                    </p>
                    <div className="w-full bg-muted rounded-full h-1.5 mt-2 overflow-hidden max-w-xs">
                      <div
                        className="bg-primary h-1.5 rounded-full transition-all"
                        style={{ width: `${p.progress}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-foreground">{formatCurrency(p.budget)}</p>
                    <p className="text-[11px] text-muted-foreground">Deadline: {formatDate(p.deadline)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Invoices */}
        {activeTab === 'invoices' && (
          <div className="space-y-3">
            {clientInvoices.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">
                No invoices issued for this client yet.
              </p>
            ) : (
              clientInvoices.map((inv) => (
                <div
                  key={inv.id}
                  className="p-3.5 rounded-xl border border-border bg-card flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-foreground">{inv.invoice_number}</p>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${getInvoiceStatusColor(
                          inv.status
                        )}`}
                      >
                        {inv.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Issued {formatDate(inv.issue_date)} • Due {formatDate(inv.due_date)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-foreground text-sm">{formatCurrency(inv.total_amount)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 4: Touchpoint Timeline */}
        {activeTab === 'timeline' && (
          <div className="space-y-3">
            {clientActivities.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">
                No communication touchpoints logged yet.
              </p>
            ) : (
              clientActivities.map((act) => (
                <div key={act.id} className="p-3.5 rounded-xl border border-border bg-card text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-semibold text-foreground">
                      <Badge variant="outline" size="sm" className="capitalize">
                        {act.type}
                      </Badge>
                      <span>{act.title}</span>
                    </div>
                    <span className="text-[11px] text-muted-foreground">{formatDate(act.created_at)}</span>
                  </div>
                  <p className="text-muted-foreground mt-1.5 leading-relaxed">{act.description}</p>
                  {act.outcome && (
                    <p className="text-[11px] text-primary font-medium mt-1">
                      Outcome: {act.outcome}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        <div className="flex justify-end pt-3 border-t border-border">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
