/**
 * Format bytes to human-readable string
 */
export function formatBytes(bytes: bigint | number): string {
  const n = typeof bytes === "bigint" ? Number(bytes) : bytes;
  if (n === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(n) / Math.log(1024));
  const value = n / Math.pow(1024, i);
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/**
 * Format timestamp (nanoseconds bigint) to relative time
 */
export function formatRelativeTime(timestamp: bigint | number): string {
  const ns = typeof timestamp === "bigint" ? timestamp : BigInt(timestamp);
  const ms = Number(ns / BigInt(1_000_000));
  const now = Date.now();
  const diffMs = now - ms;

  if (diffMs < 0) return "just now";
  if (diffMs < 60_000) return "just now";
  if (diffMs < 3_600_000) {
    const mins = Math.floor(diffMs / 60_000);
    return `${mins} minute${mins === 1 ? "" : "s"} ago`;
  }
  if (diffMs < 86_400_000) {
    const hours = Math.floor(diffMs / 3_600_000);
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }
  if (diffMs < 2_592_000_000) {
    const days = Math.floor(diffMs / 86_400_000);
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }
  return formatAbsoluteDate(timestamp);
}

/**
 * Format timestamp to absolute date string
 */
export function formatAbsoluteDate(timestamp: bigint | number): string {
  const ns = typeof timestamp === "bigint" ? timestamp : BigInt(timestamp);
  const ms = Number(ns / BigInt(1_000_000));
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Get file type category from mime type or extension
 */
export function getFileCategory(
  fileType: string
): "image" | "document" | "video" | "archive" | "other" {
  const t = fileType.toLowerCase();
  if (
    t.startsWith("image/") ||
    t.includes("jpg") ||
    t.includes("jpeg") ||
    t.includes("png") ||
    t.includes("gif") ||
    t.includes("webp")
  )
    return "image";
  if (
    t.startsWith("video/") ||
    t.includes("mp4") ||
    t.includes("webm") ||
    t.includes("avi")
  )
    return "video";
  if (
    t.includes("zip") ||
    t.includes("tar") ||
    t.includes("gz") ||
    t.includes("rar") ||
    t.includes("7z")
  )
    return "archive";
  if (
    t.startsWith("text/") ||
    t.includes("pdf") ||
    t.includes("doc") ||
    t.includes("xls") ||
    t.includes("ppt") ||
    t.includes("json") ||
    t.includes("csv")
  )
    return "document";
  return "other";
}

/**
 * Get chunk count from file size (256 KB chunks)
 */
export function getChunkCount(sizeBytes: number | bigint): number {
  const n = typeof sizeBytes === "bigint" ? Number(sizeBytes) : sizeBytes;
  return Math.max(1, Math.ceil(n / (256 * 1024)));
}

/**
 * Generate simulated last 7 days date labels
 */
export function getLast7Days(): string[] {
  const labels: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    labels.push(d.toLocaleDateString("en-US", { month: "short", day: "numeric" }));
  }
  return labels;
}

/**
 * Round-robin node assignment
 */
export function assignNode(
  nodes: Array<{ id: string; status: string }>,
  fileIndex: number
): string {
  const online = nodes.filter((n) => n.status === "Online");
  if (online.length === 0) return nodes[fileIndex % nodes.length]?.id ?? "Node-A";
  return online[fileIndex % online.length].id;
}
