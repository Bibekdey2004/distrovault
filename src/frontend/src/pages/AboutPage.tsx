import {
  Network,
  Layers,
  GitFork,
  ShieldCheck,
  TrendingUp,
  ChevronRight,
} from "lucide-react";

const CONCEPTS = [
  {
    icon: Network,
    color: "text-blue-400",
    bg: "bg-blue-400/10 border-blue-400/20",
    title: "Distributed Storage",
    subtitle: "The foundation of modern data resilience",
    content: `Distributed storage spreads data across multiple physical or logical nodes rather 
    than storing everything on a single server. This architecture eliminates single points of 
    failure, allows horizontal scaling, and improves read/write throughput by parallelizing 
    access across nodes.
    
    DistFS implements a coordinator-less peer architecture where each node maintains its own 
    metadata catalog and participates in health consensus via periodic heartbeat checks.`,
    bullets: [
      "No single point of failure",
      "Horizontal scaling across nodes",
      "Parallel I/O for higher throughput",
      "Geographic distribution support",
    ],
  },
  {
    icon: Layers,
    color: "text-cyan-400",
    bg: "bg-cyan-400/10 border-cyan-400/20",
    title: "Chunk-Based Storage",
    subtitle: "Efficient splitting for large file handling",
    content: `Files are divided into fixed-size 256 KB chunks before storage. Each chunk receives 
    a cryptographic hash (SHA-256) for integrity verification. Chunks are tracked independently, 
    allowing parallel upload and download, partial retrieval, and efficient delta updates.
    
    The chunking strategy also enables deduplication — identical chunks across different files 
    share the same storage block, reducing total space consumption.`,
    bullets: [
      "256 KB chunk size (configurable)",
      "SHA-256 integrity verification per chunk",
      "Parallel chunk upload/download",
      "Content-addressable deduplication",
    ],
  },
  {
    icon: GitFork,
    color: "text-violet-400",
    bg: "bg-violet-400/10 border-violet-400/20",
    title: "Data Replication",
    subtitle: "Ensuring availability through redundancy",
    content: `Every chunk is replicated across multiple nodes using a configurable replication 
    factor (default: 3×). The replication engine uses a consistent hashing ring to assign 
    primary and replica nodes for each chunk, ensuring even distribution and minimal reshuffling 
    when nodes join or leave.
    
    Background replication tasks continuously verify replica counts and repair under-replicated 
    data, even during partial node outages.`,
    bullets: [
      "3× default replication factor",
      "Consistent hashing for placement",
      "Background repair processes",
      "Configurable replication policies",
    ],
  },
  {
    icon: ShieldCheck,
    color: "text-emerald-400",
    bg: "bg-emerald-400/10 border-emerald-400/20",
    title: "Fault Tolerance",
    subtitle: "Resilience when components fail",
    content: `DistFS tolerates up to N-1 node failures (where N = replication factor) without 
    data loss. When a node goes offline, the system detects the failure via missed heartbeats 
    and automatically triggers re-replication of affected chunks to remaining healthy nodes.
    
    Read operations automatically route around failed nodes, providing seamless access even 
    during outage events. Writes use a quorum-based acknowledgment to ensure consistency.`,
    bullets: [
      "Tolerates minority node failures",
      "Automatic failover and rerouting",
      "Quorum-based write consistency",
      "Heartbeat-based failure detection",
    ],
  },
  {
    icon: TrendingUp,
    color: "text-amber-400",
    bg: "bg-amber-400/10 border-amber-400/20",
    title: "Scalability",
    subtitle: "Growing with your data needs",
    content: `The system scales horizontally by adding new storage nodes to the cluster. The 
    consistent hashing algorithm minimizes data migration when nodes are added — only 1/N of 
    existing data needs to move when a new node joins. Node capacity is tracked in real-time and 
    used to rebalance load.
    
    The metadata catalog on ICP (Internet Computer Protocol) provides a tamper-proof, 
    globally accessible index with sub-second query performance regardless of cluster size.`,
    bullets: [
      "Add nodes without downtime",
      "Minimal data migration on scale-out",
      "Automated load rebalancing",
      "ICP-backed metadata with global access",
    ],
  },
];

export default function AboutPage() {
  return (
    <div className="p-5 lg:p-7 max-w-4xl mx-auto space-y-5">
      {/* Hero */}
      <div className="card-surface rounded-2xl p-8 text-center inset-highlight">
        <h1 className="text-3xl font-bold mb-3 gradient-text">About DistFS</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          DistFS is a demonstration of distributed file storage architecture built on the
          Internet Computer Protocol. It showcases enterprise-grade concepts including
          chunked storage, multi-node replication, fault tolerance, and real-time analytics.
        </p>
      </div>

      {/* Concept cards */}
      <div className="space-y-4">
        {CONCEPTS.map((concept, i) => (
          <div
            key={concept.title}
            className="card-surface rounded-2xl overflow-hidden hover:border-primary/25 transition-all duration-200 inset-highlight"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            {/* Header */}
            <div className="p-6 pb-0">
              <div className="flex items-start gap-4 mb-5">
                <div
                  className={`w-12 h-12 rounded-xl border ${concept.bg} flex items-center justify-center shrink-0`}
                >
                  <concept.icon className={`w-6 h-6 ${concept.color}`} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground">{concept.title}</h2>
                  <p className={`text-sm font-medium ${concept.color} mt-0.5`}>
                    {concept.subtitle}
                  </p>
                </div>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line mb-5">
                {concept.content}
              </p>
            </div>

            {/* Bullets */}
            <div className="px-6 pb-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {concept.bullets.map((bullet) => (
                  <div key={bullet} className="flex items-center gap-2">
                    <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${concept.color}`} />
                    <span className="text-sm text-muted-foreground">{bullet}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tech stack */}
      <div className="card-surface rounded-2xl p-6 inset-highlight">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-0.5 h-4 rounded-full bg-primary opacity-70" />
          <h2 className="section-heading">Technical Stack</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: "Frontend", value: "React 19 + TypeScript" },
            { label: "Styling", value: "Tailwind CSS + OKLCH" },
            { label: "Backend", value: "Motoko (ICP)" },
            { label: "Storage", value: "ICP Blob Storage" },
            { label: "Auth", value: "Internet Identity" },
            { label: "Charts", value: "Recharts" },
          ].map((tech) => (
            <div
              key={tech.label}
              className="p-3 rounded-xl bg-muted/50 border border-border"
            >
              <div className="text-xs text-muted-foreground mb-0.5">{tech.label}</div>
              <div className="text-sm font-semibold text-foreground font-mono">
                {tech.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-4">
        <p className="text-xs text-muted-foreground">
          © 2026. Built with <span className="text-red-400">♥</span> by bibek
        </p>
      </div>
    </div>
  );
}
