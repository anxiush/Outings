import {
  createContext,
  useState,
  useEffect,
  useRef,
} from "react";

import {
  loginUser,
  getUserProfile,
} from "../api/auth";

import {
  saveTokens,
  getAccessToken,
  getRefreshToken,
  removeTokens,
} from "../utils/tokens";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const sessionVersion = useRef(0);

  // Handle expired authentication sessions
  useEffect(() => {
    function handleSessionExpired() {
      sessionVersion.current += 1;

      removeTokens();
      setUser(null);
      setError("");
      setLoading(false);
    }

    window.addEventListener(
      "auth:expired",
      handleSessionExpired
    );

    return () => {
      window.removeEventListener(
        "auth:expired",
        handleSessionExpired
      );
    };
  }, []);

  // Restore authentication on application startup
  useEffect(() => {
    let active = true;
    const version = sessionVersion.current;

    function isCurrentSession() {
      return active && version === sessionVersion.current;
    }

    async function initializeAuth() {
      const token = getAccessToken();
      const refreshToken = getRefreshToken();

      if (!token && !refreshToken) {
        if (isCurrentSession()) setLoading(false);
        return;
      }

      try {
        const profile = await getUserProfile();

        if (isCurrentSession()) {
          setUser(profile);
        }

      } catch (error) {
        if (!isCurrentSession()) return;

        if (error.response?.status === 401) {
          removeTokens();
          setUser(null);
        } else {
          setError("Unable to restore your session.");
        }

      } finally {
        if (isCurrentSession()) {
          setLoading(false);
        }
      }
    }

    initializeAuth();

    return () => {
      active = false;
    };
  }, []);

  // Login
  async function login(credentials) {
    const version = ++sessionVersion.current;

    setError("");
    setLoading(false);

    try {
      const tokens = await loginUser(credentials);

      if (version !== sessionVersion.current) {
        throw new Error("Authentication session changed.");
      }

      saveTokens(tokens);

      const profile = await getUserProfile();

      if (version !== sessionVersion.current) {
        throw new Error("Authentication session changed.");
      }

      setUser(profile);

      return profile;

    } catch (error) {
      if (version === sessionVersion.current) {
        removeTokens();
        setUser(null);
      }

      throw error;
    }
  }

  // Logout
  function logout() {
    sessionVersion.current += 1;

    removeTokens();
    setUser(null);
    setError("");
    setLoading(false);
  }

  const value = {
    user,
    loading,
    error,
    isAuthenticated: Boolean(user),
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}