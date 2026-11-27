import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, Organization, UserRole } from '../types/database';
import { initialProfiles, initialOrganization } from '../lib/demoData';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface AuthContextType {
  user: Profile | null;
  organization: Organization | null;
  teamProfiles: Profile[];
  role: UserRole;
  isAdmin: boolean;
  isOwner: boolean;
  isConfiguredWithSupabase: boolean;
  switchUser: (profileId: string) => void;
  updateCurrentUserProfile: (updates: Partial<Profile>) => void;
  updateOrganization: (updates: Partial<Organization>) => void;
  addTeamMember: (member: Omit<Profile, 'id' | 'created_at' | 'updated_at'>) => void;
  removeTeamMember: (profileId: string) => void;
  signIn: (email: string, password?: string) => Promise<void>;
  signUp: (email: string, fullName: string, orgName: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [teamProfiles, setTeamProfiles] = useState<Profile[]>(() => {
    const saved = localStorage.getItem('clientflow_profiles');
    return saved ? JSON.parse(saved) : initialProfiles;
  });

  const [organization, setOrganization] = useState<Organization | null>(() => {
    const saved = localStorage.getItem('clientflow_org');
    return saved ? JSON.parse(saved) : initialOrganization;
  });

  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    const saved = localStorage.getItem('clientflow_current_user_id');
    return saved || initialProfiles[0].id;
  });

  useEffect(() => {
    localStorage.setItem('clientflow_profiles', JSON.stringify(teamProfiles));
  }, [teamProfiles]);

  useEffect(() => {
    if (organization) {
      localStorage.setItem('clientflow_org', JSON.stringify(organization));
    }
  }, [organization]);

  useEffect(() => {
    localStorage.setItem('clientflow_current_user_id', currentUserId);
  }, [currentUserId]);

  const currentUser = teamProfiles.find((p) => p.id === currentUserId) || teamProfiles[0];
  const role: UserRole = currentUser ? currentUser.role : 'member';
  const isAdmin = role === 'admin' || role === 'owner';
  const isOwner = role === 'owner';

  const switchUser = (profileId: string) => {
    const found = teamProfiles.find((p) => p.id === profileId);
    if (found) {
      setCurrentUserId(profileId);
    }
  };

  const updateCurrentUserProfile = (updates: Partial<Profile>) => {
    setTeamProfiles((prev) =>
      prev.map((p) => (p.id === currentUserId ? { ...p, ...updates, updated_at: new Date().toISOString() } : p))
    );
  };

  const updateOrganization = (updates: Partial<Organization>) => {
    setOrganization((prev) => (prev ? { ...prev, ...updates, updated_at: new Date().toISOString() } : null));
  };

  const addTeamMember = (memberData: Omit<Profile, 'id' | 'created_at' | 'updated_at'>) => {
    const newMember: Profile = {
      ...memberData,
      id: `u-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setTeamProfiles((prev) => [...prev, newMember]);
  };

  const removeTeamMember = (profileId: string) => {
    if (profileId === currentUserId) return; // Prevent deleting yourself
    setTeamProfiles((prev) => prev.filter((p) => p.id !== profileId));
  };

  const signIn = async (email: string, password?: string) => {
    if (isSupabaseConfigured && supabase && password) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    }
    const matching = teamProfiles.find((p) => p.email.toLowerCase() === email.toLowerCase());
    if (matching) {
      setCurrentUserId(matching.id);
    }
  };

  const signUp = async (email: string, fullName: string, orgName: string) => {
    const newOrgId = `org-${Date.now()}`;
    const newOrg: Organization = {
      id: newOrgId,
      name: orgName,
      slug: orgName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      plan: 'pro',
      currency: 'USD',
      timezone: 'UTC',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const newProfile: Profile = {
      id: `u-${Date.now()}`,
      organization_id: newOrgId,
      full_name: fullName,
      email,
      role: 'owner',
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setOrganization(newOrg);
    setTeamProfiles([newProfile]);
    setCurrentUserId(newProfile.id);
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    // Switch to first default or stay in preview
    if (teamProfiles.length > 0) {
      setCurrentUserId(teamProfiles[0].id);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: currentUser,
        organization,
        teamProfiles,
        role,
        isAdmin,
        isOwner,
        isConfiguredWithSupabase: isSupabaseConfigured,
        switchUser,
        updateCurrentUserProfile,
        updateOrganization,
        addTeamMember,
        removeTeamMember,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
