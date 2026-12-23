"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminAuthScreen } from "@/components/admin/AdminAuthScreen";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

interface AuthState {
  loading: boolean;
  authenticated: boolean;
  setupRequired: boolean;
  admin: { id: string; username: string; email: string } | null;
}

export default function AdminPage() {
  const [auth, setAuth] = useState<AuthState>({
    loading: true,
    authenticated: false,
    setupRequired: false,
    admin: null,
  });

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      setAuth({
        loading: false,
        authenticated: Boolean(data.authenticated),
        setupRequired: Boolean(data.setupRequired),
        admin: data.admin || null,
      });
    } catch {
      setAuth((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  useEffect(() => {
    void checkAuth();
  }, [checkAuth]);

  if (auth.loading) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brown border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!auth.authenticated || !auth.admin) {
    return (
      <AdminAuthScreen
        setupRequired={auth.setupRequired}
        onAuthenticated={(admin) =>
          setAuth({
            loading: false,
            authenticated: true,
            setupRequired: false,
            admin,
          })
        }
      />
    );
  }

  return (
    <AdminDashboard
      adminName={auth.admin.username}
      onLogout={() => {
        void checkAuth();
      }}
    />
  );
}
