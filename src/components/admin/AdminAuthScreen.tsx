"use client";

import { useState } from "react";
import { Check, Copy, KeyRound, Lock, ShieldCheck } from "lucide-react";

interface AdminUserInfo {
  id: string;
  username: string;
  email: string;
}

export function AdminAuthScreen({
  setupRequired,
  onAuthenticated,
}: {
  setupRequired: boolean;
  onAuthenticated: (admin: AdminUserInfo) => void;
}) {
  const [mode, setMode] = useState<"setup" | "login" | "reset">(
    setupRequired ? "setup" : "login"
  );
  const [username, setUsername] = useState(
    setupRequired ? "Sakshi Mahajan" : ""
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [recoveryCodeInput, setRecoveryCodeInput] = useState("");
  const [newRecoveryCode, setNewRecoveryCode] = useState<string | null>(null);
  const [pendingAdmin, setPendingAdmin] = useState<AdminUserInfo | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCopy = async () => {
    if (!newRecoveryCode) return;
    await navigator.clipboard.writeText(newRecoveryCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Please create a strong password with at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Setup failed.");
        return;
      }
      setNewRecoveryCode(data.recoveryCode);
      setPendingAdmin(data.admin);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid username or password.");
        return;
      }
      onAuthenticated(data.admin);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    if (password.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          recoveryCode: recoveryCodeInput.trim(),
          newPassword: password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not reset password.");
        return;
      }
      setNewRecoveryCode(data.recoveryCode);
      setSuccessMsg(
        "Password reset! Save your new recovery code below, then log in."
      );
      setMode("login");
      setPassword("");
      setRecoveryCodeInput("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // One-time Recovery Code Confirmation Screen after Setup
  if (newRecoveryCode && pendingAdmin) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-14">
        <div className="w-full max-w-md bg-ivory border border-sand rounded-3xl p-8 shadow-lg text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7 text-emerald-700" />
          </div>
          <h1 className="font-serif text-3xl text-obsidian font-medium">
            Admin Account Created!
          </h1>
          <p className="text-sm text-taupe">
            Public Admin Signup is now <strong className="text-obsidian">permanently disabled</strong>.
            Save this private Recovery Code somewhere safe in case you ever forget your password:
          </p>

          <div className="bg-cream border border-brown/30 rounded-2xl p-4 flex items-center justify-between gap-2">
            <code className="text-base font-mono font-bold text-espresso tracking-wider">
              {newRecoveryCode}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              className="p-2 rounded-lg bg-beige hover:bg-sand text-espresso cursor-pointer"
              aria-label="Copy recovery code"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onAuthenticated(pendingAdmin)}
            className="w-full py-3.5 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-brown transition-colors cursor-pointer"
          >
            I Saved It — Open Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-16 flex items-start sm:items-center justify-center px-4">
      <div className="w-full max-w-md bg-ivory border border-sand rounded-3xl p-7 sm:p-9 shadow-[0_20px_50px_-28px_rgba(42,28,19,0.3)]">
        <div className="text-center mb-7">
          <div className="w-12 h-12 rounded-full bg-beige border border-sand flex items-center justify-center mx-auto mb-3">
            {mode === "reset" ? (
              <KeyRound className="w-5 h-5 text-brown" />
            ) : (
              <Lock className="w-5 h-5 text-brown" />
            )}
          </div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-brown font-semibold">
            Sakshii Fashion Studio
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-obsidian font-medium mt-1">
            {mode === "setup"
              ? "Initial Admin Setup"
              : mode === "reset"
              ? "Reset Password"
              : "Admin Login"}
          </h1>
          <p className="text-xs text-taupe mt-2">
            {mode === "setup"
              ? "One-time setup for the store owner. Create a strong private password."
              : mode === "reset"
              ? "Enter your username and private recovery code."
              : "Authorized owner access only."}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-1">
            <p>{successMsg}</p>
            {newRecoveryCode && (
              <code className="block font-mono font-bold text-obsidian pt-1">
                New Code: {newRecoveryCode}
              </code>
            )}
          </div>
        )}

        {mode === "setup" && (
          <form onSubmit={handleSetup} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
                Admin Username
              </label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="boutique-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
                Owner Email (Optional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="boutique-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
                Create Strong Private Password
              </label>
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="boutique-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
                Confirm Password
              </label>
              <input
                required
                type="password"
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="boutique-input"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-brown transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Securing Account..." : "Create Owner Account"}
            </button>
          </form>
        )}

        {mode === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
                Username or Email
              </label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Sakshi Mahajan"
                className="boutique-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
                Password
              </label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="boutique-input"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-brown transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Signing In..." : "Sign In to Dashboard"}
            </button>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setMode("reset");
              }}
              className="w-full text-center text-xs text-brown hover:text-obsidian underline underline-offset-4 pt-1 cursor-pointer"
            >
              Forgot Password? Use Recovery Code
            </button>
          </form>
        )}

        {mode === "reset" && (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
                Admin Username
              </label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Sakshi Mahajan"
                className="boutique-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
                Private Recovery Code
              </label>
              <input
                required
                value={recoveryCodeInput}
                onChange={(e) => setRecoveryCodeInput(e.target.value)}
                placeholder="SFS-XXXX-XXXX-XXXX"
                className="boutique-input font-mono"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
                New Strong Password
              </label>
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="boutique-input"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-brown transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Updating..." : "Reset Password"}
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setMode("login");
              }}
              className="w-full text-center text-xs text-taupe hover:text-obsidian pt-1 cursor-pointer"
            >
              Back to Login
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
