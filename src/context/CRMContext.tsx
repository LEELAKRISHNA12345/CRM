import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  Client,
  Lead,
  Deal,
  Task,
  Project,
  Activity,
  Invoice,
  Payment,
  Notification,
  DealStage,
  LeadStatus,
} from '../types/database';
import {
  initialClients,
  initialLeads,
  initialDeals,
  initialTasks,
  initialProjects,
  initialActivities,
  initialInvoices,
  initialPayments,
  initialNotifications,
} from '../lib/demoData';
import { useAuth } from './AuthContext';

interface CRMContextType {
  clients: Client[];
  leads: Lead[];
  deals: Deal[];
  tasks: Task[];
  projects: Project[];
  activities: Activity[];
  invoices: Invoice[];
  payments: Payment[];
  notifications: Notification[];

  // Metrics
  metrics: {
    totalClients: number;
    totalLeads: number;
    newLeadsThisMonth: number;
    activeDeals: number;
    pipelineValue: number;
    wonRevenue: number;
    pendingRevenue: number;
    overdueRevenue: number;
    conversionRate: number;
    completedProjects: number;
  };

  // Client CRUD
  addClient: (client: Omit<Client, 'id' | 'created_at' | 'updated_at'>) => Client;
  updateClient: (id: string, updates: Partial<Client>) => void;
  deleteClient: (id: string) => void;

