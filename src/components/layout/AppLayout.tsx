import React, { useState } from 'react';
import { Sidebar, TabType } from './Sidebar';
import { Navbar } from './Navbar';
import { DashboardView } from '../dashboard/DashboardView';
import { LeadsList } from '../leads/LeadsList';
import { ClientsList } from '../clients/ClientsList';
import { KanbanBoard } from '../pipeline/KanbanBoard';
import { TaskManager } from '../tasks/TaskManager';
import { ProjectsList } from '../projects/ProjectsList';
import { CommunicationCenter } from '../communication/CommunicationCenter';
import { InvoicesList } from '../invoices/InvoicesList';
import { AnalyticsDashboard } from '../reports/AnalyticsDashboard';
import { SettingsView } from '../settings/SettingsView';
import { AIAssistantDrawer } from '../ai/AIAssistantDrawer';

// Quick action modals
import { LeadModal } from '../leads/LeadModal';
import { ClientModal } from '../clients/ClientModal';
import { DealModal } from '../pipeline/DealModal';
import { TaskModal } from '../tasks/TaskModal';
import { InvoiceBuilderModal } from '../invoices/InvoiceBuilderModal';
import { LogInteractionModal } from '../communication/LogInteractionModal';

import { useCRM } from '../../context/CRMContext';
import { useToast } from '../ui/Toast';

export const AppLayout: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<TabType>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);

  // Quick Action Modal states
  const [quickActionModal, setQuickActionModal] = useState<
    'lead' | 'client' | 'deal' | 'task' | 'invoice' | 'log' | null
  >(null);
  const [targetClientIdForAction, setTargetClientIdForAction] = useState<string | undefined>(undefined);

  const { addLead, addClient, addDeal, addTask } = useCRM();
  const { success } = useToast();

  const handleOpenLogInteraction = (clientId: string) => {
    setTargetClientIdForAction(clientId);
    setQuickActionModal('log');
  };

  const handleOpenCreateInvoice = (clientId: string) => {
    setTargetClientIdForAction(clientId);
    setQuickActionModal('invoice');
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans antialiased">
      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        openAIAssistant={() => setIsAIAssistantOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          openAIAssistant={() => setIsAIAssistantOpen(true)}
          setCurrentTab={setCurrentTab}
          openQuickActionModal={(type) => {
            setTargetClientIdForAction(undefined);
            setQuickActionModal(type);
          }}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-in fade-in-50 duration-150">
          {currentTab === 'dashboard' && (
            <DashboardView
              setCurrentTab={setCurrentTab}
              openQuickActionModal={(type) => setQuickActionModal(type)}
              openAIAssistant={() => setIsAIAssistantOpen(true)}
            />
          )}

          {currentTab === 'leads' && <LeadsList />}

          {currentTab === 'clients' && (
            <ClientsList
              onOpenLogInteraction={handleOpenLogInteraction}
              onOpenCreateInvoice={handleOpenCreateInvoice}
            />
          )}

          {currentTab === 'pipeline' && <KanbanBoard />}

          {currentTab === 'tasks' && <TaskManager />}

          {currentTab === 'projects' && <ProjectsList />}

          {currentTab === 'communication' && <CommunicationCenter />}

          {currentTab === 'invoices' && <InvoicesList />}

          {currentTab === 'reports' && <AnalyticsDashboard />}

          {currentTab === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* AI CRM Assistant Drawer */}
      <AIAssistantDrawer
        isOpen={isAIAssistantOpen}
        onClose={() => setIsAIAssistantOpen(false)}
      />

      {/* Global Quick Action Modals */}
      {quickActionModal === 'lead' && (
        <LeadModal
          isOpen={true}
          onClose={() => setQuickActionModal(null)}
          onSubmit={(data) => {
            addLead(data);
            success('Lead Captured', `Added ${data.name} to database.`);
          }}
        />
      )}

      {quickActionModal === 'client' && (
        <ClientModal
          isOpen={true}
          onClose={() => setQuickActionModal(null)}
          onSubmit={(data) => {
            addClient(data);
            success('Client Registered', `Created account for ${data.company}.`);
          }}
        />
      )}

      {quickActionModal === 'deal' && (
        <DealModal
          isOpen={true}
          onClose={() => setQuickActionModal(null)}
          onSubmit={(data) => {
            addDeal(data);
            success('Deal Created', `Added ${data.title} to pipeline.`);
          }}
        />
      )}

      {quickActionModal === 'task' && (
        <TaskModal
          isOpen={true}
          onClose={() => setQuickActionModal(null)}
          onSubmit={(data) => {
            addTask(data);
            success('Task Scheduled', `Created task "${data.title}".`);
          }}
        />
      )}

      {quickActionModal === 'invoice' && (
        <InvoiceBuilderModal
          isOpen={true}
          defaultClientId={targetClientIdForAction}
          onClose={() => {
            setQuickActionModal(null);
            setTargetClientIdForAction(undefined);
          }}
        />
      )}

      {quickActionModal === 'log' && (
        <LogInteractionModal
          isOpen={true}
          defaultClientId={targetClientIdForAction}
          onClose={() => {
            setQuickActionModal(null);
            setTargetClientIdForAction(undefined);
          }}
        />
      )}
    </div>
  );
};
