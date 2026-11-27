import React, { useState, useMemo } from 'react';
import {
  Users2,
  Search,
  Filter,
  Plus,
  ArrowUpDown,
  Download,
  MoreVertical,
  Edit,
  Trash2,
  UserCheck,
  Mail,
  Phone,
  DollarSign,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { LeadModal } from './LeadModal';
import { ConvertLeadModal } from './ConvertLeadModal';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/Toast';
import { Lead, LeadStatus, LeadSource } from '../../types/database';
import { formatCurrency, formatDate, getLeadStatusColor, exportToCSV } from '../../lib/utils';

export const LeadsList: React.FC = () => {
  const { leads, addLead, updateLead, deleteLead, convertLeadToClient } = useCRM();
  const { teamProfiles } = useAuth();
  const { success } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'budget' | 'name'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [convertingLead, setConvertingLead] = useState<Lead | null>(null);
  const [deletingLeadId, setDeletingLeadId] = useState<string | null>(null);

  // Filter & Sort
  const filteredLeads = useMemo(() => {
    return leads
      .filter((lead) => {
        const matchesSearch =
          lead.name.toLowerCase().includes(search.toLowerCase()) ||
          lead.email.toLowerCase().includes(search.toLowerCase()) ||
          (lead.company && lead.company.toLowerCase().includes(search.toLowerCase()));

        const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
        const matchesSource = sourceFilter === 'all' || lead.source === sourceFilter;

        return matchesSearch && matchesStatus && matchesSource;
      })
      .sort((a, b) => {
        if (sortBy === 'budget') {
          return sortOrder === 'asc' ? a.budget - b.budget : b.budget - a.budget;
        }
        if (sortBy === 'name') {
          return sortOrder === 'asc'
            ? a.name.localeCompare(b.name)
            : b.name.localeCompare(a.name);
        }
        // date default
        const dateA = new Date(a.created_at).getTime();
        const dateB = new Date(b.created_at).getTime();
        return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
      });
  }, [leads, search, statusFilter, sourceFilter, sortBy, sortOrder]);

  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage) || 1;
  const paginatedLeads = filteredLeads.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleExportCSV = () => {
    exportToCSV('leads-export', leads);
    success('Export Complete', 'Exported leads database to CSV.');
  };

  const getAssigneeName = (id?: string) => {
    if (!id) return 'Unassigned';
    const profile = teamProfiles.find((p) => p.id === id);
    return profile ? profile.full_name : 'Team Member';
  };

  return (
    <div className="space-y-5">
      {/* Header & Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Lead Management</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Capture, qualify, and convert prospects through your sales pipeline.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-1.5">
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
          <Button size="sm" onClick={() => setIsCreateModalOpen(true)} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            Add Lead
          </Button>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search leads by name, email, or company..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-muted/40 border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:bg-background"
              />
            </div>

            {/* Filter Dropdowns */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-card border border-border text-foreground rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
              >
                <option value="all">All Stages</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="qualified">Qualified</option>
                <option value="proposal_sent">Proposal Sent</option>
                <option value="negotiation">Negotiation</option>
                <option value="won">Won</option>
                <option value="lost">Lost</option>
              </select>

              {/* Source Filter */}
              <select
                value={sourceFilter}
                onChange={(e) => {
                  setSourceFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-card border border-border text-foreground rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
              >
                <option value="all">All Sources</option>
                <option value="website">Website</option>
                <option value="referral">Referral</option>
                <option value="linkedin">LinkedIn</option>
                <option value="cold_outreach">Cold Outreach</option>
                <option value="event">Event</option>
                <option value="inbound">Inbound</option>
              </select>

              {/* Sort By */}
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="p-1.5 rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                title={`Sort order: ${sortOrder.toUpperCase()}`}
              >
                <ArrowUpDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Leads Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                <th className="py-3 px-4">Contact & Company</th>
                <th className="py-3 px-4">Stage</th>
                <th className="py-3 px-4">Budget</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Assigned To</th>
                <th className="py-3 px-4">Captured</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {paginatedLeads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-muted-foreground">
                    <Users2 className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="font-medium">No leads found matching your criteria</p>
                    <p className="text-[11px] text-muted-foreground/70 mt-0.5">
                      Try adjusting filters or capture a new lead.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-muted/30 transition-colors">
                    {/* Contact & Company */}
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-semibold text-foreground">{lead.name}</p>
                        <p className="text-[11px] text-muted-foreground">{lead.company || 'Independent'}</p>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground/80">
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {lead.email}
                          </span>
                          {lead.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {lead.phone}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Stage Badge */}
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${getLeadStatusColor(
                          lead.status
                        )}`}
                      >
                        {lead.status.replace('_', ' ')}
                      </span>
                    </td>

                    {/* Budget */}
                    <td className="py-3 px-4 font-semibold text-foreground">
                      {formatCurrency(lead.budget)}
                    </td>

                    {/* Source */}
                    <td className="py-3 px-4 capitalize text-muted-foreground">
                      <span className="px-2 py-0.5 rounded bg-muted text-[11px] font-medium border border-border">
                        {lead.source.replace('_', ' ')}
                      </span>
                    </td>

                    {/* Assigned */}
                    <td className="py-3 px-4 text-muted-foreground">
                      {getAssigneeName(lead.assigned_to)}
                    </td>

                    {/* Captured Date */}
                    <td className="py-3 px-4 text-muted-foreground">
                      {formatDate(lead.created_at)}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {lead.status !== 'won' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setConvertingLead(lead)}
                            className="h-7 px-2 text-[11px] gap-1 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/10"
                            title="Convert to Client"
                          >
                            <UserCheck className="w-3 h-3" />
                            Convert
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setEditingLead(lead)}
                          className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          title="Edit"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setDeletingLeadId(lead.id)}
                          className="h-7 w-7 text-muted-foreground hover:text-rose-500"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {filteredLeads.length > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-card">
            <span className="text-xs text-muted-foreground">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
              {Math.min(currentPage * itemsPerPage, filteredLeads.length)} of {filteredLeads.length} leads
            </span>

            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="h-7 w-7 p-0"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </Button>
              <span className="text-xs font-semibold px-2">
                {currentPage} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="h-7 w-7 p-0"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Create Lead Modal */}
      <LeadModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={(data) => {
          addLead(data);
          success('Lead Created', `Added ${data.name} to prospects.`);
        }}
      />

      {/* Edit Lead Modal */}
      {editingLead && (
        <LeadModal
          isOpen={Boolean(editingLead)}
          onClose={() => setEditingLead(null)}
          leadToEdit={editingLead}
          onSubmit={(data) => {
            updateLead(editingLead.id, data);
            success('Lead Updated', `Updated details for ${data.name}.`);
            setEditingLead(null);
          }}
        />
      )}

      {/* Convert Lead to Client Modal */}
      <ConvertLeadModal
        isOpen={Boolean(convertingLead)}
        onClose={() => setConvertingLead(null)}
        lead={convertingLead}
        onConvert={(leadId, dealVal, expectedClose) => {
          convertLeadToClient(leadId, dealVal, expectedClose);
          success('Conversion Successful', 'Lead promoted to active Client!');
        }}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingLeadId)}
        onClose={() => setDeletingLeadId(null)}
        title="Delete Lead"
        description="Are you sure you want to delete this lead? This action cannot be undone."
        onConfirm={() => {
          if (deletingLeadId) {
            deleteLead(deletingLeadId);
            success('Lead Deleted', 'Lead was removed.');
          }
        }}
      />
    </div>
  );
};
