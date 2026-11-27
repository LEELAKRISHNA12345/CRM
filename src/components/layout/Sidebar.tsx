import React from 'react';
import {
  LayoutDashboard,
  Users2,
  Building2,
  GitPullRequest,
  CheckSquare,
  Briefcase,
  MessagesSquare,
  Receipt,
  BarChart3,
  Settings,
  Sparkles,
  ChevronDown,
  Layers,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { useCRM } from '../../context/CRMContext';

export type TabType =
  | 'dashboard'
  | 'leads'
  | 'clients'
  | 'pipeline'
  | 'tasks'
  | 'projects'
  | 'communication'
  | 'invoices'
  | 'reports'
  | 'settings';

interface SidebarProps {
  currentTab: TabType;
  setCurrentTab: (tab: TabType) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  openAIAssistant: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  isOpen,
  setIsOpen,
  openAIAssistant,
}) => {
  const { organization, user, teamProfiles, switchUser } = useAuth();
  const { leads, tasks, invoices } = useCRM();

  const pendingTasksCount = tasks.filter((t) => t.status === 'pending').length;
  const newLeadsCount = leads.filter((l) => l.status === 'new').length;
  const overdueInvoicesCount = invoices.filter((i) => i.status === 'overdue').length;

  const navItems = [
    { id: 'dashboard' as TabType, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'leads' as TabType, label: 'Leads', icon: Users2, badge: newLeadsCount > 0 ? newLeadsCount : undefined },
    { id: 'clients' as TabType, label: 'Clients', icon: Building2 },
    { id: 'pipeline' as TabType, label: 'Sales Pipeline', icon: GitPullRequest },
    { id: 'tasks' as TabType, label: 'Tasks & Calendar', icon: CheckSquare, badge: pendingTasksCount > 0 ? pendingTasksCount : undefined },
    { id: 'projects' as TabType, label: 'Projects', icon: Briefcase },
    { id: 'communication' as TabType, label: 'Communication', icon: MessagesSquare },
    { id: 'invoices' as TabType, label: 'Invoices & Billing', icon: Receipt, badge: overdueInvoicesCount > 0 ? overdueInvoicesCount : undefined, badgeColor: 'bg-rose-500 text-white' },
    { id: 'reports' as TabType, label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'settings' as TabType, label: 'Settings & Team', icon: Settings },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 border-r border-border bg-card/95 backdrop-blur-md flex flex-col transition-transform duration-200 ease-in-out lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center px-5 border-b border-border justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-primary-700 to-primary-500 flex items-center justify-center text-white shadow-md shadow-primary/20">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-foreground flex items-center gap-1.5">
                ClientFlow
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                  CRM
                </span>
              </span>
              <p className="text-[11px] text-muted-foreground truncate max-w-[130px]">
                {organization?.name || 'Enterprise'}
              </p>
            </div>
          </div>
        </div>

        {/* AI Quick Trigger Button */}
        <div className="px-3 py-3">
          <button
            onClick={() => {
              openAIAssistant();
              if (window.innerWidth < 1024) setIsOpen(false);
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-gradient-to-r from-primary-600/10 via-primary-500/15 to-purple-500/10 border border-primary/30 text-primary hover:bg-primary-500/20 transition-all group"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
              <span className="text-xs font-semibold">AI CRM Assistant</span>
            </div>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary text-white font-medium">
              Ready
            </span>
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <p className="px-3 pb-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            Workspace
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  if (window.innerWidth < 1024) setIsOpen(false);
                }}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left group',
                  isActive
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={cn(
                      'w-4 h-4 transition-colors',
                      isActive ? 'text-white' : 'text-muted-foreground group-hover:text-foreground'
                    )}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      'text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none',
                      isActive
                        ? 'bg-white/20 text-white'
                        : item.badgeColor || 'bg-muted text-muted-foreground border border-border'
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Role Testing Profile Switcher & User Footer */}
        <div className="p-3 border-t border-border bg-muted/30">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Active Member
            </span>
            <div className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border capitalize">
              {user?.role || 'member'}
            </div>
          </div>

          <div className="relative">
            <select
              value={user?.id || ''}
              onChange={(e) => switchUser(e.target.value)}
              className="w-full text-xs bg-card border border-border rounded-lg px-2.5 py-2 text-foreground font-medium appearance-none focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer pr-7"
            >
              {teamProfiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name} ({p.role.toUpperCase()})
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-3 text-muted-foreground pointer-events-none" />
          </div>
        </div>
      </aside>
    </>
  );
};
