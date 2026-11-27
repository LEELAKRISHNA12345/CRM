import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  GitPullRequest,
  Plus,
  DollarSign,
  Calendar,
  MoreVertical,
  ChevronRight,
  ChevronLeft,
  Trash2,
  Edit,
  User,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { DealModal } from './DealModal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/Toast';
import { Deal, DealStage } from '../../types/database';
import { formatCurrency, formatDate } from '../../lib/utils';

export const KanbanBoard: React.FC = () => {
  const { deals, addDeal, updateDeal, updateDealStage, deleteDeal, clients } = useCRM();
  const { teamProfiles } = useAuth();
  const { success } = useToast();

  const [ownerFilter, setOwnerFilter] = useState('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [deletingDealId, setDeletingDealId] = useState<string | null>(null);

  // Drag and drop state
  const [draggedDealId, setDraggedDealId] = useState<string | null>(null);

  const columns: { id: DealStage; label: string; color: string }[] = [
    { id: 'lead', label: 'Lead In', color: 'border-blue-500 bg-blue-500/10' },
    { id: 'contacted', label: 'Contacted', color: 'border-indigo-500 bg-indigo-500/10' },
    { id: 'demo_scheduled', label: 'Demo / Pitch', color: 'border-cyan-500 bg-cyan-500/10' },
    { id: 'proposal_sent', label: 'Proposal Sent', color: 'border-amber-500 bg-amber-500/10' },
    { id: 'negotiation', label: 'Negotiation', color: 'border-orange-500 bg-orange-500/10' },
    { id: 'closed_won', label: 'Closed Won 🎉', color: 'border-emerald-500 bg-emerald-500/10' },
    { id: 'closed_lost', label: 'Closed Lost', color: 'border-rose-500 bg-rose-500/10' },
  ];

  const handleStageChange = (dealId: string, newStage: DealStage) => {
    updateDealStage(dealId, newStage);
    if (newStage === 'closed_won') {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (err) {
        // fallback
      }
      success('Deal Won! 🚀', 'Congratulations on closing this revenue opportunity!');
    }
  };

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, dealId: string) => {
    e.dataTransfer.setData('dealId', dealId);
    setDraggedDealId(dealId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, stage: DealStage) => {
    e.preventDefault();
    const dealId = e.dataTransfer.getData('dealId') || draggedDealId;
    if (dealId) {
      handleStageChange(dealId, stage);
    }
    setDraggedDealId(null);
  };

  const filteredDeals = deals.filter((d) => {
    if (ownerFilter === 'all') return true;
    return d.assigned_to === ownerFilter;
  });

  const totalPipeline = filteredDeals
    .filter((d) => d.stage !== 'closed_won' && d.stage !== 'closed_lost')
    .reduce((sum, d) => sum + Number(d.value), 0);

  const wonTotal = filteredDeals
    .filter((d) => d.stage === 'closed_won')
    .reduce((sum, d) => sum + Number(d.value), 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Sales Pipeline</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Interactive visual Kanban board. Drag and drop deals across stages.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Owner filter */}
          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="bg-card border border-border text-foreground rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          >
            <option value="all">All Sales Owners</option>
            {teamProfiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.full_name}
              </option>
            ))}
          </select>

          <Button size="sm" onClick={() => setIsCreateModalOpen(true)} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            Add Deal
          </Button>
        </div>
      </div>

      {/* Pipeline Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl border border-border bg-card">
        <div>
          <span className="text-[11px] text-muted-foreground">Active Pipeline</span>
          <p className="text-base font-bold text-primary mt-0.5">{formatCurrency(totalPipeline)}</p>
        </div>
        <div>
          <span className="text-[11px] text-muted-foreground">Won Value</span>
          <p className="text-base font-bold text-emerald-600 mt-0.5">{formatCurrency(wonTotal)}</p>
        </div>
        <div>
          <span className="text-[11px] text-muted-foreground">Open Deals</span>
          <p className="text-base font-bold text-foreground mt-0.5">
            {filteredDeals.filter((d) => d.stage !== 'closed_won' && d.stage !== 'closed_lost').length}
          </p>
        </div>
        <div>
          <span className="text-[11px] text-muted-foreground">Average Deal Size</span>
          <p className="text-base font-bold text-foreground mt-0.5">
            {filteredDeals.length > 0
              ? formatCurrency(filteredDeals.reduce((a, b) => a + Number(b.value), 0) / filteredDeals.length)
              : '$0'}
          </p>
        </div>
      </div>

      {/* Kanban Columns (Horizontal Scrolling Container) */}
      <div className="flex gap-4 overflow-x-auto pb-4 pt-1 min-h-[560px]">
        {columns.map((col, colIndex) => {
          const colDeals = filteredDeals.filter((d) => d.stage === col.id);
          const colValue = colDeals.reduce((sum, d) => sum + Number(d.value), 0);

          return (
            <div
              key={col.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, col.id)}
              className="w-72 shrink-0 flex flex-col rounded-xl border border-border bg-muted/30 p-3"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-border">
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full border ${col.color}`} />
                  <span className="text-xs font-bold text-foreground">{col.label}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-muted text-muted-foreground font-semibold">
                    {colDeals.length}
                  </span>
                </div>
                <span className="text-[11px] font-bold text-muted-foreground">
                  {formatCurrency(colValue)}
                </span>
              </div>

              {/* Cards Container */}
              <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[580px] pr-0.5">
                {colDeals.length === 0 ? (
                  <div className="h-28 border border-dashed border-border rounded-lg flex items-center justify-center text-[11px] text-muted-foreground">
                    Drop deals here
                  </div>
                ) : (
                  colDeals.map((deal) => {
                    const client = clients.find((c) => c.id === deal.client_id);
                    const owner = teamProfiles.find((p) => p.id === deal.assigned_to);

                    return (
                      <div
                        key={deal.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, deal.id)}
                        className="p-3 rounded-lg border border-border bg-card shadow-xs hover:shadow-md transition-all cursor-grab active:cursor-grabbing group space-y-2"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <p className="text-xs font-bold text-foreground leading-snug">{deal.title}</p>
                          <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => setEditingDeal(deal)}
                              className="p-1 rounded text-muted-foreground hover:text-foreground"
                              title="Edit deal"
                            >
                              <Edit className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => setDeletingDealId(deal.id)}
                              className="p-1 rounded text-muted-foreground hover:text-rose-500"
                              title="Delete deal"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {client && (
                          <p className="text-[11px] text-muted-foreground font-medium truncate">
                            {client.company}
                          </p>
                        )}

                        <div className="flex items-center justify-between pt-1 border-t border-border/60 text-xs">
                          <span className="font-bold text-foreground">{formatCurrency(deal.value)}</span>
                          <span className="text-[10px] text-muted-foreground font-medium">
                            {deal.probability}% win
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {deal.expected_close_date ? formatDate(deal.expected_close_date) : 'Flexible'}
                          </span>
                          {owner && (
                            <span className="flex items-center gap-1 bg-muted px-1.5 py-0.5 rounded">
                              <User className="w-2.5 h-2.5" />
                              {owner.full_name.split(' ')[0]}
                            </span>
                          )}
                        </div>

                        {/* Quick Stage Move Buttons (Accessible alternative to drag-drop) */}
                        <div className="flex items-center justify-between pt-1 border-t border-border/40 text-[10px]">
                          {colIndex > 0 ? (
                            <button
                              onClick={() => handleStageChange(deal.id, columns[colIndex - 1].id)}
                              className="text-muted-foreground hover:text-foreground flex items-center gap-0.5"
                            >
                              <ChevronLeft className="w-3 h-3" /> Prev
                            </button>
                          ) : (
                            <span />
                          )}
                          {colIndex < columns.length - 1 ? (
                            <button
                              onClick={() => handleStageChange(deal.id, columns[colIndex + 1].id)}
                              className="text-primary hover:text-primary/80 font-semibold flex items-center gap-0.5 ml-auto"
                            >
                              Next <ChevronRight className="w-3 h-3" />
                            </button>
                          ) : (
                            <span />
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Deal Modal */}
      <DealModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={(data) => {
          addDeal(data);
          success('Deal Created', `Added ${data.title} to pipeline.`);
        }}
      />

      {/* Edit Deal Modal */}
      {editingDeal && (
        <DealModal
          isOpen={Boolean(editingDeal)}
          onClose={() => setEditingDeal(null)}
          dealToEdit={editingDeal}
          onSubmit={(data) => {
            updateDeal(editingDeal.id, data);
            success('Deal Updated', `Saved changes for ${data.title}.`);
            setEditingDeal(null);
          }}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingDealId)}
        onClose={() => setDeletingDealId(null)}
        title="Delete Deal"
        description="Are you sure you want to remove this deal from the sales pipeline?"
        onConfirm={() => {
          if (deletingDealId) {
            deleteDeal(deletingDealId);
            success('Deal Removed', 'Deal deleted successfully.');
          }
        }}
      />
    </div>
  );
};
