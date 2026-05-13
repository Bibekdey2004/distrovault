import { Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  Layers,
  GitFork,
  Activity,
  ArrowRight,
  Database,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Secure Upload",
    desc: "End-to-end encrypted transfers with cryptographic verification at every stage.",
    color: "text-blue-400",
    bg: "bg-blue-400/10 border-blue-400/20",
  },
  {
    icon: Layers,
    title: "Chunk Storage",
    desc: "Files split into 256 KB chunks and distributed intelligently across nodes.",
    color: "text-cyan-400",
    bg: "bg-cyan-400/10 border-cyan-400/20",
  },
  {
    icon: GitFork,
    title: "Replication",
    desc: "Automatic multi-node replication ensures your data is always available.",
    color: "text-violet-400",
    bg: "bg-violet-400/10 border-violet-400/20",
  },
  {
    icon: Activity,
    title: "Real-time Analytics",
    desc: "Live monitoring of node health, storage capacity, and transfer metrics.",
    color: "text-emerald-400",
    bg: "bg-emerald-400/10 border-emerald-400/20",
  },
];

const STATS = [
  { label: "Uptime SLA", value: "99.99%" },
  { label: "Avg Latency", value: "< 8ms" },
  { label: "Max File Size", value: "10 GB" },
  { label: "Active Nodes", value: "3 / 3" },
];

export default function LandingPage() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Navbar */}
      <nav className="relative z-20 flex items-center justify-between px-6 lg:px-12 py-5 border-b border-border/50">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30">
            <Database className="w-5 h-5 text-primary" />
          </div>
          <span className="font-bold text-lg tracking-tight">DistFS</span>
        </Link>
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link to="/dashboard">
              <Button size="sm" className="gap-1.5">
                Dashboard <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/signup">
                <Button size="sm" className="gap-1.5">
                  Get Started <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="relative hero-bg dot-grid">
        {/* Floating orbs */}
        <div
          className="absolute top-20 left-1/4 w-64 h-64 rounded-full opacity-20 blur-3xl float-1"
          style={{
            background:
              "radial-gradient(circle, oklch(0.62 0.22 255), transparent)",
          }}
        />
        <div
          className="absolute bottom-10 right-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl float-2"
          style={{
            background:
              "radial-gradient(circle, oklch(0.65 0.22 200), transparent)",
          }}
        />

        <div className="relative z-10 max-w-5xl mx-auto px-6 lg:px-12 py-24 lg:py-36 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold mb-8 tracking-wide uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-primary pulse-dot" />
            Distributed Storage Platform
          </div>

          {/* Headline */}
          <h1 className="text-5xl lg:text-7xl font-bold leading-none mb-6 tracking-tight">
            <span className="gradient-text glow-text">Distributed</span>
            <br />
            <span className="text-foreground">File Storage</span>
            <br />
            <span className="text-foreground">System</span>
          </h1>

          <p className="text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Enterprise-grade file storage with automatic chunking, multi-node
            replication, and fault tolerance. Your data stays available even when
            nodes fail.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link to={isAuthenticated ? "/upload" : "/signup"}>
              <Button
                size="lg"
                className="gap-2 px-8 shadow-glow text-base font-semibold"
              >
                <Database className="w-5 h-5" />
                Upload File
              </Button>
            </Link>
            <Link to={isAuthenticated ? "/dashboard" : "/login"}>
              <Button
                size="lg"
                variant="outline"
                className="gap-2 px-8 text-base font-semibold"
              >
                View Dashboard
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>

          {/* Stats bar */}
          <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-12">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl font-bold text-foreground font-mono">
                  {stat.value}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 lg:px-12 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Built for Reliability
          </h2>
          <p className="text-muted-foreground text-base max-w-xl mx-auto">
            Every layer of the system is designed to keep your files safe,
            available, and fast to access.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((feature, i) => (
            <div
              key={feature.title}
              className="group relative p-6 rounded-2xl border border-border bg-card hover:border-primary/30 transition-all duration-300 hover:shadow-glow-sm"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div
                className={`w-11 h-11 rounded-xl border ${feature.bg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-200`}
              >
                <feature.icon className={`w-5 h-5 ${feature.color}`} />
              </div>
              <h3 className="font-semibold mb-2 text-foreground">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-card/50 border-y border-border">
        <div className="max-w-5xl mx-auto px-6 lg:px-12 py-20">
          <div className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              How It Works
            </h2>
            <p className="text-muted-foreground text-base max-w-xl mx-auto">
              Three steps from upload to resilient distributed storage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Upload & Chunk",
                desc: "Your file is received and split into 256 KB chunks for efficient distribution.",
              },
              {
                step: "02",
                title: "Distribute & Replicate",
                desc: "Chunks are distributed across Node A, B, and C with 3× replication factor.",
              },
              {
                step: "03",
                title: "Monitor & Recover",
                desc: "The system monitors node health and auto-repairs missing chunks on failure.",
              },
            ].map((item) => (
              <div key={item.step} className="relative text-center">
                <div className="text-6xl font-bold text-primary/10 font-mono mb-3">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-6 lg:px-12 py-20 text-center">
        <h2 className="text-3xl lg:text-4xl font-bold mb-4">
          Start Storing Today
        </h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          Sign up and experience distributed file storage with real-time
          monitoring and instant replication.
        </p>
        <Link to={isAuthenticated ? "/upload" : "/signup"}>
          <Button size="lg" className="gap-2 px-10 shadow-glow">
            Get Started Free <ArrowRight className="w-5 h-5" />
          </Button>
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-6 lg:px-12">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Database className="w-4 h-4 text-primary" />
            <span>DistFS — Distributed File Storage System</span>
          </div>
          <p className="text-xs text-muted-foreground">
            © 2026. Built with <span className="text-red-400">♥</span> by bibek
          </p>
        </div>
      </footer>
    </div>
  );
}
