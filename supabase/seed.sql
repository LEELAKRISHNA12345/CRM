-- ====================================================================
-- CLIENTFLOW CRM - REALISTIC ENTERPRISE SEED DATA
-- ====================================================================

-- 1. Demo Organization
INSERT INTO organizations (id, name, slug, domain, plan, currency, timezone)
VALUES (
    'a0000000-0000-0000-0000-000000000001',
    'Apex Growth Solutions',
    'apex-growth',
    'apexgrowth.io',
    'enterprise',
    'USD',
    'America/New_York'
) ON CONFLICT (id) DO NOTHING;

-- 2. Demo User Profiles
INSERT INTO profiles (id, organization_id, full_name, email, role, department, status)
VALUES 
(
    'u0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'Alex Mercer',
    'alex@apexgrowth.io',
    'admin',
    'Executive & Sales',
    'active'
),
(
    'u0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'Sarah Lin',
    'sarah.l@apexgrowth.io',
    'member',
    'Client Success',
    'active'
),
(
    'u0000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000001',
    'Marcus Vance',
    'marcus@apexgrowth.io',
    'member',
    'Business Development',
    'active'
) ON CONFLICT (id) DO NOTHING;

-- Organization Memberships
INSERT INTO organization_members (organization_id, user_id, role)
VALUES 
('a0000000-0000-0000-0000-000000000001', 'u0000000-0000-0000-0000-000000000001', 'admin'),
('a0000000-0000-0000-0000-000000000001', 'u0000000-0000-0000-0000-000000000002', 'member'),
('a0000000-0000-0000-0000-000000000001', 'u0000000-0000-0000-0000-000000000003', 'member')
ON CONFLICT DO NOTHING;

-- 3. Clients
INSERT INTO clients (id, organization_id, name, company, email, phone, website, industry, status, total_revenue, internal_notes)
VALUES 
(
    'c0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'Evelyn Reed',
    'NovaCloud Dynamics',
    'evelyn.reed@novacloud.com',
    '+1 (555) 234-8901',
    'https://novacloud.com',
    'Cloud Infrastructure',
    'active',
    48500.00,
    'Key enterprise client. Looking to expand retention retainer in Q3.'
),
(
    'c0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'Jonathan Burke',
    'FinPulse Capital',
    'jburke@finpulsecap.io',
    '+1 (555) 345-6712',
    'https://finpulsecap.io',
    'FinTech & Asset Management',
    'active',
    32000.00,
    'Fast-moving FinTech startup. Always pays within 7 days of invoicing.'
),
(
    'c0000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000001',
    'Dr. Aris Thorne',
    'BioSynthetix Labs',
    'athorne@biosynthetix.health',
    '+1 (555) 876-1234',
    'https://biosynthetix.health',
    'Biotech / Healthcare',
    'active',
    19500.00,
    'Strict compliance requirements. HIPAA documentation on file.'
),
(
    'c0000000-0000-0000-0000-000000000004',
    'a0000000-0000-0000-0000-000000000001',
    'Claire Montgomery',
    'Vanguard Retail Group',
    'cmontgomery@vanguardretail.com',
    '+1 (555) 901-2384',
    'https://vanguardretail.com',
    'E-Commerce & Retail',
    'inactive',
    12400.00,
    'Completed holiday migration project. Scheduled for re-engagement check next month.'
) ON CONFLICT (id) DO NOTHING;

