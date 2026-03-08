import * as SecureStore from "expo-secure-store";
import React, { createContext, useEffect, useMemo, useState } from "react";

type AuthCtx = {
  token: string | null;
  loading: boolean;
  setToken: (t: string | null) => Promise<void>;
};

export const AuthContext = createContext<AuthCtx>({
  token: null,
  loading: true,
  setToken: async () => {},
});

const KEY = "auth_token";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const t = await SecureStore.getItemAsync(KEY);
      setTokenState(t);
      setLoading(false);
    })();
  }, []);

  async function setToken(t: string | null) {
    if (!t) {
      await SecureStore.deleteItemAsync(KEY);
      setTokenState(null);
      return;
    }
    await SecureStore.setItemAsync(KEY, t);
    setTokenState(t);
  }

  const value = useMemo(() => ({ token, loading, setToken }), [token, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
