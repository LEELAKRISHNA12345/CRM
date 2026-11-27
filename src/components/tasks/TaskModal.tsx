import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Task, TaskPriority, TaskStatus, TaskRelatedType } from '../../types/database';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/Toast';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => void;
  taskToEdit?: Task | null;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  taskToEdit,
}) => {
  const { clients, leads } = useCRM();
  const { teamProfiles, organization } = useAuth();
  const { error } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0]
  );
  const [assignedTo, setAssignedTo] = useState('');
  const [relatedType, setRelatedType] = useState<TaskRelatedType>('general');
  const [relatedId, setRelatedId] = useState('');

  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description || '');
      setPriority(taskToEdit.priority);
      setStatus(taskToEdit.status);
      setDueDate(
        taskToEdit.due_date
          ? taskToEdit.due_date.split('T')[0]
          : new Date().toISOString().split('T')[0]
      );
      setAssignedTo(taskToEdit.assigned_to || '');
      setRelatedType(taskToEdit.related_type || 'general');
      setRelatedId(taskToEdit.related_id || '');
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setStatus('pending');
      setDueDate(new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0]);
      setAssignedTo(teamProfiles[0]?.id || '');
      setRelatedType('general');
      setRelatedId('');
    }
  }, [taskToEdit, isOpen, teamProfiles]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      error('Validation Error', 'Task title is required.');
      return;
    }

    onSubmit({
      organization_id: organization?.id || '',
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      status,
      due_date: new Date(dueDate).toISOString(),
      assigned_to: assignedTo || undefined,
      related_type: relatedType,
      related_id: relatedId || undefined,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={taskToEdit ? 'Edit Task' : 'Schedule New Action Item'}
      description="Create client follow-ups, internal to-dos, and milestone deadlines."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-foreground">Action Title *</label>
          <input
            type="text"
            required
            placeholder="e.g. Schedule technical demo follow-up call"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-foreground">Details / Checklist</label>
          <textarea
            rows={2}
            placeholder="Include agenda, links, or specific questions to address..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-foreground">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Due Date</label>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-foreground">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Assignee</label>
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

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-foreground">Link Relationship</label>
            <select
              value={relatedType}
              onChange={(e) => {
                setRelatedType(e.target.value as TaskRelatedType);
                setRelatedId('');
              }}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
            >
              <option value="general">General To-Do</option>
              <option value="client">Client Account</option>
              <option value="lead">Sales Lead</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">Target Record</label>
            <select
              disabled={relatedType === 'general'}
              value={relatedId}
              onChange={(e) => setRelatedId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none disabled:opacity-50"
            >
              <option value="">Select Target...</option>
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

        <div className="flex justify-end gap-2.5 pt-3 border-t border-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm">
            {taskToEdit ? 'Update Task' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