-- 4. Leads
INSERT INTO leads (id, organization_id, name, company, email, phone, source, budget, requirements, notes, status, assigned_to)
VALUES 
(
    'l0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'Samuel Sterling',
    'OmniLogistics Global',
    's.sterling@omnilogistics.net',
    '+1 (555) 678-4321',
    'linkedin',
    35000.00,
    'Need custom analytics dashboard and fleet tracking CRM integration.',
    'Very responsive. Executive demo completed on Tuesday.',
    'negotiation',
    'u0000000-0000-0000-0000-000000000001'
),
(
    'l0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'Priya Sharma',
    'KitePay Systems',
    'psharma@kitepay.co',
    '+1 (555) 432-8765',
    'referral',
    24000.00,
    'Automated invoice reconciliation and client billing portal.',
    'Referred by Jonathan Burke from FinPulse.',
    'proposal_sent',
    'u0000000-0000-0000-0000-000000000003'
),
(
    'l0000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000001',
    'Derek Zhao',
    'Aether Robotics',
    'dzhao@aetherrobotics.ai',
    '+1 (555) 987-6543',
    'website',
    50000.00,
    'AI pipeline workflow automation and customer telemetry dashboard.',
    'Inbound form submission. Series B stage.',
    'qualified',
    'u0000000-0000-0000-0000-000000000001'
),
(
    'l0000000-0000-0000-0000-000000000004',
    'a0000000-0000-0000-0000-000000000001',
    'Hannah Abbot',
    'GreenPeak Solar',
    'hannah@greenpeakenergy.org',
    '+1 (555) 765-4320',
    'event',
    18000.00,
    'Lead management and field rep dispatching software.',
    'Met at CleanTech Summit 2026.',
    'contacted',
    'u0000000-0000-0000-0000-000000000002'
),
(
    'l0000000-0000-0000-0000-000000000005',
    'a0000000-0000-0000-0000-000000000001',
    'Lucas Gomez',
    'Zenith Media Works',
    'lucas@zenithmw.com',
    '+1 (555) 321-9876',
    'cold_outreach',
    12000.00,
    'Client onboarding pipeline and asset approval flow.',
    'New inbound interest via cold campaign sequence.',
    'new',
    'u0000000-0000-0000-0000-000000000003'
) ON CONFLICT (id) DO NOTHING;

-- 5. Deals (Pipeline)
INSERT INTO deals (id, organization_id, title, client_id, lead_id, value, stage, probability, expected_close_date, assigned_to)
VALUES 
(
    'd0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'OmniLogistics Full Platform Rollout',
    NULL,
    'l0000000-0000-0000-0000-000000000001',
    35000.00,
    'negotiation',
    85,
    CURRENT_DATE + INTERVAL '10 days',
    'u0000000-0000-0000-0000-000000000001'
),
(
    'd0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'KitePay Billing & Portal Engine',
    NULL,
    'l0000000-0000-0000-0000-000000000002',
    24000.00,
    'proposal_sent',
    60,
    CURRENT_DATE + INTERVAL '18 days',
    'u0000000-0000-0000-0000-000000000003'
),
(
    'd0000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000001',
    'Aether Robotics Telemetry & CRM Sync',
    NULL,
    'l0000000-0000-0000-0000-000000000003',
    50000.00,
    'demo_scheduled',
    40,
    CURRENT_DATE + INTERVAL '28 days',
    'u0000000-0000-0000-0000-000000000001'
),
(
    'd0000000-0000-0000-0000-000000000004',
    'a0000000-0000-0000-0000-000000000001',
    'NovaCloud Annual Infrastructure Expansion',
    'c0000000-0000-0000-0000-000000000001',
    NULL,
    42000.00,
    'closed_won',
    100,
    CURRENT_DATE - INTERVAL '5 days',
    'u0000000-0000-0000-0000-000000000001'
),
(
    'd0000000-0000-0000-0000-000000000005',
    'a0000000-0000-0000-0000-000000000001',
    'GreenPeak Dispatch Workflow',
    NULL,
    'l0000000-0000-0000-0000-000000000004',
    18000.00,
    'contacted',
    25,
    CURRENT_DATE + INTERVAL '45 days',
    'u0000000-0000-0000-0000-000000000002'
) ON CONFLICT (id) DO NOTHING;

