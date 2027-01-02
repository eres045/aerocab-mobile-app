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
  saveProfile: (payload: { name?: string; email?: string; city?: string }) => Promise<void>;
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

  const saveProfile = async (payload: { name?: string; email?: string; city?: string }) => {
    setUser((prev) => (prev ? { ...prev, ...payload } : prev));
    if (!getRiderToken()) return;
    const res = await riderApi.updateProfile(payload);
    setUser(res.user);
  };

  const logout = () => {
    setRiderToken(null);
    setUser(null);
  };

  return (
    <RiderAuthContext.Provider
      value={{ user, setSession, saveProfile, refreshProfile, logout }}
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
