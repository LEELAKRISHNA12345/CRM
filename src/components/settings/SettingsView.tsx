import React, { useState } from 'react';
import {
  Settings,
  User,
  Building,
  Users,
  Shield,
  Database,
  Moon,
  Sun,
  LogOut,
  Plus,
  Trash2,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  Key,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useCRM } from '../../context/CRMContext';
import { useToast } from '../ui/Toast';
import { UserRole } from '../../types/database';

export const SettingsView: React.FC = () => {
  const {
    user,
    organization,
    teamProfiles,
    role,
    isAdmin,
    updateCurrentUserProfile,
    updateOrganization,
    addTeamMember,
    removeTeamMember,
    isConfiguredWithSupabase,
    signOut,
  } = useAuth();

  const { theme, setTheme } = useTheme();
  const { resetToDemoData } = useCRM();
  const { success, info } = useToast();

  const [activeTab, setActiveTab] = useState<'profile' | 'organization' | 'team' | 'database'>('profile');

  // Profile Form state
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [department, setDepartment] = useState(user?.department || '');

  // Org Form state
  const [orgName, setOrgName] = useState(organization?.name || '');
  const [currency, setCurrency] = useState(organization?.currency || 'USD');
  const [timezone, setTimezone] = useState(organization?.timezone || 'America/New_York');

  // Add Member state
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<UserRole>('member');
  const [isAddingMember, setIsAddingMember] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUserProfile({
      full_name: fullName,
      email,
      phone,
      department,
    });
    success('Profile Updated', 'Saved user profile changes.');
  };

  const handleSaveOrg = (e: React.FormEvent) => {
    e.preventDefault();
    updateOrganization({
      name: orgName,
      currency,
      timezone,
    });
    success('Organization Saved', 'Updated enterprise organization details.');
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim() || !newMemberEmail.trim()) return;

    addTeamMember({
      organization_id: organization?.id || '',
      full_name: newMemberName.trim(),
      email: newMemberEmail.trim(),
      role: newMemberRole,
      status: 'active',
      avatar_url: `https://images.unsplash.com/photo-${Math.floor(1500000000000 + Math.random() * 100000000)}?w=100&auto=format&fit=crop&q=80`,
    });

    setNewMemberName('');
    setNewMemberEmail('');
    setIsAddingMember(false);
    success('Team Member Added', `Invited ${newMemberName} as ${newMemberRole}.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Settings & Team Management</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Configure profile credentials, team access permissions, and database sync.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={() => signOut()} className="gap-1.5 text-xs text-rose-600 border-rose-500/20 hover:bg-rose-500/10">
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </Button>
      </div>

      {/* Nav Tabs */}
      <div className="flex border-b border-border text-xs font-semibold gap-1">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-1.5 pb-2.5 px-3 border-b-2 transition-colors ${
            activeTab === 'profile'
              ? 'border-primary text-primary font-bold'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          My Profile
        </button>

        <button
          onClick={() => setActiveTab('organization')}
          className={`flex items-center gap-1.5 pb-2.5 px-3 border-b-2 transition-colors ${
            activeTab === 'organization'
              ? 'border-primary text-primary font-bold'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Building className="w-3.5 h-3.5" />
          Organization
        </button>

        <button
          onClick={() => setActiveTab('team')}
          className={`flex items-center gap-1.5 pb-2.5 px-3 border-b-2 transition-colors ${
            activeTab === 'team'
              ? 'border-primary text-primary font-bold'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Team & Roles ({teamProfiles.length})
        </button>

        <button
          onClick={() => setActiveTab('database')}
          className={`flex items-center gap-1.5 pb-2.5 px-3 border-b-2 transition-colors ${
            activeTab === 'database'
              ? 'border-primary text-primary font-bold'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          Supabase & Database
        </button>
      </div>

      {/* TAB 1: Profile */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your personal account credentials and role info.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-foreground">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-foreground">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-foreground">Direct Phone</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-foreground">Department / Title</label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" size="sm">
                    Save Profile
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Theme & Display Mode */}
          <Card>
            <CardHeader>
              <CardTitle>Appearance & Theme</CardTitle>
              <CardDescription>Customize UI visual theme.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-all ${
                    theme === 'light'
                      ? 'border-primary bg-primary/10 text-primary ring-1 ring-primary'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <Sun className="w-4 h-4" />
                  Light Mode
                </button>

                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-all ${
                    theme === 'dark'
                      ? 'border-primary bg-primary/10 text-primary ring-1 ring-primary'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <Moon className="w-4 h-4" />
                  Dark Mode
                </button>
              </div>

              <div className="p-3 rounded-xl border border-border bg-muted/20 text-xs space-y-1">
                <span className="font-semibold text-foreground">Assigned Role:</span>
                <p className="text-muted-foreground capitalize">{role} (Full administrative access)</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 2: Organization */}
      {activeTab === 'organization' && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Workspace Organization Details</CardTitle>
            <CardDescription>Enterprise tenant profile, billing currency, and operational timezone.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveOrg} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-foreground">Organization Legal Name</label>
                <input
                  type="text"
                  required
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-foreground">Default Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="CAD">CAD ($)</option>
                    <option value="AUD">AUD ($)</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-foreground">Operating Timezone</label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    <option value="America/New_York">Eastern Time (US & Canada)</option>
                    <option value="America/Chicago">Central Time (US & Canada)</option>
                    <option value="America/Los_Angeles">Pacific Time (US & Canada)</option>
                    <option value="Europe/London">London / GMT</option>
                    <option value="Asia/Kolkata">India Standard Time (IST)</option>
                    <option value="Asia/Singapore">Singapore (SGT)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" size="sm">
                  Save Organization
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* TAB 3: Team Members */}
      {activeTab === 'team' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-foreground">Team Members & Permissions</h3>
              <p className="text-xs text-muted-foreground">Manage user roles and organization access.</p>
            </div>

            <Button size="sm" onClick={() => setIsAddingMember(!isAddingMember)} className="gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              Invite Member
            </Button>
          </div>

          {/* Add Member Drawer */}
          {isAddingMember && (
            <Card className="border-primary/40">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Invite Colleague to CRM</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddMember} className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                    className="rounded-lg border border-border bg-background px-3 py-1.5 focus:ring-1 focus:ring-primary"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Work Email"
                    value={newMemberEmail}
                    onChange={(e) => setNewMemberEmail(e.target.value)}
                    className="rounded-lg border border-border bg-background px-3 py-1.5 focus:ring-1 focus:ring-primary"
                  />
                  <select
                    value={newMemberRole}
                    onChange={(e) => setNewMemberRole(e.target.value as UserRole)}
                    className="rounded-lg border border-border bg-background px-3 py-1.5 focus:ring-1 focus:ring-primary capitalize"
                  >
                    <option value="admin">Admin</option>
                    <option value="member">Member</option>
                    <option value="viewer">Viewer</option>
                  </select>
                  <Button type="submit" size="sm">
                    Send Invite
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Member List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teamProfiles.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-xl border border-border bg-card flex items-center justify-between gap-3 shadow-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={p.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                    alt={p.full_name}
                    className="w-10 h-10 rounded-full object-cover ring-1 ring-border shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground truncate">{p.full_name}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{p.email}</p>
                    <Badge variant="outline" size="sm" className="mt-1 capitalize">
                      {p.role}
                    </Badge>
                  </div>
                </div>

                {p.id !== user?.id && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => removeTeamMember(p.id)}
                    className="h-7 w-7 text-muted-foreground hover:text-rose-500 shrink-0"
                    title="Remove member"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Supabase & Database Sync */}
      {activeTab === 'database' && (
        <div className="space-y-4 max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-4 h-4 text-primary" />
                Supabase PostgreSQL Backend Status
              </CardTitle>
              <CardDescription>
                Full schema migrations, RLS row level security, and persistence details.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="p-4 rounded-xl border border-border bg-muted/20 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-foreground">Database Engine:</span>
                    <Badge variant={isConfiguredWithSupabase ? 'success' : 'default'} size="sm">
                      {isConfiguredWithSupabase ? 'Connected to Remote Supabase' : 'Built-in Local Sandbox Mode (Active)'}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground mt-1 leading-relaxed">
                    ClientFlow CRM includes complete SQL migrations in <code>supabase/migrations/001_initial_schema.sql</code> and sample seed records in <code>supabase/seed.sql</code>.
                  </p>
                </div>
              </div>

              {/* Instructions to connect Supabase */}
              <div className="p-4 rounded-xl border border-border bg-card space-y-2">
                <p className="font-bold text-foreground flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-primary" />
                  How to connect your live Supabase database:
                </p>
                <ol className="list-decimal list-inside text-muted-foreground space-y-1 pl-1 leading-relaxed">
                  <li>Create a free project at <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-primary hover:underline">supabase.com</a>.</li>
                  <li>Copy SQL statements from <code>supabase/migrations/001_initial_schema.sql</code> into the Supabase SQL Editor and execute.</li>
                  <li>In your local <code>.env.local</code> file, add:
                    <pre className="mt-1 p-2 rounded bg-muted/60 font-mono text-[11px] text-foreground">
                      VITE_SUPABASE_URL=https://your-project.supabase.co{'\n'}
                      VITE_SUPABASE_ANON_KEY=your-anon-public-key
                    </pre>
                  </li>
                  <li>The app automatically switches to live remote sync upon restart!</li>
                </ol>
              </div>

              {/* Reset to Demo Data button */}
              <div className="pt-2 border-t border-border flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">Reset Demo Data</p>
                  <p className="text-[11px] text-muted-foreground">Restore initial enterprise sample records across all modules.</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    resetToDemoData();
                    success('Demo Data Reset', 'Restored default enterprise CRM dataset.');
                  }}
                  className="gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Restore Seed Data
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