-- 6. Projects
INSERT INTO projects (id, organization_id, client_id, name, description, budget, deadline, status, progress, created_by)
VALUES 
(
    'p0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'c0000000-0000-0000-0000-000000000001',
    'NovaCloud Enterprise Portal v3',
    'Complete overhaul of client tenant provisioning and role-based permissions dashboard.',
    32000.00,
    CURRENT_DATE + INTERVAL '24 days',
    'in_progress',
    65,
    'u0000000-0000-0000-0000-000000000001'
),
(
    'p0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'c0000000-0000-0000-0000-000000000002',
    'FinPulse Real-Time Ledger Integration',
    'High throughput financial transaction webhook processor and audit trail generator.',
    28000.00,
    CURRENT_DATE + INTERVAL '40 days',
    'in_progress',
    40,
    'u0000000-0000-0000-0000-000000000002'
),
(
    'p0000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000001',
    'c0000000-0000-0000-0000-000000000003',
    'BioSynthetix HIPAA Secure Data Hub',
    'End-to-end encrypted medical telemetry collector and reporting module.',
    19500.00,
    CURRENT_DATE - INTERVAL '10 days',
    'completed',
    100,
    'u0000000-0000-0000-0000-000000000001'
) ON CONFLICT (id) DO NOTHING;

-- 7. Tasks
INSERT INTO tasks (id, organization_id, title, description, priority, status, due_date, assigned_to, related_type, related_id)
VALUES 
(
    't0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'Send revised SLA agreement to OmniLogistics',
    'Incorporate the 99.95% uptime clause requested by Samuel Sterling.',
    'urgent',
    'pending',
    CURRENT_DATE + INTERVAL '1 day',
    'u0000000-0000-0000-0000-000000000001',
    'deal',
    'd0000000-0000-0000-0000-000000000001'
),
(
    't0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'Technical architecture walk-through with KitePay',
    'Review Supabase RLS security model and API webhook authentication with Priya.',
    'high',
    'pending',
    CURRENT_DATE + INTERVAL '2 days',
    'u0000000-0000-0000-0000-000000000003',
    'lead',
    'l0000000-0000-0000-0000-000000000002'
),
(
    't0000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000001',
    'Prepare monthly performance review for NovaCloud',
    'Collate system response benchmarks and deliverable completion stats.',
    'medium',
    'in_progress',
    CURRENT_DATE + INTERVAL '3 days',
    'u0000000-0000-0000-0000-000000000002',
    'client',
    'c0000000-0000-0000-0000-000000000001'
),
(
    't0000000-0000-0000-0000-000000000004',
    'a0000000-0000-0000-0000-000000000001',
    'Follow up on outstanding invoice #INV-2026-003',
    'Friendly payment reminder to FinPulse accounting team.',
    'high',
    'pending',
    CURRENT_DATE + INTERVAL '1 day',
    'u0000000-0000-0000-0000-000000000001',
    'client',
    'c0000000-0000-0000-0000-000000000002'
) ON CONFLICT (id) DO NOTHING;

-- 8. Activities / Communication
INSERT INTO activities (id, organization_id, type, title, description, duration_minutes, outcome, related_type, related_id, performed_by, created_at)
VALUES 
(
    'ac000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'meeting',
    'Product Demonstration with OmniLogistics',
    'Presented the executive dashboard and automated dispatch pipeline. Samuel was impressed by the real-time telemetry.',
    45,
    'Moved deal to final contract stage',
    'lead',
    'l0000000-0000-0000-0000-000000000001',
    'u0000000-0000-0000-0000-000000000001',
    NOW() - INTERVAL '2 days'
),
(
    'ac000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'email',
    'Scope & Pricing Proposal Sent',
    'Sent detailed technical specification document and 3-stage billing milestones to Priya Sharma.',
    15,
    'Awaiting client sign-off',
    'lead',
    'l0000000-0000-0000-0000-000000000002',
    'u0000000-0000-0000-0000-000000000003',
    NOW() - INTERVAL '3 days'
),
(
    'ac000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000001',
    'call',
    'Quarterly Check-in Call with Evelyn Reed',
    'Discussed NovaCloud tenant usage metrics. Evelyn expressed interest in adding 50 more team seats.',
    30,
    'Expansion opportunity identified',
    'client',
    'c0000000-0000-0000-0000-000000000001',
    'u0000000-0000-0000-0000-000000000002',
    NOW() - INTERVAL '4 days'
),
(
    'ac000000-0000-0000-0000-000000000004',
    'a0000000-0000-0000-0000-000000000001',
    'whatsapp',
    'Quick confirmation on staging deployment',
    'Confirmed staging environment credentials with FinPulse tech lead.',
    10,
    'Staging access confirmed',
    'client',
    'c0000000-0000-0000-0000-000000000002',
    'u0000000-0000-0000-0000-000000000001',
    NOW() - INTERVAL '1 day'
) ON CONFLICT (id) DO NOTHING;

