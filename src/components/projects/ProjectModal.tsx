import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Project, ProjectStatus } from '../../types/database';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/Toast';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Project, 'id' | 'created_at' | 'updated_at'>) => void;
  projectToEdit?: Project | null;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  projectToEdit,
}) => {
  const { clients } = useCRM();
  const { user, organization } = useAuth();
  const { error } = useToast();

  const [name, setName] = useState('');
  const [clientId, setClientId] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('25000');
  const [deadline, setDeadline] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]
  );
  const [status, setStatus] = useState<ProjectStatus>('in_progress');
  const [progress, setProgress] = useState(25);

  useEffect(() => {
    if (projectToEdit) {
      setName(projectToEdit.name);
      setClientId(projectToEdit.client_id);
      setDescription(projectToEdit.description || '');
      setBudget(String(projectToEdit.budget));
      setDeadline(
        projectToEdit.deadline
          ? projectToEdit.deadline.split('T')[0]
          : new Date().toISOString().split('T')[0]
      );
      setStatus(projectToEdit.status);
      setProgress(projectToEdit.progress);
    } else {
      setName('');
      setClientId(clients[0]?.id || '');
      setDescription('');
      setBudget('25000');
      setDeadline(new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]);
      setStatus('planning');
      setProgress(0);
    }
  }, [projectToEdit, isOpen, clients]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      error('Validation Error', 'Project title is required.');
      return;
    }
    if (!clientId) {
      error('Validation Error', 'Select a client account for this project.');
      return;
    }

    onSubmit({
      organization_id: organization?.id || '',
      client_id: clientId,
      name: name.trim(),
      description: description.trim() || undefined,
      budget: parseFloat(budget) || 0,
      deadline,
      status,
      progress: Number(progress),
      created_by: user?.id,
      milestones: projectToEdit ? projectToEdit.milestones : [
        { id: `m-${Date.now()}-1`, project_id: '', title: 'Scope Alignment & Architecture Design', completed: false, order_index: 1, created_at: new Date().toISOString() },
        { id: `m-${Date.now()}-2`, project_id: '', title: 'Implementation & Sprint Slices', completed: false, order_index: 2, created_at: new Date().toISOString() },
        { id: `m-${Date.now()}-3`, project_id: '', title: 'Client Review & Production Hand-off', completed: false, order_index: 3, created_at: new Date().toISOString() },
      ],
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={projectToEdit ? 'Edit Project' : 'Create Client Project'}
      description="Define scope, delivery milestone deadlines, and budget tracking."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-foreground">Project Name *</label>
          <input
            type="text"
            required
            placeholder="e.g. Enterprise Cloud Portal Overhaul"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-foreground">Client Account *</label>
          <select
            required
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          >
            <option value="">Select Client...</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.company} ({c.name})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-foreground">Scope Summary</label>
          <textarea
            rows={2}
            placeholder="Key deliverables and specifications..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-foreground">Budget ($)</label>
            <input
              type="number"
              min="0"
              step="500"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Target Deadline</label>
            <input
              type="date"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-foreground">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
            >
              <option value="planning">Planning</option>
              <option value="in_progress">In Progress</option>
              <option value="in_review">In Review</option>
              <option value="completed">Completed</option>
              <option value="on_hold">On Hold</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Progress ({progress}%)</label>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="mt-3 w-full accent-primary"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm">
            {projectToEdit ? 'Save Project' : 'Create Project'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
