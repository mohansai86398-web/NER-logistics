import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types/index.js';
import { api } from '../api/client.js';

interface AuthContextType {
  currentUser: UserProfile;
  availableUsers: UserProfile[];
  token: string | null;
  switchRole: (role: UserRole) => Promise<void>;
  selectUser: (user: UserProfile) => void;
  isLoading: boolean;
}

const DEFAULT_USER: UserProfile = {
  id: 'usr_gov_admin_01',
  name: 'Dr. Debabrata Saikia',
  email: 'admin.saikia@ner-logistics.gov.in',
  role: 'gov_admin',
  designation: 'Principal Disaster Logistics Commissioner',
  district: 'Kamrup Metropolitan (Guwahati)',
  state: 'Assam',
  badgeNumber: 'NER-ADM-8801',
  department: 'North Eastern Council & State Disaster Management Authority'
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile>(DEFAULT_USER);
  const [availableUsers, setAvailableUsers] = useState<UserProfile[]>([DEFAULT_USER]);
  const [token, setToken] = useState<string | null>('ner_token_default');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const users = await api.getUsers();
        if (users && users.length > 0) {
          setAvailableUsers(users);
          const savedId = localStorage.getItem('ner_current_user_id');
          const matched = users.find(u => u.id === savedId) || users[0];
          setCurrentUser(matched);
        }
      } catch (err) {
        console.warn('Using local fallback user profiles:', err);
      } finally {
        setIsLoading(false);
      }
    };
    initAuth();
  }, []);

  const switchRole = async (role: UserRole) => {
    try {
      const res = await api.login(undefined, role);
      if (res && res.user) {
        setCurrentUser(res.user);
        setToken(res.token);
        localStorage.setItem('ner_current_user_id', res.user.id);
      }
    } catch (err) {
      console.error('Role switch failed:', err);
      const matched = availableUsers.find(u => u.role === role);
      if (matched) {
        setCurrentUser(matched);
        localStorage.setItem('ner_current_user_id', matched.id);
      }
    }
  };

  const selectUser = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem('ner_current_user_id', user.id);
  };

  return (
    <AuthContext.Provider value={{ currentUser, availableUsers, token, switchRole, selectUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
