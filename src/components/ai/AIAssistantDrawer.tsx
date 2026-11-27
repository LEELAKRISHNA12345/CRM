import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  AlertTriangle,
  TrendingUp,
  Mail,
  CheckCircle,
  HelpCircle,
  Clock,
  Building,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate } from '../../lib/utils';

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  time: string;
}

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({ isOpen, onClose }) => {
  const { metrics, leads, clients, deals, tasks, activities, invoices } = useCRM();
  const { user } = useAuth();

  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-1',
      sender: 'ai',
      text: `Hello ${user?.full_name?.split(' ')[0] || 'there'}! I'm your ClientFlow AI Co-Pilot. I can analyze your sales pipeline, flag neglected leads, draft personalized emails, or summarize daily executive performance. What can I do for you today?`,
      time: 'Just now',
    },
  ]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  if (!isOpen) return null;

  // AI Knowledge generator based on real CRM context
  const generateAIResponse = (query: string): string => {
    const q = query.toLowerCase();

    // 1. Daily Business / Executive Summary
    if (q.includes('daily') || q.includes('summary') || q.includes('overview') || q.includes('performance')) {
      const overdueCount = tasks.filter((t) => t.status !== 'completed' && t.due_date && new Date(t.due_date).getTime() < Date.now()).length;
      const topDeal = [...deals].sort((a, b) => b.value - a.value)[0];

      return `📊 **Executive Briefing for Today:**
- **Active Pipeline Value:** ${formatCurrency(metrics.pipelineValue)} across ${metrics.activeDeals} deals.
- **Won Revenue to Date:** ${formatCurrency(metrics.wonRevenue)} (${metrics.conversionRate}% win conversion rate).
- **Accounts Payable Status:** ${formatCurrency(metrics.pendingRevenue)} pending collection, ${formatCurrency(metrics.overdueRevenue)} currently overdue.
- **Urgent Action Items:** You have ${overdueCount} overdue task(s) requiring immediate attention.
- **Top Revenue Opportunity:** "${topDeal?.title}" valued at ${formatCurrency(topDeal?.value || 0)} in stage "${topDeal?.stage}".`;
    }

    // 2. Leads that need attention
    if (q.includes('neglected') || q.includes('lead') || q.includes('attention')) {
      const pendingLeads = leads.filter((l) => l.status === 'new' || l.status === 'contacted');
      if (pendingLeads.length === 0) {
        return `✅ All leads are currently qualified or actively moving through the sales pipeline!`;
      }
      return `⚠️ **Leads Requiring Immediate Outreach:**
${pendingLeads.map((l) => `• **${l.name}** (${l.company || 'Direct'}) - Source: ${l.source}, Est. Budget: ${formatCurrency(l.budget)}. Status is currently **${l.status}**.`).join('\n')}

💡 *Recommendation:* Send an introductory discovery questionnaire or schedule a 15-minute qualification call today.`;
    }

    // 3. Draft email / messages
    if (q.includes('draft') || q.includes('message') || q.includes('email') || q.includes('write')) {
      const lead = leads[0];
      return `✉️ **Draft Follow-up Message for ${lead ? lead.name : 'Prospect'}:**

**Subject:** Following up on our platform discussion - Next steps for ${lead ? lead.company || 'your team' : 'your team'}

Hi ${lead ? lead.name : 'there'},

I wanted to quickly follow up on our previous conversation regarding your workflow goals. Based on what you shared, our enterprise pipeline could streamline your team's turnaround time by 35%.

Would you have 15 minutes this Thursday or Friday for a brief walk-through of our technical specifications?

Best regards,
${user?.full_name || 'Account Executive'}
ClientFlow CRM`;
    }

    // 4. Client history summary
    if (q.includes('client') || q.includes('history') || q.includes('customer')) {
      const client = clients[0];
      const clientActs = activities.filter((a) => a.related_type === 'client' && a.related_id === client?.id);
      return `🏢 **Account Brief: ${client?.company || 'NovaCloud Dynamics'}**
- **Primary Contact:** ${client?.name} (${client?.email})
- **Relationship Status:** ${client?.status.toUpperCase()}
- **Lifetime Revenue:** ${formatCurrency(client?.total_revenue || 0)}
- **Recent Touchpoints:** ${clientActs.length} recorded interactions (latest: "${clientActs[0]?.title || 'Quarterly check-in'}").
- **Strategy Note:** ${client?.internal_notes || 'Stable enterprise account. Recommended for annual retainer expansion.'}`;
    }

    // 5. Default intelligent assistant reply
    return `I analyzed your CRM live state. Currently you are tracking **${clients.length} active client accounts**, **${leads.length} leads in qualification**, and **${deals.length} deals in the pipeline** with an aggregate pipeline value of **${formatCurrency(metrics.pipelineValue)}**.

Would you like me to:
1. Identify leads that haven't been contacted in 7+ days
2. Draft an invoice reminder email for overdue balances (${formatCurrency(metrics.overdueRevenue)})
3. Suggest the next best follow-up action for your highest-value deal`;
  };

  const handleSend = (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      time: 'Now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    setTimeout(() => {
      const response = generateAIResponse(text);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: response,
          time: 'Just now',
        },
      ]);
      setIsThinking(false);
    }, 700);
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] bg-card/95 backdrop-blur-xl border-l border-border shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/20">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
              ClientFlow AI Assistant
              <span className="text-[10px] bg-emerald-500/10 text-emerald-600 px-1.5 py-0.2 rounded-full font-bold">
                Online
              </span>
            </h3>
            <p className="text-[11px] text-muted-foreground">Connected to live CRM telemetry</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Suggested Quick Prompt Chips */}
      <div className="p-3 border-b border-border bg-muted/10 flex gap-1.5 overflow-x-auto no-scrollbar">
        <button
          onClick={() => handleSend('Generate daily business summary')}
          className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full border border-border bg-card hover:bg-muted hover:border-primary/40 transition-colors text-foreground"
        >
          📊 Daily Summary
        </button>
        <button
          onClick={() => handleSend('Which leads need attention?')}
          className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full border border-border bg-card hover:bg-muted hover:border-primary/40 transition-colors text-foreground"
        >
          ⚠️ Neglected Leads
        </button>
        <button
          onClick={() => handleSend('Draft professional follow-up email')}
          className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full border border-border bg-card hover:bg-muted hover:border-primary/40 transition-colors text-foreground"
        >
          ✉️ Draft Email
        </button>
      </div>

      {/* Conversation Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-2.5 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div
              className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 text-xs ${
                m.sender === 'user'
                  ? 'bg-primary text-white font-bold'
                  : 'bg-primary/10 text-primary'
              }`}
            >
              {m.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>

            <div
              className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-primary text-white rounded-tr-xs'
                  : 'bg-muted/40 border border-border text-foreground rounded-tl-xs'
              }`}
            >
              <div className="whitespace-pre-wrap">{m.text}</div>
              <span
                className={`text-[9px] block mt-1 ${
                  m.sender === 'user' ? 'text-white/70 text-right' : 'text-muted-foreground'
                }`}
              >
                {m.time}
              </span>
            </div>
          </div>
        ))}

        {isThinking && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground italic pl-9">
            <Sparkles className="w-3.5 h-3.5 animate-spin text-primary" />
            <span>Analyzing CRM pipeline data...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div className="p-3.5 border-t border-border bg-card">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Ask about deals, clients, or request a draft..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <Button type="submit" size="icon" disabled={!input.trim() || isThinking} className="h-8 w-8 shrink-0">
            <Send className="w-3.5 h-3.5" />
          </Button>
        </form>
      </div>
    </div>
  );
};
