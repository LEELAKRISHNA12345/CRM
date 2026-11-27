import React, { useState, useMemo } from 'react';
import {
  MessagesSquare,
  Plus,
  Phone,
  Mail,
  Users,
  MessageSquare,
  StickyNote,
  Clock,
  Search,
  Filter,
  FileText,
  Building,
  User,
  Trash2,
} from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { LogInteractionModal } from './LogInteractionModal';
import { EmailTemplateModal } from './EmailTemplateModal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/Toast';
import { Activity, ActivityType } from '../../types/database';
import { formatDate } from '../../lib/utils';

export const CommunicationCenter: React.FC = () => {
  const { activities, clients, leads, deleteActivity } = useCRM();
  const { teamProfiles } = useAuth();
  const { success } = useToast();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState(false);
  const [deletingActivityId, setDeletingActivityId] = useState<string | null>(null);

  const getChannelIcon = (type: ActivityType) => {
    switch (type) {
      case 'call':
        return <Phone className="w-4 h-4 text-blue-500" />;
      case 'email':
        return <Mail className="w-4 h-4 text-purple-500" />;
      case 'meeting':
        return <Users className="w-4 h-4 text-emerald-500" />;
      case 'whatsapp':
        return <MessageSquare className="w-4 h-4 text-green-500" />;
      case 'note':
        return <StickyNote className="w-4 h-4 text-amber-500" />;
      default:
        return <Clock className="w-4 h-4 text-slate-500" />;
    }
  };

  const getEntityName = (act: Activity) => {
    if (act.related_type === 'client') {
      const client = clients.find((c) => c.id === act.related_id);
      return client ? client.company : 'Client Account';
    }
    if (act.related_type === 'lead') {
      const lead = leads.find((l) => l.id === act.related_id);
      return lead ? `${lead.name} (${lead.company || 'Lead'})` : 'Sales Lead';
    }
    return 'General Touchpoint';
  };

  const getPerformerName = (id?: string) => {
    if (!id) return 'Team Member';
    const profile = teamProfiles.find((p) => p.id === id);
    return profile ? profile.full_name : 'Team Member';
  };

  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
      const matchesSearch =
        act.title.toLowerCase().includes(search.toLowerCase()) ||
        (act.description && act.description.toLowerCase().includes(search.toLowerCase())) ||
        (act.outcome && act.outcome.toLowerCase().includes(search.toLowerCase()));

      const matchesType = typeFilter === 'all' || act.type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [activities, search, typeFilter]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Customer Communications & Touchpoints
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Omni-channel log of client calls, emails, video meetings, and WhatsApp interactions.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsTemplatesModalOpen(true)}
            className="gap-1.5"
          >
            <FileText className="w-3.5 h-3.5" />
            Email Templates
          </Button>

          <Button size="sm" onClick={() => setIsLogModalOpen(true)} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            Log Touchpoint
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search conversations, meeting notes, outcomes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-muted/40 border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-card border border-border text-foreground rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
            >
              <option value="all">All Channels</option>
              <option value="call">Calls</option>
              <option value="email">Emails</option>
              <option value="meeting">Meetings</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="note">Internal Notes</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Touchpoints Timeline Feed */}
      <div className="space-y-3">
        {filteredActivities.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <MessagesSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="font-semibold text-xs">No customer touchpoints logged</p>
            </CardContent>
          </Card>
        ) : (
          filteredActivities.map((act) => (
            <div
              key={act.id}
              className="p-4 rounded-xl border border-border bg-card hover:border-primary/40 transition-all flex items-start gap-3.5"
            >
              {/* Channel Icon Badge */}
              <div className="p-2.5 rounded-xl bg-muted/50 border border-border shrink-0 mt-0.5">
                {getChannelIcon(act.type)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-foreground">{act.title}</span>
                    <Badge variant="outline" size="sm" className="capitalize">
                      {act.type}
                    </Badge>
                    <span className="text-[11px] font-semibold text-primary px-2 py-0.5 rounded bg-primary/10">
                      {getEntityName(act)}
                    </span>
                  </div>

                  <span className="text-[11px] text-muted-foreground shrink-0">
                    {formatDate(act.created_at)}
                  </span>
                </div>

                {act.description && (
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {act.description}
                  </p>
                )}

                <div className="flex items-center gap-4 text-[11px] text-muted-foreground pt-1">
                  {act.duration_minutes ? (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {act.duration_minutes} mins
                    </span>
                  ) : null}

                  {act.outcome && (
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      Outcome: {act.outcome}
                    </span>
                  )}

                  <span className="flex items-center gap-1 ml-auto">
                    <User className="w-3 h-3" /> {getPerformerName(act.performed_by)}
                  </span>
                </div>
              </div>

              {/* Delete touchpoint */}
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setDeletingActivityId(act.id)}
                className="h-7 w-7 text-muted-foreground hover:text-rose-500 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))
        )}
      </div>

      {/* Log Interaction Modal */}
      <LogInteractionModal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
      />

      {/* Email Templates Modal */}
      <EmailTemplateModal
        isOpen={isTemplatesModalOpen}
        onClose={() => setIsTemplatesModalOpen(false)}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingActivityId)}
        onClose={() => setDeletingActivityId(null)}
        title="Delete Touchpoint Log"
        description="Are you sure you want to remove this interaction record?"
        onConfirm={() => {
          if (deletingActivityId) {
            deleteActivity(deletingActivityId);
            success('Log Removed', 'Interaction deleted.');
          }
        }}
      />
    </div>
  );
};
