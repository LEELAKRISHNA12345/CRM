# ClientFlow CRM - Enterprise Customer Relationship Platform

**ClientFlow CRM** is a production-ready, full-stack Customer Relationship Management SaaS platform built with React 18, TypeScript, Tailwind CSS, Lucide icons, Recharts, and Supabase / PostgreSQL.

---

## 🚀 Live Local Server
The development server is running and accessible at:
- **Local:** [http://localhost:5173/](http://localhost:5173/)
- **Network:** [http://10.147.255.172:5173/](http://10.147.255.172:5173/)

---

## 🌟 Key Modules & Capabilities

1. **Executive Command Dashboard**
   - Live KPI cards: Total Clients, Leads, Active Pipeline Value, Closed Won Revenue, Conversion Rate, Overdue Invoices.
   - Recharts interactive Monthly Revenue Area Chart, Lead Acquisition Donut Chart, and Pipeline Stage Value Bar Funnel.
   - Priority Action Items and Recent Touchpoints feeds.

2. **Lead Management**
   - Capture, filter, sort, and paginate leads.
   - Track budget, source, stage (New, Contacted, Qualified, Proposal Sent, Negotiation, Won, Lost), and team assignee.
   - One-click **"Convert to Client"** workflow that automatically elevates the lead into an active Client account and creates an associated deal in the Sales Pipeline.
   - Full CSV Export.

3. **Client 360° Directory**
   - Detailed client profiles: contact information, company website, address, industry, and total revenue.
   - Comprehensive **360° Modal View** showing connected active projects, lifetime invoices, and historical communication touchpoint timeline.

4. **Interactive Sales Pipeline (Kanban Board)**
   - Visual drag-and-drop or column navigation across 7 deal stages (`Lead In`, `Contacted`, `Demo / Pitch`, `Proposal Sent`, `Negotiation`, `Closed Won 🎉`, `Closed Lost`).
   - Confetti particle celebration when closing a deal as Won.
   - Real-time pipeline value calculation per column and across the entire pipeline.
   - Filter by deal owner and quick deal creation.

5. **Task & Follow-up Management**
   - Switch between **List View** and **Interactive Monthly Calendar View**.
   - Prioritization (Urgent, High, Medium, Low), due dates, status toggling, and overdue indicators.
   - Linked to specific client or lead records.

6. **Project Management**
   - Deliverable progress tracking with interactive milestone checklists.
   - Budget allocation and target deadline tracking.

7. **Omni-channel Communication Center**
   - Log customer touchpoints across Phone Calls, Emails, Video Meetings, WhatsApp messages, and internal account notes.
   - Built-in library of professional B2B outreach email templates (Post-demo follow-up, overdue invoice notices, contract review requests, adoption check-ins) with one-click copy.

8. **Invoices & Billing**
   - Dynamic invoice builder with itemized deliverables, automatic tax calculation, and payment terms.
   - Printable invoice layout with **jsPDF Instant Download**.
   - Payment recording workflow supporting bank wire, credit card, Stripe, and PayPal with reference numbers.

9. **Reports & Business Analytics**
   - Financial comparisons: gross invoiced revenue vs. net margin.
   - Pipeline drop-off conversion funnel and top revenue client concentration rankings.
   - Executive CSV analytics export.

10. **Settings & Team Access Management**
    - Role-based permissions (Owner, Admin, Member, Viewer).
    - Quick member switcher to test different user roles and views.
    - Dark & Light mode toggle with persistent preferences.
    - Restore Demo Seed Data button.

11. **AI CRM Assistant Co-Pilot**
    - Floating drawer connected to live CRM telemetry.
    - Generates daily executive business summaries.
    - Identifies neglected leads requiring follow-up.
    - Summarizes customer interaction history.
    - Drafts personalized follow-up emails.

---

## 🗄️ Database Schema & Supabase Setup

The database schema is fully normalized and located in `supabase/migrations/001_initial_schema.sql` with sample seed records in `supabase/seed.sql`.

### Tables Included:
- `organizations` - Multi-tenant workspace configuration
- `profiles` - User profile records extending Supabase Auth
- `organization_members` - Role-based multi-tenancy mapping
- `clients` - Customer accounts and lifetime revenue
- `leads` - Sales prospects, stages, and source attribution
- `deals` - Sales pipeline opportunities with stage probabilities
- `tasks` - Action items and follow-ups
- `projects` & `project_milestones` - Client delivery contracts
- `activities` - Customer interaction touchpoint logs
- `invoices` & `invoice_items` - Commercial itemized billing
- `payments` - Recorded payment transactions
- `notifications` - Alerts and activity notifications

### How to Connect Remote Supabase:
1. Create a project at [https://supabase.com](https://supabase.com).
2. Run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor.
3. Add your credentials to `.env.local`:
   ```bash
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
4. Restart the server — the app automatically syncs with your live Supabase database!
