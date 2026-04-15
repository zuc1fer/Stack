import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { stockManagerApi } from "../api/stockManagerApi";
import type {
  AuthResponse,
  LoginPayload,
  RegisterBusinessPayload,
  SessionResponse,
} from "../types/api";

type StoredSession = AuthResponse;

type AuthContextValue = {
  session: StoredSession | null;
  isBootstrapping: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterBusinessPayload) => Promise<void>;
  syncSession: () => Promise<SessionResponse | null>;
  logout: () => void;
};

const STORAGE_KEY = "stock-pilot-session";
const AuthContext = createContext<AuthContextValue | undefined>(undefined);


function loadStoredSession(): StoredSession | null {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as StoredSession;
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}


function saveStoredSession(session: StoredSession | null) {
  if (!session) {
    window.localStorage.removeItem(STORAGE_KEY);
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}


export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<StoredSession | null>(() => loadStoredSession());
  const [isBootstrapping, setIsBootstrapping] = useState<boolean>(() =>
    Boolean(loadStoredSession()?.access_token),
  );

  useEffect(() => {
    let isActive = true;

    async function bootstrap() {
      if (!session?.access_token) {
        setIsBootstrapping(false);
        return;
      }

      try {
        const refreshed = await stockManagerApi.getMe(session.access_token);
        if (!isActive) {
          return;
        }

        const nextSession = {
          ...session,
          user: refreshed.user,
          business: refreshed.business,
        };
        setSession(nextSession);
        saveStoredSession(nextSession);
      } catch {
        if (!isActive) {
          return;
        }

        queryClient.clear();
        setSession(null);
        saveStoredSession(null);
      } finally {
        if (isActive) {
          setIsBootstrapping(false);
        }
      }
    }

    void bootstrap();

    return () => {
      isActive = false;
    };
  }, []);

  const value: AuthContextValue = {
    session,
    isBootstrapping,
    async login(payload) {
      const response = await stockManagerApi.login(payload);
      setSession(response);
      saveStoredSession(response);
    },
    async register(payload) {
      const response = await stockManagerApi.registerBusiness(payload);
      setSession(response);
      saveStoredSession(response);
    },
    async syncSession() {
      if (!session?.access_token) {
        return null;
      }

      const refreshed = await stockManagerApi.getMe(session.access_token);
      const nextSession = { ...session, ...refreshed };
      setSession(nextSession);
      saveStoredSession(nextSession);
      return refreshed;
    },
    logout() {
      queryClient.clear();
      setSession(null);
      saveStoredSession(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}


export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