  // Lead CRUD
  addLead: (lead: Omit<Lead, 'id' | 'created_at' | 'updated_at'>) => Lead;
  updateLead: (id: string, updates: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  convertLeadToClient: (leadId: string, dealValue?: number, expectedClose?: string) => { client: Client; deal?: Deal };

  // Deal CRUD
  addDeal: (deal: Omit<Deal, 'id' | 'created_at' | 'updated_at'>) => Deal;
  updateDeal: (id: string, updates: Partial<Deal>) => void;
  updateDealStage: (id: string, stage: DealStage) => void;
  deleteDeal: (id: string) => void;

  // Task CRUD
  addTask: (task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => Task;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;

  // Project CRUD
  addProject: (project: Omit<Project, 'id' | 'created_at' | 'updated_at'>) => Project;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  toggleMilestone: (projectId: string, milestoneId: string) => void;

  // Communication Activity CRUD
  addActivity: (activity: Omit<Activity, 'id' | 'created_at'>) => Activity;
  deleteActivity: (id: string) => void;

  // Invoice CRUD
  addInvoice: (invoice: Omit<Invoice, 'id' | 'created_at' | 'updated_at'>) => Invoice;
  updateInvoice: (id: string, updates: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  recordPayment: (payment: Omit<Payment, 'id' | 'created_at'>) => void;

  // Notifications
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  clearNotifications: () => void;

  // Data Reset / Seed Reload
  resetToDemoData: () => void;
}

const CRMContext = createContext<CRMContextType | undefined>(undefined);

export const CRMProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, organization } = useAuth();
  const orgId = organization?.id || 'a0000000-0000-0000-0000-000000000001';

  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('cf_clients');
    return saved ? JSON.parse(saved) : initialClients;
  });

  const [leads, setLeads] = useState<Lead[]>(() => {
    const saved = localStorage.getItem('cf_leads');
    return saved ? JSON.parse(saved) : initialLeads;
  });

  const [deals, setDeals] = useState<Deal[]>(() => {
    const saved = localStorage.getItem('cf_deals');
    return saved ? JSON.parse(saved) : initialDeals;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('cf_tasks');
    return saved ? JSON.parse(saved) : initialTasks;
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('cf_projects');
    return saved ? JSON.parse(saved) : initialProjects;
  });

  const [activities, setActivities] = useState<Activity[]>(() => {
    const saved = localStorage.getItem('cf_activities');
    return saved ? JSON.parse(saved) : initialActivities;
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem('cf_invoices');
    return saved ? JSON.parse(saved) : initialInvoices;
  });

  const [payments, setPayments] = useState<Payment[]>(() => {
    const saved = localStorage.getItem('cf_payments');
    return saved ? JSON.parse(saved) : initialPayments;
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('cf_notifications');
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  // Persist to local storage
  useEffect(() => { localStorage.setItem('cf_clients', JSON.stringify(clients)); }, [clients]);
  useEffect(() => { localStorage.setItem('cf_leads', JSON.stringify(leads)); }, [leads]);
  useEffect(() => { localStorage.setItem('cf_deals', JSON.stringify(deals)); }, [deals]);
  useEffect(() => { localStorage.setItem('cf_tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('cf_projects', JSON.stringify(projects)); }, [projects]);
  useEffect(() => { localStorage.setItem('cf_activities', JSON.stringify(activities)); }, [activities]);
  useEffect(() => { localStorage.setItem('cf_invoices', JSON.stringify(invoices)); }, [invoices]);
  useEffect(() => { localStorage.setItem('cf_payments', JSON.stringify(payments)); }, [payments]);
  useEffect(() => { localStorage.setItem('cf_notifications', JSON.stringify(notifications)); }, [notifications]);

  // Derived real-time metrics
  const metrics = useMemo(() => {
    const totalClients = clients.length;
    const totalLeads = leads.length;

    // Leads created in last 30 days
    const thirtyDaysAgo = Date.now() - 30 * 86400000;
    const newLeadsThisMonth = leads.filter(
      (l) => new Date(l.created_at).getTime() >= thirtyDaysAgo
    ).length;

    const activeDealsList = deals.filter(
      (d) => d.stage !== 'closed_won' && d.stage !== 'closed_lost'
    );
    const activeDeals = activeDealsList.length;
    const pipelineValue = activeDealsList.reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);

    const wonRevenue = deals
      .filter((d) => d.stage === 'closed_won')
      .reduce((acc, curr) => acc + (Number(curr.value) || 0), 0);

    const pendingRevenue = invoices
      .filter((i) => i.status === 'pending')
      .reduce((acc, curr) => acc + (Number(curr.total_amount) || 0), 0);

    const overdueRevenue = invoices
      .filter((i) => i.status === 'overdue')
      .reduce((acc, curr) => acc + (Number(curr.total_amount) || 0), 0);

    const wonLeadsCount = leads.filter((l) => l.status === 'won').length;
    const totalClosedLeads = leads.filter((l) => l.status === 'won' || l.status === 'lost').length;
    const conversionRate = totalClosedLeads > 0
      ? Math.round((wonLeadsCount / totalClosedLeads) * 100)
      : (totalLeads > 0 ? Math.round((wonLeadsCount / totalLeads) * 100) : 0);

    const completedProjects = projects.filter((p) => p.status === 'completed').length;

    return {
      totalClients,
      totalLeads,
      newLeadsThisMonth,
      activeDeals,
      pipelineValue,
      wonRevenue,
      pendingRevenue,
      overdueRevenue,
      conversionRate,
      completedProjects,
    };
  }, [clients, leads, deals, invoices, projects]);

  // CLIENT CRUD
  const addClient = (data: Omit<Client, 'id' | 'created_at' | 'updated_at'>) => {
    const newClient: Client = {
      ...data,
      id: `c-${Date.now()}`,
      organization_id: orgId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setClients((prev) => [newClient, ...prev]);

    // Record activity
    addActivity({
      organization_id: orgId,
      type: 'note',
      title: `Client created: ${newClient.name}`,
      description: `Added client profile for ${newClient.company}`,
      related_type: 'client',
      related_id: newClient.id,
      performed_by: user?.id,
    });

    return newClient;
  };

  const updateClient = (id: string, updates: Partial<Client>) => {
    setClients((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates, updated_at: new Date().toISOString() } : c))
    );
  };

  const deleteClient = (id: string) => {
    setClients((prev) => prev.filter((c) => c.id !== id));
  };

  // LEAD CRUD
  const addLead = (data: Omit<Lead, 'id' | 'created_at' | 'updated_at'>) => {
    const newLead: Lead = {
      ...data,
      id: `l-${Date.now()}`,
      organization_id: orgId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setLeads((prev) => [newLead, ...prev]);

    // Record activity
    addActivity({
      organization_id: orgId,
      type: 'status_change',
      title: `New Lead captured: ${newLead.name}`,
      description: `Source: ${newLead.source} | Company: ${newLead.company || 'N/A'}`,
      related_type: 'lead',
      related_id: newLead.id,
      performed_by: user?.id,
    });

    return newLead;
  };

  const updateLead = (id: string, updates: Partial<Lead>) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...updates, updated_at: new Date().toISOString() } : l))
    );
  };

  const deleteLead = (id: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== id));
  };

  const convertLeadToClient = (leadId: string, dealValue?: number, expectedClose?: string) => {
    const lead = leads.find((l) => l.id === leadId);
    if (!lead) throw new Error('Lead not found');

    const newClient: Client = {
      id: `c-${Date.now()}`,
      organization_id: orgId,
      name: lead.name,
      company: lead.company || `${lead.name}'s Company`,
      email: lead.email,
      phone: lead.phone,
      industry: 'Professional Services',
      status: 'active',
      total_revenue: 0,
      internal_notes: `Converted from Lead (${lead.source}). Original notes: ${lead.notes || ''}`,
      created_by: user?.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setClients((prev) => [newClient, ...prev]);

    // Update lead status to Won and link converted client
    updateLead(leadId, {
      status: 'won',
      converted_to_client_id: newClient.id,
    });

    let newDeal: Deal | undefined;
    if (dealValue !== undefined && dealValue > 0) {
      newDeal = {
        id: `d-${Date.now()}`,
        organization_id: orgId,
        title: `${newClient.company} - Initial Project`,
        client_id: newClient.id,
        lead_id: lead.id,
        value: dealValue,
        stage: 'negotiation',
        probability: 70,
        expected_close_date: expectedClose || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
        assigned_to: user?.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setDeals((prev) => [newDeal!, ...prev]);
    }

    // Add notification
    const newNotif: Notification = {
      id: `n-${Date.now()}`,
      organization_id: orgId,
      user_id: user?.id || 'u-default',
      title: 'Lead Converted to Client!',
      message: `${lead.name} (${newClient.company}) is now an official client.`,
      type: 'success',
      read: false,
      link: 'clients',
      created_at: new Date().toISOString(),
    };
    setNotifications((prev) => [newNotif, ...prev]);

    return { client: newClient, deal: newDeal };
  };

  // DEAL CRUD
  const addDeal = (data: Omit<Deal, 'id' | 'created_at' | 'updated_at'>) => {
    const newDeal: Deal = {
      ...data,
      id: `d-${Date.now()}`,
      organization_id: orgId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setDeals((prev) => [newDeal, ...prev]);
    return newDeal;
  };

  const updateDeal = (id: string, updates: Partial<Deal>) => {
    setDeals((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...updates, updated_at: new Date().toISOString() } : d))
    );
  };

  const updateDealStage = (id: string, stage: DealStage) => {
    setDeals((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          const probability = stage === 'closed_won' ? 100 : stage === 'closed_lost' ? 0 : d.probability;
          return {
            ...d,
            stage,
            probability,
            updated_at: new Date().toISOString(),
          };
        }
        return d;
      })
    );
  };

  const deleteDeal = (id: string) => {
    setDeals((prev) => prev.filter((d) => d.id !== id));
  };

  // TASK CRUD
  const addTask = (data: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => {
    const newTask: Task = {
      ...data,
      id: `t-${Date.now()}`,
      organization_id: orgId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates, updated_at: new Date().toISOString() } : t))
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // PROJECT CRUD
  const addProject = (data: Omit<Project, 'id' | 'created_at' | 'updated_at'>) => {
    const newProject: Project = {
      ...data,
      id: `p-${Date.now()}`,
      organization_id: orgId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setProjects((prev) => [newProject, ...prev]);
    return newProject;
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates, updated_at: new Date().toISOString() } : p))
    );
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleMilestone = (projectId: string, milestoneId: string) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId || !proj.milestones) return proj;
        const updatedMilestones = proj.milestones.map((m) =>
          m.id === milestoneId ? { ...m, completed: !m.completed } : m
        );
        const completedCount = updatedMilestones.filter((m) => m.completed).length;
        const newProgress = Math.round((completedCount / updatedMilestones.length) * 100);
        return {
          ...proj,
          milestones: updatedMilestones,
          progress: newProgress,
          updated_at: new Date().toISOString(),
        };
      })
    );
  };

  // COMMUNICATION ACTIVITIES
  const addActivity = (data: Omit<Activity, 'id' | 'created_at'>) => {
    const newActivity: Activity = {
      ...data,
      id: `ac-${Date.now()}`,
      organization_id: orgId,
      created_at: new Date().toISOString(),
    };
    setActivities((prev) => [newActivity, ...prev]);
    return newActivity;
  };

  const deleteActivity = (id: string) => {
    setActivities((prev) => prev.filter((a) => a.id !== id));
  };

  // INVOICES & PAYMENTS
  const addInvoice = (data: Omit<Invoice, 'id' | 'created_at' | 'updated_at'>) => {
    const newInvoice: Invoice = {
      ...data,
      id: `i-${Date.now()}`,
      organization_id: orgId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setInvoices((prev) => [newInvoice, ...prev]);
    return newInvoice;
  };

  const updateInvoice = (id: string, updates: Partial<Invoice>) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, ...updates, updated_at: new Date().toISOString() } : inv))
    );
  };

  const deleteInvoice = (id: string) => {
    setInvoices((prev) => prev.filter((i) => i.id !== id));
  };

  const recordPayment = (paymentData: Omit<Payment, 'id' | 'created_at'>) => {
    const newPayment: Payment = {
      ...paymentData,
      id: `pm-${Date.now()}`,
      organization_id: orgId,
      created_at: new Date().toISOString(),
    };
    setPayments((prev) => [newPayment, ...prev]);

    // Update invoice status to 'paid'
    updateInvoice(paymentData.invoice_id, {
      status: 'paid',
    });

    // Update client total_revenue
    const inv = invoices.find((i) => i.id === paymentData.invoice_id);
    if (inv) {
      setClients((prev) =>
        prev.map((c) =>
          c.id === inv.client_id
            ? { ...c, total_revenue: (Number(c.total_revenue) || 0) + Number(paymentData.amount) }
            : c
        )
      );
    }

    // Add activity
    addActivity({
      organization_id: orgId,
      type: 'note',
      title: `Payment received: $${paymentData.amount.toLocaleString()}`,
      description: `Method: ${paymentData.payment_method} | Ref: ${paymentData.reference_number || 'N/A'}`,
      related_type: 'client',
      related_id: inv?.client_id || '',
      performed_by: user?.id,
    });
  };

  // NOTIFICATIONS
  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // DATA RESET
  const resetToDemoData = () => {
    setClients(initialClients);
    setLeads(initialLeads);
    setDeals(initialDeals);
    setTasks(initialTasks);
    setProjects(initialProjects);
    setActivities(initialActivities);
    setInvoices(initialInvoices);
    setPayments(initialPayments);
    setNotifications(initialNotifications);
    localStorage.removeItem('cf_clients');
    localStorage.removeItem('cf_leads');
    localStorage.removeItem('cf_deals');
    localStorage.removeItem('cf_tasks');
    localStorage.removeItem('cf_projects');
    localStorage.removeItem('cf_activities');
    localStorage.removeItem('cf_invoices');
    localStorage.removeItem('cf_payments');
    localStorage.removeItem('cf_notifications');
  };

  return (
    <CRMContext.Provider
      value={{
        clients,
        leads,
        deals,
        tasks,
        projects,
        activities,
        invoices,
        payments,
        notifications,
        metrics,
        addClient,
        updateClient,
        deleteClient,
        addLead,
        updateLead,
        deleteLead,
        convertLeadToClient,
        addDeal,
        updateDeal,
        updateDealStage,
        deleteDeal,
        addTask,
        updateTask,
        deleteTask,
        addProject,
        updateProject,
        deleteProject,
        toggleMilestone,
        addActivity,
        deleteActivity,
        addInvoice,
        updateInvoice,
        deleteInvoice,
        recordPayment,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        clearNotifications,
        resetToDemoData,
      }}
    >
      {children}
    </CRMContext.Provider>
  );
};

export const useCRM = () => {
  const context = useContext(CRMContext);
  if (!context) {
    throw new Error('useCRM must be used within a CRMProvider');
  }
  return context;
};
