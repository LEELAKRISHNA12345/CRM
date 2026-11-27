import React, { useState } from 'react';
import {
  Briefcase,
  Plus,
  Calendar,
  DollarSign,
  CheckCircle2,
  Clock,
  MoreVertical,
  Edit,
  Trash2,
  Building,
  Layers,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { ProjectModal } from './ProjectModal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { useCRM } from '../../context/CRMContext';
import { useToast } from '../ui/Toast';
import { Project, ProjectStatus } from '../../types/database';
import { formatCurrency, formatDate } from '../../lib/utils';

export const ProjectsList: React.FC = () => {
  const { projects, addProject, updateProject, deleteProject, toggleMilestone, clients } = useCRM();
  const { success } = useToast();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(null);

  const filteredProjects = projects.filter((p) => {
    if (statusFilter === 'all') return true;
    return p.status === statusFilter;
  });

  const getStatusBadge = (status: ProjectStatus) => {
    switch (status) {
      case 'completed':
        return <Badge variant="success">Completed</Badge>;
      case 'in_progress':
        return <Badge variant="default">In Progress</Badge>;
      case 'in_review':
        return <Badge variant="warning">In Review</Badge>;
      case 'planning':
        return <Badge variant="secondary">Planning</Badge>;
      case 'on_hold':
        return <Badge variant="destructive">On Hold</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Project Management</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Track client delivery milestones, execution progress, budgets, and deliverable sign-offs.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-card border border-border text-foreground rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
          >
            <option value="all">All Projects</option>
            <option value="in_progress">In Progress</option>
            <option value="planning">Planning</option>
            <option value="in_review">In Review</option>
            <option value="completed">Completed</option>
            <option value="on_hold">On Hold</option>
          </select>

          <Button size="sm" onClick={() => setIsCreateModalOpen(true)} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            New Project
          </Button>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProjects.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="font-semibold text-xs">No projects found</p>
              </CardContent>
            </Card>
          </div>
        ) : (
          filteredProjects.map((proj) => {
            const client = clients.find((c) => c.id === proj.client_id);
            const milestones = proj.milestones || [];
            const completedMilestones = milestones.filter((m) => m.completed).length;

            return (
              <Card key={proj.id} className="flex flex-col justify-between hover:shadow-card-hover transition-all">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {client && (
                        <p className="text-[11px] font-semibold text-primary truncate flex items-center gap-1 mb-1">
                          <Building className="w-3 h-3" />
                          {client.company}
                        </p>
                      )}
                      <CardTitle className="text-sm font-bold">{proj.name}</CardTitle>
                    </div>
                    {getStatusBadge(proj.status)}
                  </div>

                  {proj.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1.5 leading-relaxed">
                      {proj.description}
                    </p>
                  )}
                </CardHeader>

                <CardContent className="space-y-4 pt-0">
                  {/* Progress bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-muted-foreground font-medium">Delivery Progress</span>
                      <span className="font-bold text-foreground">{proj.progress}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-primary h-2 rounded-full transition-all duration-300"
                        style={{ width: `${proj.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Milestones Checklist */}
                  <div className="space-y-1.5 p-3 rounded-lg border border-border bg-muted/20">
                    <div className="flex items-center justify-between text-[11px] font-bold text-foreground pb-1 border-b border-border">
                      <span>Deliverable Milestones</span>
                      <span className="text-muted-foreground font-semibold">
                        {completedMilestones}/{milestones.length}
                      </span>
                    </div>

                    <div className="space-y-1 pt-1 max-h-32 overflow-y-auto">
                      {milestones.map((m) => (
                        <div
                          key={m.id}
                          onClick={() => toggleMilestone(proj.id, m.id)}
                          className="flex items-center gap-2 text-xs py-0.5 cursor-pointer hover:text-foreground text-muted-foreground select-none"
                        >
                          <input
                            type="checkbox"
                            checked={m.completed}
                            onChange={() => {}}
                            className="rounded border-border text-primary focus:ring-primary h-3.5 w-3.5 cursor-pointer"
                          />
                          <span className={`truncate text-[11px] ${m.completed ? 'line-through opacity-70' : ''}`}>
                            {m.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Budget & Deadline Footer */}
                  <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                    <div>
                      <span className="text-[10px] text-muted-foreground">Budget</span>
                      <p className="font-bold text-foreground">{formatCurrency(proj.budget)}</p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-muted-foreground">Deadline</span>
                      <p className="font-medium text-foreground">{formatDate(proj.deadline)}</p>
                    </div>
                  </div>

                  {/* Card actions */}
                  <div className="flex items-center justify-end gap-1 pt-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setEditingProject(proj)}
                      className="h-7 w-7 text-muted-foreground hover:text-foreground"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setDeletingProjectId(proj.id)}
                      className="h-7 w-7 text-muted-foreground hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Project Create Modal */}
      <ProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={(data) => {
          addProject(data);
          success('Project Created', `Started "${data.name}".`);
        }}
      />

      {/* Project Edit Modal */}
      {editingProject && (
        <ProjectModal
          isOpen={Boolean(editingProject)}
          onClose={() => setEditingProject(null)}
          projectToEdit={editingProject}
          onSubmit={(data) => {
            updateProject(editingProject.id, data);
            success('Project Updated', `Saved changes for "${data.name}".`);
            setEditingProject(null);
          }}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingProjectId)}
        onClose={() => setDeletingProjectId(null)}
        title="Delete Project"
        description="Are you sure you want to delete this project? Milestones will also be removed."
        onConfirm={() => {
          if (deletingProjectId) {
            deleteProject(deletingProjectId);
            success('Project Deleted', 'Project was removed.');
          }
        }}
      />
    </div>
  );
};
