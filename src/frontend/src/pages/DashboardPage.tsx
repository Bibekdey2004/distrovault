import { useEffect } from "react";
import {
  Files,
  HardDrive,
  Server,
  GitFork,
  RefreshCw,
  Wifi,
  WifiOff,
  TrendingUp,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  useGetAnalytics,
  useGetNodes,
  useGetRecentActivity,
  useCheckNodeHealth,
} from "@/hooks/useQueries";
import { formatBytes, formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

// ── Metric card accent colors (matches icon color) ─────────────────────────
const METRIC_ACCENTS = {
  blue: {
    icon: "text-blue-400",
    iconBg: "bg-blue-400/10 border-blue-400/20",
    bar: "bg-blue-400",
    glow: "group-hover:shadow-[0_0_20px_rgba(96,165,250,0.15)]",
  },
  cyan: {
    icon: "text-cyan-400",
    iconBg: "bg-cyan-400/10 border-cyan-400/20",
    bar: "bg-cyan-400",
    glow: "group-hover:shadow-[0_0_20px_rgba(34,211,238,0.15)]",
  },
  emerald: {
    icon: "text-emerald-400",
    iconBg: "bg-emerald-400/10 border-emerald-400/20",
    bar: "bg-emerald-400",
    glow: "group-hover:shadow-[0_0_20px_rgba(52,211,153,0.15)]",
  },
  amber: {
    icon: "text-amber-400",
    iconBg: "bg-amber-400/10 border-amber-400/20",
    bar: "bg-amber-400",
    glow: "group-hover:shadow-[0_0_20px_rgba(251,191,36,0.15)]",
  },
} as const;

type AccentKey = keyof typeof METRIC_ACCENTS;

function MetricCard({
  icon: Icon,
  label,
  value,
  sub,
  loading,
  accent = "blue",
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  loading?: boolean;
  accent?: AccentKey;
}) {
  const a = METRIC_ACCENTS[accent];

  if (loading) {
    return (
      <div className="card-metric rounded-2xl p-5 relative overflow-hidden">
        <Skeleton className="h-9 w-9 rounded-xl mb-4" />
        <Skeleton className="h-7 w-24 mb-2" />
        <Skeleton className="h-3.5 w-28 mb-1" />
        <Skeleton className="h-3 w-20" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "card-metric group relative overflow-hidden p-5 transition-all duration-250 cursor-default",
        a.glow
      )}
    >
      {/* Left accent bar */}
      <div className={cn("absolute inset-y-0 left-0 w-0.5 rounded-r-full opacity-70", a.bar)} />

      {/* Top-right decorative arc */}
      <div
        className={cn(
          "absolute -top-6 -right-6 w-20 h-20 rounded-full opacity-5",
          a.bar
        )}
      />

      <div className="relative">
        <div
          className={cn(
            "w-9 h-9 rounded-xl border flex items-center justify-center mb-4 transition-transform duration-200 group-hover:scale-105",
            a.iconBg,
            a.icon
          )}
        >
          <Icon className="w-4 h-4" />
        </div>

        <div className="text-2xl font-bold text-foreground font-mono tracking-tight leading-none mb-1.5">
          {value}
        </div>
        <div className="text-xs font-medium text-muted-foreground">{label}</div>
        {sub && (
          <div className={cn("text-[11px] mt-1 font-medium flex items-center gap-1", a.icon)}>
            <TrendingUp className="w-2.5 h-2.5" />
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}

function NodeCard({
  node,
}: {
  node: {
    id: string;
    status: string;
    used: bigint;
    capacity: bigint;
    lastChecked: bigint;
  };
}) {
  const isOnline = node.status === "Online";
  const usedNum = Number(node.used);
  const capNum = Number(node.capacity);
  const pct = capNum > 0 ? Math.round((usedNum / capNum) * 100) : 0;

  const progressColor =
    pct > 85 ? "bg-amber-400" : pct > 60 ? "bg-blue-400" : "bg-emerald-400";

  return (
    <div className="card-surface rounded-2xl p-5 hover:border-primary/25 transition-all duration-200 inset-highlight">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h3 className="font-semibold text-foreground text-sm">{node.id}</h3>
          <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
            Checked {formatRelativeTime(node.lastChecked)}
          </p>
        </div>
        <Badge
          variant="outline"
          className={cn(
            "gap-1.5 text-[11px] font-semibold px-2 py-0.5 border",
            isOnline ? "bg-status-online" : "bg-status-offline"
          )}
        >
          {isOnline ? <Wifi className="w-2.5 h-2.5" /> : <WifiOff className="w-2.5 h-2.5" />}
          {node.status}
        </Badge>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-muted-foreground font-medium">Storage</span>
          <span className="font-mono font-semibold text-foreground">{pct}%</span>
        </div>
        {/* Custom progress bar with color feedback */}
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className={cn("h-full rounded-full transition-all duration-500", progressColor)}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono">
          <span>{formatBytes(node.used)}</span>
          <span className="text-muted-foreground/60">/ {formatBytes(node.capacity)}</span>
        </div>
      </div>
    </div>
  );
}

const STATUS_STYLES: Record<string, string> = {
  Completed:    "bg-emerald-500/12 text-emerald-400 border-emerald-500/25",
  "In Progress":"bg-blue-500/12 text-blue-400 border-blue-500/25",
  Failed:       "bg-red-500/12 text-red-400 border-red-500/25",
  Pending:      "bg-amber-500/12 text-amber-400 border-amber-500/25",
};

const ACTION_STYLES: Record<string, string> = {
  Upload:    "text-blue-400",
  Download:  "text-cyan-400",
  Replicate: "text-violet-400",
  Delete:    "text-red-400",
};

function SectionHeader({ label, action }: { label: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2.5">
        <div className="w-0.5 h-4 rounded-full bg-primary opacity-70" />
        <h2 className="section-heading">{label}</h2>
      </div>
      {action}
    </div>
  );
}

export default function DashboardPage() {
  const { data: analytics, isLoading: analyticsLoading } = useGetAnalytics();
  const { data: nodes, isLoading: nodesLoading } = useGetNodes();
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity();
  const checkHealth = useCheckNodeHealth();

  useEffect(() => {
    const interval = setInterval(() => {
      checkHealth.mutate();
    }, 10_000);
    return () => clearInterval(interval);
  }, [checkHealth]);

  const activeNodes = analytics ? Number(analytics.activeNodes) : 0;
  const totalNodes = nodes?.length ?? 3;
  const replicationPct = totalNodes > 0 ? Math.round((activeNodes / totalNodes) * 100) : 0;
  const isHealthy = activeNodes >= 2;

  const fallbackNodes = [
    { id: "Node-A", status: "Online", used: BigInt(42 * 1024 * 1024 * 1024), capacity: BigInt(100 * 1024 * 1024 * 1024), lastChecked: BigInt(Date.now() - 5000) * BigInt(1_000_000) },
    { id: "Node-B", status: "Online", used: BigInt(31 * 1024 * 1024 * 1024), capacity: BigInt(100 * 1024 * 1024 * 1024), lastChecked: BigInt(Date.now() - 3000) * BigInt(1_000_000) },
    { id: "Node-C", status: "Online", used: BigInt(18 * 1024 * 1024 * 1024), capacity: BigInt(100 * 1024 * 1024 * 1024), lastChecked: BigInt(Date.now() - 8000) * BigInt(1_000_000) },
  ];

  const displayNodes = nodes && nodes.length > 0 ? nodes : fallbackNodes;

  return (
    <div className="p-5 lg:p-7 space-y-8 max-w-7xl mx-auto">

      {/* ── Metric cards ──────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={Files}
          label="Total Files"
          value={analytics ? String(analytics.totalFiles) : "—"}
          sub={`${analytics?.downloads ?? 0} downloads`}
          loading={analyticsLoading}
          accent="blue"
        />
        <MetricCard
          icon={HardDrive}
          label="Storage Used"
          value={analytics ? formatBytes(analytics.totalStorage) : "—"}
          loading={analyticsLoading}
          accent="cyan"
        />
        <MetricCard
          icon={Server}
          label="Active Nodes"
          value={analytics ? `${activeNodes}/${totalNodes}` : "—"}
          sub={`${replicationPct}% available`}
          loading={analyticsLoading}
          accent="emerald"
        />
        <MetricCard
          icon={GitFork}
          label="Replication"
          value={isHealthy ? "Healthy" : "Degraded"}
          sub="3× replication factor"
          loading={analyticsLoading}
          accent={isHealthy ? "emerald" : "amber"}
        />
      </div>

      {/* ── Node monitoring ───────────────────────────────────────── */}
      <section>
        <SectionHeader
          label="Node Monitoring"
          action={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="gap-1.5 text-xs h-7 text-muted-foreground hover:text-foreground"
              onClick={() => checkHealth.mutate()}
              disabled={checkHealth.isPending}
            >
              <RefreshCw
                className={cn("w-3 h-3", checkHealth.isPending && "animate-spin")}
              />
              Refresh
            </Button>
          }
        />

        {nodesLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="card-surface rounded-2xl p-5">
                <div className="flex justify-between mb-5">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
                <Skeleton className="h-1.5 w-full rounded-full mb-2" />
                <div className="flex justify-between">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {displayNodes.map((node) => (
              <NodeCard key={node.id} node={node} />
            ))}
          </div>
        )}
      </section>

      {/* ── Recent Activity ───────────────────────────────────────── */}
      <section>
        <SectionHeader label="Recent Activity" />

        <div className="card-surface rounded-2xl overflow-hidden inset-highlight">
          {activityLoading ? (
            <div className="p-5 space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-24 ml-auto" />
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="section-label h-10 px-5">File Name</TableHead>
                    <TableHead className="section-label h-10">Action</TableHead>
                    <TableHead className="section-label h-10">Time</TableHead>
                    <TableHead className="section-label h-10">Node</TableHead>
                    <TableHead className="section-label h-10">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(activity ?? []).slice(0, 8).map((entry) => (
                    <TableRow
                      key={`${entry.fileId}-${String(entry.timestamp)}`}
                      className="border-border/60 hover:bg-primary/5 transition-colors"
                    >
                      <TableCell className="text-sm font-medium text-foreground px-5 py-3">
                        {entry.fileName}
                      </TableCell>
                      <TableCell className="py-3">
                        <span
                          className={cn(
                            "text-xs font-semibold tracking-wide",
                            ACTION_STYLES[entry.action] ?? "text-foreground"
                          )}
                        >
                          {entry.action}
                        </span>
                      </TableCell>
                      <TableCell className="text-[11px] text-muted-foreground font-mono py-3">
                        {formatRelativeTime(entry.timestamp)}
                      </TableCell>
                      <TableCell className="py-3">
                        <Badge
                          variant="outline"
                          className="text-[11px] font-mono border-primary/25 text-primary bg-primary/8 px-2 py-0"
                        >
                          {entry.node}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-3">
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[11px] font-medium px-2 py-0",
                            STATUS_STYLES[entry.status] ?? ""
                          )}
                        >
                          {entry.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
