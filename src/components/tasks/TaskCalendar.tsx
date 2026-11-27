import React, { useState } from 'react';
import { Task } from '../../types/database';
import { formatDate, getPriorityBadgeColor } from '../../lib/utils';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight, CheckCircle2, Clock, Calendar } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface TaskCalendarProps {
  tasks: Task[];
  onToggleTaskStatus: (task: Task) => void;
  onEditTask: (task: Task) => void;
}

export const TaskCalendar: React.FC<TaskCalendarProps> = ({
  tasks,
  onToggleTaskStatus,
  onEditTask,
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  // Build calendar matrix
  const rows = [];
  let days = [];
  let day = startDate;

  while (day <= endDate) {
    for (let i = 0; i < 7; i++) {
      const cloneDay = day;
      const formattedDate = format(cloneDay, 'd');
      const isSelected = isSameDay(cloneDay, selectedDate);
      const isCurrentMonth = isSameMonth(cloneDay, monthStart);

      const dayTasks = tasks.filter((t) => {
        if (!t.due_date) return false;
        return isSameDay(new Date(t.due_date), cloneDay);
      });

      days.push(
        <div
          key={cloneDay.toISOString()}
          onClick={() => setSelectedDate(cloneDay)}
          className={`min-h-[72px] sm:min-h-[85px] p-1.5 border border-border/50 transition-all cursor-pointer flex flex-col justify-between ${
            !isCurrentMonth
              ? 'bg-muted/10 opacity-40 text-muted-foreground'
              : isSelected
              ? 'bg-primary/5 ring-1 ring-primary'
              : 'bg-card hover:bg-muted/30'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center ${
                isSameDay(cloneDay, new Date())
                  ? 'bg-primary text-white'
                  : isSelected
                  ? 'text-primary font-bold'
                  : 'text-foreground'
              }`}
            >
              {formattedDate}
            </span>
            {dayTasks.length > 0 && (
              <span className="text-[10px] px-1 rounded-full bg-primary/20 text-primary font-bold">
                {dayTasks.length}
              </span>
            )}
          </div>

          <div className="space-y-1 mt-1 overflow-hidden">
            {dayTasks.slice(0, 2).map((t) => (
              <div
                key={t.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onEditTask(t);
                }}
                className={`text-[10px] truncate px-1.5 py-0.5 rounded border leading-tight ${
                  t.status === 'completed'
                    ? 'line-through text-muted-foreground bg-muted/40 border-transparent'
                    : 'bg-muted border-border font-medium text-foreground'
                }`}
                title={t.title}
              >
                {t.title}
              </div>
            ))}
            {dayTasks.length > 2 && (
              <span className="text-[9px] text-muted-foreground pl-1 font-medium">
                +{dayTasks.length - 2} more
              </span>
            )}
          </div>
        </div>
      );
      day = addDays(day, 1);
    }
    rows.push(
      <div key={day.toISOString()} className="grid grid-cols-7">
        {days}
      </div>
    );
    days = [];
  }

  // Selected date tasks
  const selectedDayTasks = tasks.filter((t) => {
    if (!t.due_date) return false;
    return isSameDay(new Date(t.due_date), selectedDate);
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Calendar Grid Container */}
      <div className="lg:col-span-2 rounded-xl border border-border bg-card p-4 space-y-4">
        {/* Month Navigation */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-bold text-foreground">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" onClick={prevMonth} className="h-7 w-7 p-0">
              <ChevronLeft className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentMonth(new Date())}
              className="h-7 text-xs px-2"
            >
              Today
            </Button>
            <Button variant="outline" size="sm" onClick={nextMonth} className="h-7 w-7 p-0">
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {/* Day Header */}
        <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-muted-foreground py-1 border-b border-border">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Matrix Days */}
        <div className="border border-border rounded-lg overflow-hidden">{rows}</div>
      </div>

      {/* Selected Day Agenda */}
      <div className="rounded-xl border border-border bg-card p-4 space-y-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <h3 className="text-sm font-bold text-foreground">
              Agenda for {format(selectedDate, 'MMM d, yyyy')}
            </h3>
            <span className="text-xs text-muted-foreground font-medium">
              {selectedDayTasks.length} scheduled
            </span>
          </div>

          <div className="space-y-3 pt-3 overflow-y-auto max-h-[400px]">
            {selectedDayTasks.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-10">
                No tasks or follow-ups due on this day.
              </p>
            ) : (
              selectedDayTasks.map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-xl border border-border bg-muted/20 hover:bg-muted/40 transition-colors space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2 flex-1">
                      <button
                        onClick={() => onToggleTaskStatus(t)}
                        className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                          t.status === 'completed'
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-border hover:border-primary'
                        }`}
                      >
                        {t.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </button>
                      <span
                        className={`text-xs font-semibold leading-snug ${
                          t.status === 'completed' ? 'line-through text-muted-foreground' : 'text-foreground'
                        }`}
                      >
                        {t.title}
                      </span>
                    </div>
                    <Badge variant="outline" size="sm" className={getPriorityBadgeColor(t.priority)}>
                      {t.priority}
                    </Badge>
                  </div>

                  {t.description && (
                    <p className="text-[11px] text-muted-foreground line-clamp-2 pl-6">
                      {t.description}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
