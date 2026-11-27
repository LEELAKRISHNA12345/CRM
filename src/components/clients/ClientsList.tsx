import React, { useState, useMemo } from 'react';
import {
  Building2,
  Search,
  Plus,
  Mail,
  Phone,
  DollarSign,
  Download,
  Edit,
  Trash2,
  Eye,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { ClientModal } from './ClientModal';
import { ClientDetailModal } from './ClientDetailModal';
import { useCRM } from '../../context/CRMContext';
import { useToast } from '../ui/Toast';
import { Client } from '../../types/database';
import { formatCurrency, formatDate, exportToCSV } from '../../lib/utils';

interface ClientsListProps {
  onOpenLogInteraction: (clientId: string) => void;
  onOpenCreateInvoice: (clientId: string) => void;
}

export const ClientsList: React.FC<ClientsListProps> = ({
  onOpenLogInteraction,
  onOpenCreateInvoice,
}) => {
  const { clients, addClient, updateClient, deleteClient } = useCRM();
  const { success } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [selectedClientForView, setSelectedClientForView] = useState<Client | null>(null);
  const [deletingClientId, setDeletingClientId] = useState<string | null>(null);

  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.company.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase()) ||
        (c.industry && c.industry.toLowerCase().includes(search.toLowerCase()));

      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [clients, search, statusFilter]);

  const totalPages = Math.ceil(filteredClients.length / itemsPerPage) || 1;
  const paginatedClients = filteredClients.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleExportCSV = () => {
    exportToCSV('clients-database', clients);
    success('Export Complete', 'Exported client accounts to CSV.');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Client Directory</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage customer accounts, ongoing contracts, billing records, and historical touchpoints.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-1.5">
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
          <Button size="sm" onClick={() => setIsCreateModalOpen(true)} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            New Client
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by company, contact name, or industry..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-muted/40 border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:bg-background"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-card border border-border text-foreground rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="churned">Churned</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Clients Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                <th className="py-3 px-4">Company & Account</th>
                <th className="py-3 px-4">Primary Contact</th>
                <th className="py-3 px-4">Industry</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Lifetime Revenue</th>
                <th className="py-3 px-4">Client Since</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {paginatedClients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-muted-foreground">
                    <Building2 className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="font-medium">No client accounts found</p>
                  </td>
                </tr>
              ) : (
                paginatedClients.map((client) => (
                  <tr key={client.id} className="hover:bg-muted/30 transition-colors">
                    {/* Company */}
                    <td className="py-3 px-4">
                      <div>
                        <button
                          onClick={() => setSelectedClientForView(client)}
                          className="font-bold text-foreground hover:text-primary transition-colors text-left"
                        >
                          {client.company}
                        </button>
                        {client.website && (
                          <a
                            href={client.website}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] text-muted-foreground hover:underline flex items-center gap-1 mt-0.5"
                          >
                            <ExternalLink className="w-3 h-3" />
                            {client.website.replace('https://', '')}
                          </a>
                        )}
                      </div>
                    </td>

                    {/* Primary Contact */}
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-semibold text-foreground">{client.name}</p>
                        <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {client.email}
                        </p>
                      </div>
                    </td>

                    {/* Industry */}
                    <td className="py-3 px-4 text-muted-foreground">
                      <span className="px-2 py-0.5 rounded bg-muted text-[11px] font-medium border border-border">
                        {client.industry || 'Technology'}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          client.status === 'active'
                            ? 'success'
                            : client.status === 'churned'
                            ? 'destructive'
                            : 'secondary'
                        }
                        size="sm"
                        className="capitalize"
                      >
                        {client.status}
                      </Badge>
                    </td>

                    {/* Lifetime Revenue */}
                    <td className="py-3 px-4 font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(client.total_revenue)}
                    </td>

                    {/* Client Since */}
                    <td className="py-3 px-4 text-muted-foreground">
                      {formatDate(client.created_at)}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setSelectedClientForView(client)}
                          className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          title="View 360° Profile"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setEditingClient(client)}
                          className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          title="Edit"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setDeletingClientId(client.id)}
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

        {/* Pagination */}
        {filteredClients.length > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-card">
            <span className="text-xs text-muted-foreground">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
              {Math.min(currentPage * itemsPerPage, filteredClients.length)} of {filteredClients.length} clients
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

      {/* Create Client Modal */}
      <ClientModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={(data) => {
          addClient(data);
          success('Client Registered', `Created account for ${data.company}.`);
        }}
      />

      {/* Edit Client Modal */}
      {editingClient && (
        <ClientModal
          isOpen={Boolean(editingClient)}
          onClose={() => setEditingClient(null)}
          clientToEdit={editingClient}
          onSubmit={(data) => {
            updateClient(editingClient.id, data);
            success('Client Updated', `Updated account for ${data.company}.`);
            setEditingClient(null);
          }}
        />
      )}

      {/* 360 Client View Modal */}
      {selectedClientForView && (
        <ClientDetailModal
          isOpen={Boolean(selectedClientForView)}
          onClose={() => setSelectedClientForView(null)}
          client={selectedClientForView}
          onOpenLogInteraction={(clientId) => {
            setSelectedClientForView(null);
            onOpenLogInteraction(clientId);
          }}
          onOpenCreateInvoice={(clientId) => {
            setSelectedClientForView(null);
            onOpenCreateInvoice(clientId);
          }}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deletingClientId)}
        onClose={() => setDeletingClientId(null)}
        title="Delete Client Account"
        description="Are you sure you want to delete this client? All linked records will be affected."
        onConfirm={() => {
          if (deletingClientId) {
            deleteClient(deletingClientId);
            success('Client Removed', 'Client account has been deleted.');
          }
        }}
      />
    </div>
  );
};
