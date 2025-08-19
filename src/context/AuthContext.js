import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  inMemoryPersistence,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
} from "firebase/auth";
import axios from "axios";
import "../Firebase"; // initializes your app

const AuthContext = createContext(null);

const API_URL = "http://localhost:5000";

const api = axios.create({ baseURL: API_URL });

export const AuthProvider = ({ children }) => {
  const auth = useMemo(() => getAuth(), []);
  const [user, setUser] = useState(null);
  const [jwt, setJwt] = useState(null);
  const [loading, setLoading] = useState(true);

  // Attach JWT to every request
  useEffect(() => {
    const reqId = api.interceptors.request.use((cfg) => {
      if (jwt) cfg.headers.Authorization = `Bearer ${jwt}`;
      return cfg;
    });
    // Auto-logout on 401
    const resId = api.interceptors.response.use(
      (r) => r,
      (err) => {
        if (err?.response?.status === 401) {
          clearSession();
        }
        return Promise.reject(err);
      }
    );
    return () => {
      api.interceptors.request.eject(reqId);
      api.interceptors.response.eject(resId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jwt]);

  const saveSession = (u, t) => {
    setUser(u);
    setJwt(t);
    try {
      localStorage.setItem("authUser", JSON.stringify(u));
      localStorage.setItem("jwt", t);
    } catch {}
  };

  const clearSession = () => {
    setUser(null);
    setJwt(null);
    try {
      localStorage.removeItem("authUser");
      localStorage.removeItem("jwt");
    } catch {}
  };

  // ---- LOGIN (email/password) ----
  async function login(email, password, persist = "local") {
    // Optional: control how sticky the Firebase session is
    const persistence =
      persist === "session"
        ? browserSessionPersistence
        : persist === "none"
        ? inMemoryPersistence
        : browserLocalPersistence;

    await setPersistence(auth, persistence);

    const cred = await signInWithEmailAndPassword(auth, email, password);
    const idToken = await cred.user.getIdToken(true); // fresh token

    const { data } = await api.post(
      "/auth/login",
      { idToken },
      { headers: { "Content-Type": "application/json" } }
    );
    if (!data?.token || !data?.user) {
      throw new Error("Server did not return token/user");
    }
    saveSession(data.user, data.token);
    return data.user;
  }

  // ---- REGISTER (customer) ----
  async function registerCustomer({ name, email, phone, password, address }) {
    const { data } = await api.post(
      "/api/auth/register",
      { name, email, phone, password, address },
      { headers: { "Content-Type": "application/json" } }
    );
    if (!data?.token || !data?.user) {
      throw new Error("Server did not return token/user");
    }
    // Reuse the same session keys your AuthContext expects
    saveSession(data.user, data.token);
    return data.user;
  }

  // ---- LOGOUT ----
  const logout = async () => {
    try {
      await fbSignOut(auth);
    } catch {}
    clearSession();
  };

  const isAdmin = !!user && user.role === "admin";

  // Allow pages (like AdminRegister) to use a token+user returned by server
  const adoptSession = (token, user) => {
    if (!token || !user) throw new Error("Missing token/user");
    saveSession(user, token);
  };

  // ---- BOOTSTRAP FROM LOCAL STORAGE VERIFY ----
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const savedUser = localStorage.getItem("authUser");
        const savedJwt = localStorage.getItem("jwt");
        if (savedUser && savedJwt) {
          if (cancelled) return;
          setUser(JSON.parse(savedUser));
          setJwt(savedJwt);
          // Verify server-side and pick up latest user fields/role
          const { data } = await api.get("/auth/me", {
            headers: { Authorization: `Bearer ${savedJwt}` },
          });
          if (!cancelled) {
            if (data) setUser(data);
            else clearSession();
          }
        }
      } catch {
        if (!cancelled) clearSession();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      jwt,
      isAdmin,
      loading,
      login,
      logout,
      registerCustomer,
      adoptSession,
    }),
    [user, jwt, isAdmin, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
};
