import { useState, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Database, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { toast } from "sonner";

export default function LoginPage() {
  const { login, clear, loginStatus, identity, isLoggingIn, isLoginError, loginError } =
    useInternetIdentity();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [email, setEmail] = useState("");

  // Redirect if already authenticated
  useEffect(() => {
    if (identity) {
      navigate({ to: "/dashboard", replace: true });
    }
  }, [identity, navigate]);

  useEffect(() => {
    if (isLoginError && loginError) {
      if (loginError.message === "User is already authenticated") {
        // Clear and retry
        clear();
        setTimeout(() => login(), 300);
      } else {
        toast.error(loginError.message ?? "Login failed");
      }
    }
  }, [isLoginError, loginError, clear, login]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login();
  };

  return (
    <div className="min-h-screen hero-bg dot-grid flex items-center justify-center px-4 py-12">
      {/* Background orbs */}
      <div
        className="fixed top-0 left-1/3 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{
          background: "radial-gradient(circle, oklch(0.62 0.22 255), transparent)",
        }}
      />

      <div className="w-full max-w-md fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30">
              <Database className="w-5 h-5 text-primary" />
            </div>
            <span className="font-bold text-lg tracking-tight">DistFS</span>
          </Link>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            Welcome back
          </h1>
          <p className="text-muted-foreground text-sm">
            Sign in to your distributed storage account
          </p>
        </div>

        {/* Card */}
        <div className="glass-card-dark p-8">
          {/* II notice */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-primary/10 border border-primary/20 mb-6">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground mb-1">
                Internet Identity Authentication
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                DistFS uses Internet Identity for secure, passwordless login.
                Your credentials are stored locally — no passwords required.
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email (display only)</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-input/50"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password (display only)</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  className="bg-input/50 pr-10"
                  readOnly
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPass((s) => !s)}
                >
                  {showPass ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                Authentication is handled by Internet Identity below
              </p>
            </div>

            <Button
              type="submit"
              className="w-full gap-2 shadow-glow-sm"
              disabled={isLoggingIn || loginStatus === "initializing"}
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Connecting to Identity...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Sign In with Internet Identity
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link to="/signup" className="text-primary hover:underline font-medium">
              Create account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
