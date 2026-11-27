import React, { useState, useMemo } from 'react';
import {
  CheckSquare,
  Plus,
  Calendar as CalendarIcon,
  List,
  Clock,
  AlertCircle,
  CheckCircle2,
  Edit,
  Trash2,
  Filter,
  Search,
  User,
} from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { TaskModal } from './TaskModal';
import { TaskCalendar } from './TaskCalendar';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/Toast';
import { Task, TaskPriority, TaskStatus } from '../../types/database';
import { formatDate, getPriorityBadgeColor } from '../../lib/utils';

export const TaskManager: React.FC = () => {
  const { tasks, addTask, updateTask, deleteTask } = useCRM();
  const { teamProfiles } = useAuth();
  const { success } = useToast();

  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [search, setSearch] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'pending' | 'overdue' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  const now = new Date().getTime();

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(search.toLowerCase()));

      const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;

      let matchesTab = true;
      const isOverdue = t.due_date && new Date(t.due_date).getTime() < now && t.status !== 'completed';

      if (filterTab === 'pending') {
        matchesTab = t.status === 'pending' || t.status === 'in_progress';
      } else if (filterTab === 'overdue') {
        matchesTab = Boolean(isOverdue);
      } else if (filterTab === 'completed') {
        matchesTab = t.status === 'completed';
      }

      return matchesSearch && matchesPriority && matchesTab;
    });
  }, [tasks, search, priorityFilter, filterTab, now]);

  const toggleTaskStatus = (task: Task) => {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    updateTask(task.id, { status: nextStatus });
    if (nextStatus === 'completed') {
      success('Task Completed! ✅', `Marked "${task.title}" as complete.`);
    }
  };

  const getAssigneeName = (id?: string) => {
    if (!id) return 'Unassigned';
    const profile = teamProfiles.find((p) => p.id === id);
    return profile ? profile.full_name : 'Member';
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Tasks & Follow-up Management
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Coordinate team action items, customer follow-up calls, and project deliverables.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* View Mode Toggle */}
          <div className="flex items-center rounded-lg border border-border bg-card p-0.5">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-primary text-white'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                viewMode === 'calendar'
                  ? 'bg-primary text-white'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              Calendar
            </button>
          </div>

          <Button size="sm" onClick={() => setIsCreateModalOpen(true)} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            New Task
          </Button>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <TaskCalendar
          tasks={tasks}
          onToggleTaskStatus={toggleTaskStatus}
          onEditTask={(t) => setEditingTask(t)}
        />
      ) : (
        <>
          {/* Filter Bar */}
          <Card>
            <CardContent className="p-4 space-y-3 sm:space-y-0 sm:flex sm:items-center sm:justify-between gap-3">
              {/* Tabs */}
              <div className="flex items-center gap-1 border-b sm:border-b-0 pb-2 sm:pb-0 border-border">
                <button
                  onClick={() => setFilterTab('all')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                    filterTab === 'all'
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  All ({tasks.length})
                </button>
                <button
                  onClick={() => setFilterTab('pending')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                    filterTab === 'pending'
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Pending ({tasks.filter((t) => t.status !== 'completed').length})
                </button>
                <button
                  onClick={() => setFilterTab('overdue')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                    filterTab === 'overdue'
                      ? 'bg-rose-500/10 text-rose-600'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Overdue
                </button>
                <button
                  onClick={() => setFilterTab('completed')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                    filterTab === 'completed'
                      ? 'bg-emerald-500/10 text-emerald-600'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Completed
                </button>
              </div>

              {/* Search & Priority */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-48">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search tasks..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-muted/40 border border-border rounded-lg pl-8 pr-2.5 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="bg-card border border-border text-foreground rounded-lg px-2.5 py-1 text-xs focus:ring-1 focus:ring-primary focus:outline-none capitalize"
                >
                  <option value="all">All Priorities</option>
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Task List */}
          <div className="space-y-2.5">
            {filteredTasks.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <CheckSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p className="font-semibold text-xs">No tasks found matching your filter</p>
                </CardContent>
              </Card>
            ) : (
              filteredTasks.map((task) => {
                const isOverdue =
                  task.due_date &&
                  new Date(task.due_date).getTime() < now &&
                  task.status !== 'completed';

                return (
                  <div
                    key={task.id}
                    className={`p-3.5 rounded-xl border bg-card hover:border-primary/40 transition-all flex items-center justify-between gap-3 ${
                      isOverdue ? 'border-rose-500/40' : 'border-border'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <button
                        onClick={() => toggleTaskStatus(task)}
                        className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-colors shrink-0 ${
                          task.status === 'completed'
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-border hover:border-primary'
                        }`}
                        title="Toggle completion"
                      >
                        {task.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p
                            className={`text-xs font-semibold ${
                              task.status === 'completed'
                                ? 'line-through text-muted-foreground'
                                : 'text-foreground'
                            }`}
                          >
                            {task.title}
                          </p>
                          <Badge variant="outline" size="sm" className={getPriorityBadgeColor(task.priority)}>
                            {task.priority}
                          </Badge>
                          {isOverdue && (
                            <span className="text-[10px] font-bold text-rose-600 bg-rose-500/10 px-1.5 py-0.2 rounded border border-rose-500/20">
                              OVERDUE
                            </span>
                          )}
                        </div>

                        {task.description && (
                          <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                            {task.description}
                          </p>
                        )}

                        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Due {formatDate(task.due_date)}
                          </span>
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" /> {getAssigneeName(task.assigned_to)}
                          </span>
                          {task.related_type && task.related_type !== 'general' && (
                            <span className="capitalize px-1.5 py-0.2 rounded bg-muted text-[10px] border border-border">
                              Linked: {task.related_type}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setEditingTask(task)}
                        className="h-7 w-7 text-muted-foreground hover:text-foreground"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setDeletingTaskId(task.id)}
                        className="h-7 w-7 text-muted-foreground hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* Task Create Modal */}
      <TaskModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={(data) => {
          addTask(data);
          success('Task Scheduled', `Created task "${data.title}".`);
        }}
      />

      {/* Task Edit Modal */}
      {editingTask && (
        <TaskModal
          isOpen={Boolean(editingTask)}
          onClose={() => setEditingTask(null)}
          taskToEdit={editingTask}
          onSubmit={(data) => {
            updateTask(editingTask.id, data);
            success('Task Updated', `Saved changes for "${data.title}".`);
            setEditingTask(null);
          }}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingTaskId)}
        onClose={() => setDeletingTaskId(null)}
        title="Delete Task"
        description="Are you sure you want to remove this task?"
        onConfirm={() => {
          if (deletingTaskId) {
            deleteTask(deletingTaskId);
            success('Task Deleted', 'Task was removed.');
          }
        }}
      />
    </div>
  );
};
