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

  const logout = () => {
    setRiderToken(null);
    setUser(null);
  };

  return (
    <RiderAuthContext.Provider value={{ user, setSession, refreshProfile, logout }}>
      {children}
    </RiderAuthContext.Provider>
  );
}

export function useRiderAuth() {
  const ctx = useContext(RiderAuthContext);
  if (!ctx) throw new Error('useRiderAuth must be used inside RiderAuthProvider');
  return ctx;
}
