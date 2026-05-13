import { useState, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Database,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import {
  useGetCallerUserProfile,
  useSaveCallerUserProfile,
} from "@/hooks/useQueries";
import { toast } from "sonner";

export default function SignupPage() {
  const { login, clear, identity, isLoggingIn, isLoginError, loginError } =
    useInternetIdentity();
  const navigate = useNavigate();
  const { data: profile, isFetched } = useGetCallerUserProfile();
  const saveProfile = useSaveCallerUserProfile();

  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [step, setStep] = useState<"form" | "profile">("form");

  // If logged in and profile already exists, go to dashboard
  useEffect(() => {
    if (identity && isFetched) {
      if (profile) {
        navigate({ to: "/dashboard", replace: true });
      } else {
        setStep("profile");
      }
    }
  }, [identity, isFetched, profile, navigate]);

  useEffect(() => {
    if (isLoginError && loginError) {
      if (loginError.message !== "User is already authenticated") {
        toast.error(loginError.message ?? "Login failed");
      } else {
        clear();
        setTimeout(() => login(), 300);
      }
    }
  }, [isLoginError, loginError, clear, login]);

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    login();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError("Name is required");
      return;
    }
    if (trimmed.length < 2) {
      setNameError("Name must be at least 2 characters");
      return;
    }
    setNameError("");
    try {
      await saveProfile.mutateAsync({ name: trimmed });
      toast.success("Profile created! Welcome to DistFS.");
      navigate({ to: "/dashboard", replace: true });
    } catch {
      toast.error("Failed to save profile. Please try again.");
    }
  };

  return (
    <div className="min-h-screen hero-bg dot-grid flex items-center justify-center px-4 py-12">
      <div
        className="fixed top-0 right-1/3 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, oklch(0.65 0.22 200), transparent)",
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
          {step === "form" ? (
            <>
              <h1 className="text-2xl font-bold text-foreground mb-2">
                Create account
              </h1>
              <p className="text-muted-foreground text-sm">
                Start your distributed storage journey
              </p>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-foreground mb-2">
                Almost there!
              </h1>
              <p className="text-muted-foreground text-sm">
                Set up your profile to complete registration
              </p>
            </>
          )}
        </div>

        <div className="glass-card-dark p-8">
          {step === "form" ? (
            <>
              {/* II notice */}
              <div className="flex items-start gap-3 p-4 rounded-xl bg-primary/10 border border-primary/20 mb-6">
                <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground mb-1">
                    Passwordless Registration
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Create your account using Internet Identity. No passwords
                    needed — your identity is cryptographically secured.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSignup} className="space-y-5">
                <div className="space-y-1.5">
                  <Label htmlFor="fullname">Full Name (display only)</Label>
                  <Input
                    id="fullname"
                    type="text"
                    placeholder="John Doe"
                    className="bg-input/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email">Email (display only)</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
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
                </div>

                <Button
                  type="submit"
                  className="w-full gap-2 shadow-glow-sm"
                  disabled={isLoggingIn}
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      Create Account with Internet Identity
                    </>
                  )}
                </Button>
              </form>

              <div className="mt-6 text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="text-primary hover:underline font-medium"
                >
                  Sign in
                </Link>
              </div>
            </>
          ) : (
            /* Profile setup step */
            <>
              <div className="flex items-center justify-center mb-6">
                <div className="w-16 h-16 rounded-full bg-primary/20 border-2 border-primary/40 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-primary" />
                </div>
              </div>
              <p className="text-center text-sm text-muted-foreground mb-6">
                Identity verified! Set your display name to continue.
              </p>

              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="space-y-1.5">
                  <Label htmlFor="profile-name">Your Name</Label>
                  <Input
                    id="profile-name"
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-input/50"
                    autoFocus
                  />
                  {nameError && (
                    <p className="text-xs text-destructive">{nameError}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full gap-2 shadow-glow-sm"
                  disabled={saveProfile.isPending}
                >
                  {saveProfile.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Complete Setup"
                  )}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
