import { useMemo } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { TooltipProps } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetAnalytics } from "@/hooks/useQueries";
import { getLast7Days } from "@/lib/format";

// ── Color palette — WCAG-safe on dark bg ───────────────────────────────────
const C = {
  blue:    "#60a5fa",
  cyan:    "#22d3ee",
  violet:  "#a78bfa",
  emerald: "#34d399",
  amber:   "#fbbf24",
} as const;

// Stable grid line color (matches CSS var without JS resolution issues)
const GRID_COLOR  = "rgba(255,255,255,0.05)";
const AXIS_COLOR  = "rgba(148,163,184,0.7)"; // slate-400 / 70%

const AXIS_STYLE = {
  fontSize: 10,
  fill: AXIS_COLOR,
  fontFamily: "JetBrains Mono, monospace",
  fontWeight: 500,
};

// ── Custom tooltip ──────────────────────────────────────────────────────────
interface CustomTooltipProps extends TooltipProps<number, string> {
  accentColor?: string;
}

function CustomTooltip({ active, payload, label, accentColor = C.blue }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div
      style={{
        background: "rgba(13, 17, 38, 0.95)",
        border: `1px solid rgba(255,255,255,0.10)`,
        borderRadius: "10px",
        padding: "10px 14px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4), 0 2px 8px rgba(0,0,0,0.3)",
        backdropFilter: "blur(12px)",
        minWidth: 120,
      }}
    >
      <p
        style={{
          fontSize: 10,
          fontFamily: "JetBrains Mono, monospace",
          color: "rgba(148,163,184,0.8)",
          marginBottom: 8,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
        }}
      >
        {label}
      </p>
      {payload.map((entry) => (
        <div
          key={entry.dataKey}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 4,
          }}
        >
          <div
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: entry.color ?? accentColor,
              boxShadow: `0 0 6px ${entry.color ?? accentColor}`,
            }}
          />
          <span style={{ fontSize: 11, color: "rgba(226,232,240,0.9)", fontFamily: "Space Grotesk, sans-serif" }}>
            {entry.name}
          </span>
          <span style={{ fontSize: 12, fontWeight: 600, color: "#fff", marginLeft: "auto", fontFamily: "JetBrains Mono, monospace" }}>
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

// ── Data generators ─────────────────────────────────────────────────────────
function generateStorageData() {
  const days = getLast7Days();
  let base = 12;
  return days.map((day) => {
    base += Math.random() * 3.5 - 0.3;
    return { day, storage: Math.round(base * 10) / 10 };
  });
}

function generateUploadDownloadData() {
  const days = getLast7Days();
  return days.map((day) => ({
    day,
    Uploads: Math.floor(Math.random() * 15 + 3),
    Downloads: Math.floor(Math.random() * 10 + 1),
  }));
}

function generateNodePerformance() {
  const days = getLast7Days();
  return days.map((day) => ({
    day,
    "Node A": Math.round((Math.random() * 22 + 74) * 10) / 10,
    "Node B": Math.round((Math.random() * 18 + 76) * 10) / 10,
    "Node C": Math.round((Math.random() * 14 + 78) * 10) / 10,
  }));
}

// ── Chart card wrapper ───────────────────────────────────────────────────────
function ChartCard({
  title,
  subtitle,
  badge,
  children,
  loading,
}: {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
  loading?: boolean;
}) {
  return (
    <div className="chart-card">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h3 className="text-sm font-semibold text-foreground tracking-tight">{title}</h3>
          {subtitle && (
            <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">{subtitle}</p>
          )}
        </div>
        {badge}
      </div>
      {loading ? (
        <Skeleton className="h-52 w-full rounded-xl" />
      ) : (
        <div className="h-52">{children}</div>
      )}
    </div>
  );
}

