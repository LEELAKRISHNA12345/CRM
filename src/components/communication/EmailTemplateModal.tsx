import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Copy, Check, Mail, Sparkles } from 'lucide-react';
import { useToast } from '../ui/Toast';

interface EmailTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EmailTemplateModal: React.FC<EmailTemplateModalProps> = ({ isOpen, onClose }) => {
  const { success } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const templates = [
    {
      id: 'demo-follow-up',
      category: 'Sales Pipeline',
      title: 'Post-Demo Follow-up & Next Steps',
      subject: 'Great connecting today - ClientFlow overview & custom proposal',
      body: `Hi {{Contact_Name}},

Thank you for taking the time to walk through our platform today. It was great learning more about {{Company_Name}}'s workflow goals.

As discussed, I’ve tailored our technical scope and SLA breakdown based on your priority requirements:
1. Automated multi-tenant pipeline isolation
2. Real-time telemetry dashboard & custom billing rules
3. Priority 99.95% uptime SLA

You can review our proposal and schedule our next review session using the link below:
{{Proposal_Link}}

Looking forward to hearing your thoughts.

Best regards,
{{Your_Name}}
{{Your_Title}} | ClientFlow CRM`,
    },
    {
      id: 'overdue-invoice',
      category: 'Billing & Accounting',
      title: 'Friendly Overdue Invoice Reminder',
      subject: 'Follow-up regarding Invoice #{{Invoice_Number}} - {{Company_Name}}',
      body: `Hi {{Contact_Name}},

I hope you’re having a productive week.

This is a gentle reminder that invoice #{{Invoice_Number}} for {{Invoice_Amount}} was due on {{Due_Date}} and is currently pending payment.

Could you please confirm if this has been submitted to your accounts payable department for processing?

A copy of the invoice is attached for your records. Please let me know if you need any additional tax documentation or PO reference updates.

Thank you,
{{Your_Name}}
ClientFlow Accounts Team`,
    },
    {
      id: 'contract-review',
      category: 'Closing & Contracts',
      title: 'Master Services Agreement for Sign-off',
      subject: 'Agreement for review & execution - {{Company_Name}} & ClientFlow',
      body: `Hi {{Contact_Name}},

We are thrilled about the opportunity to partner with {{Company_Name}}.

Attached is the finalized Master Services Agreement incorporating the terms and delivery milestones we agreed upon in our negotiation session.

Once you have reviewed and signed via DocuSign, our engineering team will initiate your tenant onboarding sprint.

Please let me know if you or your legal team have any questions before signing.

Warm regards,
{{Your_Name}}`,
    },
    {
      id: 'client-checkin',
      category: 'Retention & Success',
      title: 'Quarterly Value & Adoption Check-in',
      subject: 'Quarterly review: {{Company_Name}} progress & optimization check',
      body: `Hi {{Contact_Name}},

Hope you're having a wonderful quarter!

I've been monitoring {{Company_Name}}'s metrics over the last 90 days and wanted to highlight that your team has successfully achieved a 40% reduction in lead response turnaround time.

I’d love to schedule a brief 20-minute catch-up to review your upcoming roadmap priorities and explore how we can support your next growth phase.

Would next Thursday at 2:00 PM EST work for your schedule?

Best,
{{Your_Name}}`,
    },
  ];

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    success('Copied to Clipboard!', 'Template ready to paste into your email client.');
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Professional Email & Outreach Templates"
      description="Field-tested communication templates for high-velocity enterprise B2B sales."
      maxWidth="2xl"
    >
      <div className="space-y-4">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className="p-4 rounded-xl border border-border bg-card hover:border-primary/40 transition-colors space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded">
                  {tpl.category}
                </span>
                <h4 className="text-sm font-bold text-foreground mt-1">{tpl.title}</h4>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(tpl.id, `Subject: ${tpl.subject}\n\n${tpl.body}`)}
                className="gap-1.5 h-7 text-xs"
              >
                {copiedId === tpl.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Email
                  </>
                )}
              </Button>
            </div>

            <div className="p-2.5 rounded-lg bg-muted/40 border border-border text-xs text-foreground font-medium">
              <span className="text-muted-foreground font-normal">Subject: </span>
              {tpl.subject}
            </div>

            <pre className="p-3 rounded-lg bg-muted/20 border border-border text-[11px] text-muted-foreground whitespace-pre-wrap font-sans leading-relaxed">
              {tpl.body}
            </pre>
          </div>
        ))}

        <div className="flex justify-end pt-2">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