-- 9. Invoices & Items
INSERT INTO invoices (id, organization_id, client_id, invoice_number, issue_date, due_date, status, subtotal, tax_rate, tax_amount, total_amount, notes, created_by)
VALUES 
(
    'i0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'c0000000-0000-0000-0000-000000000001',
    'INV-2026-001',
    CURRENT_DATE - INTERVAL '30 days',
    CURRENT_DATE - INTERVAL '15 days',
    'paid',
    24000.00,
    8.50,
    2040.00,
    26040.00,
    'Phase 1 Architecture & Implementation - NovaCloud Enterprise Portal',
    'u0000000-0000-0000-0000-000000000001'
),
(
    'i0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'c0000000-0000-0000-0000-000000000001',
    'INV-2026-002',
    CURRENT_DATE - INTERVAL '5 days',
    CURRENT_DATE + INTERVAL '10 days',
    'pending',
    18500.00,
    8.50,
    1572.50,
    20072.50,
    'Phase 2 Portal Development & Security Hardening',
    'u0000000-0000-0000-0000-000000000001'
),
(
    'i0000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000001',
    'c0000000-0000-0000-0000-000000000002',
    'INV-2026-003',
    CURRENT_DATE - INTERVAL '25 days',
    CURRENT_DATE - INTERVAL '5 days',
    'overdue',
    15000.00,
    8.50,
    1275.00,
    16275.00,
    'FinPulse Ledger Integration Milestone 1',
    'u0000000-0000-0000-0000-000000000002'
) ON CONFLICT (id) DO NOTHING;

-- Invoice Items
INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, amount)
VALUES 
('i0000000-0000-0000-0000-000000000001', 'Cloud Infrastructure Design & Setup', 1, 12000.00, 12000.00),
('i0000000-0000-0000-0000-000000000001', 'Authentication & Multi-Tenant IAM System', 1, 12000.00, 12000.00),
('i0000000-0000-0000-0000-000000000002', 'Portal UI Frontend Engineering (Sprints 1-4)', 80, 175.00, 14000.00),
('i0000000-0000-0000-0000-000000000002', 'Database Performance Tuning & RLS Audits', 1, 4500.00, 4500.00),
('i0000000-0000-0000-0000-000000000003', 'Financial Webhook Queue Implementation', 1, 15000.00, 15000.00)
ON CONFLICT DO NOTHING;

-- 10. Payments
INSERT INTO payments (id, organization_id, invoice_id, amount, payment_date, payment_method, reference_number, notes)
VALUES 
(
    'pm000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'i0000000-0000-0000-0000-000000000001',
    26040.00,
    CURRENT_DATE - INTERVAL '16 days',
    'bank_transfer',
    'WIRE-NOVA-882194',
    'Received in full via J.P. Morgan Chase wire.'
) ON CONFLICT (id) DO NOTHING;

-- 11. Notifications
INSERT INTO notifications (id, organization_id, user_id, title, message, type, read, link)
VALUES 
(
    'n0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'u0000000-0000-0000-0000-000000000001',
    'Deal Won: NovaCloud Expansion',
    'NovaCloud Annual Infrastructure Expansion ($42,000) was marked as Won!',
    'success',
    false,
    '/pipeline'
),
(
    'n0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'u0000000-0000-0000-0000-000000000001',
    'Invoice Past Due Reminder',
    'Invoice INV-2026-003 for FinPulse Capital ($16,275.00) is 5 days overdue.',
    'warning',
    false,
    '/invoices'
),
(
    'n0000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000001',
    'u0000000-0000-0000-0000-000000000001',
    'Upcoming Follow-up with OmniLogistics',
    'Task due tomorrow: Send revised SLA agreement to Samuel Sterling.',
    'reminder',
    true,
    '/tasks'
) ON CONFLICT (id) DO NOTHING;
