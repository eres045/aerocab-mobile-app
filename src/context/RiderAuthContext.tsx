import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { getRiderToken, riderApi, setRiderToken } from '../services/riderApi';
import { UserProfile } from '../types/app';

interface RiderAuthContextValue {
  user: UserProfile | null;
  setSession: (token: string, user: UserProfile) => void;
  updateLocalEmail: (email: string) => void;
  updateLocalName: (fullName: string) => void;
  refreshProfile: () => Promise<void>;
  logout: () => void;
}

const RiderAuthContext = createContext<RiderAuthContextValue | null>(null);

export function RiderAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);

  const refreshProfile = async () => {
    if (!getRiderToken()) return;
    try {
      const res = await riderApi.getProfile();
      setUser(res.user);
    } catch {
      setRiderToken(null);
      setUser(null);
    }
  };

  useEffect(() => {
    void refreshProfile();
  }, []);

  const setSession = (token: string, nextUser: UserProfile) => {
    setRiderToken(token);
    setUser(nextUser);
  };

  const updateLocalEmail = (email: string) => {
    setUser((prev) => (prev ? { ...prev, email } : prev));
    try {
      window.localStorage.setItem('aerocab_recovery_email', email);
    } catch {
      // ignore storage errors
    }
  };

  const updateLocalName = (fullName: string) => {
    setUser((prev) => (prev ? { ...prev, name: fullName } : prev));
    try {
      window.localStorage.setItem('aerocab_full_name', fullName);
    } catch {
      // ignore storage errors
    }
  };

  const logout = () => {
    setRiderToken(null);
    setUser(null);
  };

  return (
    <RiderAuthContext.Provider
      value={{ user, setSession, updateLocalEmail, updateLocalName, refreshProfile, logout }}
    >
      {children}
    </RiderAuthContext.Provider>
  );
}

export function useRiderAuth() {
  const ctx = useContext(RiderAuthContext);
  if (!ctx) throw new Error('useRiderAuth must be used inside RiderAuthProvider');
  return ctx;
}
