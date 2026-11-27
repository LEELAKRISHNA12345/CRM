import React, { useState } from 'react';
import {
  Menu,
  Search,
  Plus,
  Bell,
  Sun,
  Moon,
  Sparkles,
  Check,
  Trash2,
  ExternalLink,
  ChevronDown,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { useTheme } from '../../context/ThemeContext';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../lib/utils';
import { TabType } from './Sidebar';

interface NavbarProps {
  onToggleSidebar: () => void;
  openAIAssistant: () => void;
  setCurrentTab: (tab: TabType) => void;
  openQuickActionModal: (type: 'lead' | 'client' | 'deal' | 'task' | 'invoice') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleSidebar,
  openAIAssistant,
  setCurrentTab,
  openQuickActionModal,
}) => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead, clearNotifications } = useCRM();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-card/80 px-4 md:px-6 backdrop-blur-md">
      {/* Left section: mobile hamburger & search */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search Bar */}
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Search leads, clients, deals, tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-muted/50 border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:bg-background transition-all"
          />
        </div>
      </div>

      {/* Right section: Quick actions, notifications, AI, theme, user */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Quick Action Dropdown */}
        <div className="relative">
          <Button
            size="sm"
            onClick={() => setShowQuickMenu(!showQuickMenu)}
            className="gap-1.5 shadow-xs font-medium text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Create</span>
            <ChevronDown className="w-3 h-3 opacity-80" />
          </Button>

          {showQuickMenu && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setShowQuickMenu(false)} />
              <div className="absolute right-0 mt-1.5 w-48 rounded-xl border border-border bg-card shadow-lg py-1.5 z-30 animate-in fade-in-50 zoom-in-95">
                <button
                  onClick={() => {
                    openQuickActionModal('lead');
                    setShowQuickMenu(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs text-foreground hover:bg-muted transition-colors flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  New Lead
                </button>
                <button
                  onClick={() => {
                    openQuickActionModal('client');
                    setShowQuickMenu(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs text-foreground hover:bg-muted transition-colors flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  New Client
                </button>
                <button
                  onClick={() => {
                    openQuickActionModal('deal');
                    setShowQuickMenu(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs text-foreground hover:bg-muted transition-colors flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-purple-500" />
                  New Deal
                </button>
                <button
                  onClick={() => {
                    openQuickActionModal('task');
                    setShowQuickMenu(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs text-foreground hover:bg-muted transition-colors flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  New Task
                </button>
                <div className="h-px bg-border my-1" />
                <button
                  onClick={() => {
                    openQuickActionModal('invoice');
                    setShowQuickMenu(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-xs text-foreground hover:bg-muted transition-colors flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  New Invoice
                </button>
              </div>
            </>
          )}
        </div>

        {/* AI Assistant button */}
        <button
          onClick={openAIAssistant}
          className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted hover:border-primary/40 transition-colors"
          title="Open AI CRM Assistant"
        >
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="hidden md:inline">AI Co-pilot</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-card animate-pulse" />
            )}
          </button>

          {showNotifications && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setShowNotifications(false)} />
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-border bg-card shadow-xl p-4 z-30 animate-in fade-in-50 zoom-in-95">
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllNotificationsAsRead}
                        className="text-[11px] text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
                      >
                        <Check className="w-3 h-3" /> Mark read
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        onClick={clearNotifications}
                        className="text-[11px] text-muted-foreground hover:text-rose-500 transition-colors ml-2"
                        title="Clear all"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-72 overflow-y-auto py-2 space-y-2">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-center text-muted-foreground py-6">No notifications</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          markNotificationAsRead(n.id);
                          if (n.link) {
                            setCurrentTab(n.link as TabType);
                            setShowNotifications(false);
                          }
                        }}
                        className={`p-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                          n.read
                            ? 'bg-transparent border-transparent opacity-75'
                            : 'bg-muted/40 border-border hover:bg-muted'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-foreground">{n.title}</p>
                          <span className="text-[10px] text-muted-foreground shrink-0">
                            {formatDate(n.created_at)}
                          </span>
                        </div>
                        <p className="text-muted-foreground mt-0.5 leading-relaxed">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Avatar */}
        <div
          onClick={() => setCurrentTab('settings')}
          className="flex items-center gap-2 pl-2 border-l border-border cursor-pointer group"
          title="Profile & Settings"
        >
          <img
            src={user?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
            alt={user?.full_name}
            className="w-8 h-8 rounded-full object-cover ring-1 ring-border group-hover:ring-primary transition-all"
          />
          <div className="hidden xl:block text-left">
            <p className="text-xs font-semibold text-foreground leading-tight">{user?.full_name}</p>
            <p className="text-[10px] text-muted-foreground">{user?.email}</p>
          </div>
        </div>
      </div>
    </header>
  );
};