// ── Donut center label ───────────────────────────────────────────────────────
function DonutCenterLabel({ total }: { total: number }) {
  return (
    <text
      x="50%"
      y="50%"
      textAnchor="middle"
      dominantBaseline="middle"
    >
      <tspan
        x="50%"
        dy="-6"
        style={{ fontSize: 20, fontWeight: 700, fill: "#e2e8f0", fontFamily: "JetBrains Mono, monospace" }}
      >
        {total}
      </tspan>
      <tspan
        x="50%"
        dy="18"
        style={{ fontSize: 9, fill: "rgba(148,163,184,0.7)", fontFamily: "Space Grotesk, sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}
      >
        files
      </tspan>
    </text>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────
export default function AnalyticsPage() {
  const { data: analytics, isLoading } = useGetAnalytics();

  const storageData       = useMemo(() => generateStorageData(), []);
  const uploadDownloadData = useMemo(() => generateUploadDownloadData(), []);
  const nodePerformance   = useMemo(() => generateNodePerformance(), []);

  const fileTypeData = useMemo(() => {
    if (!analytics) {
      return [
        { name: "Documents", value: 40, color: C.blue },
        { name: "Images",    value: 30, color: C.cyan },
        { name: "Videos",    value: 20, color: C.violet },
        { name: "Archives",  value: 10, color: C.emerald },
      ];
    }
    return [
      { name: "Documents", value: Number(analytics.documentFiles) || 0, color: C.blue },
      { name: "Images",    value: Number(analytics.imageFiles)    || 0, color: C.cyan },
      { name: "Videos",    value: Number(analytics.videoFiles)    || 0, color: C.violet },
      { name: "Archives",  value: Number(analytics.archiveFiles)  || 0, color: C.emerald },
    ].filter((d) => d.value > 0);
  }, [analytics]);

  const totalFiles     = analytics ? Number(analytics.totalFiles) : 0;
  const totalDownloads = analytics ? Number(analytics.downloads)  : 0;
  const avgUploads     = Math.round(uploadDownloadData.reduce((s, d) => s + d.Uploads, 0) / 7);
  const activeNodes    = analytics ? Number(analytics.activeNodes) : 3;
  const donutTotal     = fileTypeData.reduce((s, d) => s + d.value, 0);

  const summaryStats = [
    { label: "Total Files",       value: totalFiles,     color: C.blue,    unit: "" },
    { label: "Downloads",         value: totalDownloads, color: C.cyan,    unit: "" },
    { label: "Avg Daily Uploads", value: avgUploads,     color: C.violet,  unit: "/day" },
    { label: "Active Nodes",      value: activeNodes,    color: C.emerald, unit: "/3" },
  ];

  return (
    <div className="p-5 lg:p-7 space-y-6 max-w-7xl mx-auto">

      {/* ── Summary row ────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {summaryStats.map((stat) => (
          <div
            key={stat.label}
            className="card-surface rounded-2xl p-4 inset-highlight hover:border-primary/25 transition-all duration-200"
          >
            {isLoading ? (
              <Skeleton className="h-7 w-16 mb-2" />
            ) : (
              <div
                className="text-2xl font-bold font-mono tracking-tight leading-none"
                style={{ color: stat.color }}
              >
                {stat.value}
                {stat.unit && (
                  <span className="text-sm font-medium text-muted-foreground ml-0.5">
                    {stat.unit}
                  </span>
                )}
              </div>
            )}
            <div className="text-[11px] font-medium text-muted-foreground mt-1.5">
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts grid ────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* 1. Storage usage — AreaChart */}
        <ChartCard title="Storage Usage" subtitle="Last 7 days · GB" loading={isLoading}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={storageData} margin={{ top: 4, right: 4, left: -8, bottom: 0 }}>
              <defs>
                <linearGradient id="storageGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor={C.blue} stopOpacity={0.25} />
                  <stop offset="80%"  stopColor={C.blue} stopOpacity={0.03} />
                  <stop offset="100%" stopColor={C.blue} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                horizontal vertical={false}
                stroke={GRID_COLOR}
                strokeDasharray="0"
              />
              <XAxis
                dataKey="day"
                tick={AXIS_STYLE}
                axisLine={false}
                tickLine={false}
                dy={6}
              />
              <YAxis
                tick={AXIS_STYLE}
                axisLine={false}
                tickLine={false}
                unit=" GB"
                width={44}
              />
              <Tooltip
                content={<CustomTooltip accentColor={C.blue} />}
                cursor={{ stroke: C.blue, strokeOpacity: 0.2, strokeWidth: 1, strokeDasharray: "4 4" }}
              />
              <Area
                type="monotoneX"
                dataKey="storage"
                name="Storage"
                stroke={C.blue}
                strokeWidth={2}
                fill="url(#storageGrad)"
                dot={false}
                activeDot={{ r: 4, fill: C.blue, stroke: "rgba(13,17,38,0.8)", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 2. Upload vs Download — BarChart */}
        <ChartCard title="Upload vs Download" subtitle="Last 7 days · file count" loading={isLoading}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={uploadDownloadData} barGap={3} margin={{ top: 4, right: 4, left: -8, bottom: 0 }}>
              <defs>
                <linearGradient id="uploadGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C.blue} stopOpacity={0.9} />
                  <stop offset="100%" stopColor={C.blue} stopOpacity={0.5} />
                </linearGradient>
                <linearGradient id="downloadGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C.cyan} stopOpacity={0.9} />
                  <stop offset="100%" stopColor={C.cyan} stopOpacity={0.5} />
                </linearGradient>
              </defs>
              <CartesianGrid horizontal vertical={false} stroke={GRID_COLOR} />
              <XAxis dataKey="day" tick={AXIS_STYLE} axisLine={false} tickLine={false} dy={6} />
              <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} width={28} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Legend
                wrapperStyle={{ fontSize: 10, color: AXIS_COLOR, fontFamily: "Space Grotesk, sans-serif", paddingTop: 8 }}
                iconType="circle"
                iconSize={6}
              />
              <Bar dataKey="Uploads"   fill="url(#uploadGrad)"   radius={[3, 3, 0, 0]} maxBarSize={16} />
              <Bar dataKey="Downloads" fill="url(#downloadGrad)" radius={[3, 3, 0, 0]} maxBarSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 3. Node Performance — LineChart */}
        <ChartCard title="Node Performance" subtitle="Throughput score · last 7 days" loading={isLoading}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={nodePerformance} margin={{ top: 4, right: 4, left: -8, bottom: 0 }}>
              <CartesianGrid horizontal vertical={false} stroke={GRID_COLOR} />
              <XAxis dataKey="day" tick={AXIS_STYLE} axisLine={false} tickLine={false} dy={6} />
              <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} domain={[65, 100]} width={28} />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: "rgba(255,255,255,0.08)", strokeWidth: 1 }} />
              <Legend
                wrapperStyle={{ fontSize: 10, color: AXIS_COLOR, fontFamily: "Space Grotesk, sans-serif", paddingTop: 8 }}
                iconType="circle"
                iconSize={6}
              />
              {(["Node A", "Node B", "Node C"] as const).map((key, i) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={[C.blue, C.cyan, C.violet][i]}
                  strokeWidth={1.75}
                  dot={false}
                  activeDot={{ r: 3.5, stroke: "rgba(13,17,38,0.8)", strokeWidth: 2 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 4. File Type Distribution — Donut */}
        <ChartCard title="File Type Distribution" subtitle="By category" loading={isLoading}>
          <div className="flex items-center gap-5 h-full">
            {/* Donut */}
            <div className="shrink-0">
              <ResponsiveContainer width={160} height={176}>
                <PieChart>
                  <Pie
                    data={fileTypeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={70}
                    paddingAngle={2.5}
                    dataKey="value"
                    stroke="none"
                    strokeWidth={0}
                  >
                    {fileTypeData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.color}
                        style={{ filter: `drop-shadow(0 0 6px ${entry.color}60)` }}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={<CustomTooltip />}
                    formatter={(v: number, n: string) => [v, n]}
                  />
                  {donutTotal > 0 && <DonutCenterLabel total={donutTotal} />}
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend with mini bars */}
            <div className="flex-1 space-y-3 min-w-0">
              {fileTypeData.map((item) => {
                const pct = donutTotal > 0 ? Math.round((item.value / donutTotal) * 100) : 0;
                return (
                  <div key={item.name}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ background: item.color, boxShadow: `0 0 4px ${item.color}` }}
                        />
                        <span className="text-[11px] font-medium text-foreground">{item.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground tabular-nums">
                        {pct}%
                      </span>
                    </div>
                    <div className="h-1 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${pct}%`,
                          background: `linear-gradient(90deg, ${item.color}cc, ${item.color})`,
                          boxShadow: `0 0 4px ${item.color}60`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
