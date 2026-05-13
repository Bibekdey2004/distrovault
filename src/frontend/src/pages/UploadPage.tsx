import { useState, useCallback, useRef, DragEvent } from "react";
import {
  Upload,
  X,
  CheckCircle2,
  FileText,
  Image,
  Video,
  Archive,
  File as FileIcon,
  Loader2,
  Layers,
  GitFork,
  Database,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { useAddFile, useGetNodes } from "@/hooks/useQueries";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { formatBytes, getChunkCount, assignNode } from "@/lib/format";
import { ExternalBlob } from "@/backend";
import type { Principal } from "@dfinity/principal";
import { toast } from "sonner";

type UploadStatus =
  | "idle"
  | "chunking"
  | "distributing"
  | "replicating"
  | "done"
  | "error";

interface FileEntry {
  file: File;
  id: string;
  status: UploadStatus;
  progress: number;
  chunks: number;
  error?: string;
}

function getFileIcon(type: string) {
  if (type.startsWith("image/"))
    return <Image className="w-5 h-5 text-blue-400" />;
  if (type.startsWith("video/"))
    return <Video className="w-5 h-5 text-violet-400" />;
  if (
    type.includes("zip") ||
    type.includes("tar") ||
    type.includes("gz") ||
    type.includes("rar")
  )
    return <Archive className="w-5 h-5 text-amber-400" />;
  if (
    type.startsWith("text/") ||
    type.includes("pdf") ||
    type.includes("doc")
  )
    return <FileText className="w-5 h-5 text-cyan-400" />;
  return <FileIcon className="w-5 h-5 text-muted-foreground" />;
}

const STEP_LABELS: Record<UploadStatus, string> = {
  idle: "Ready",
  chunking: "Splitting into chunks...",
  distributing: "Distributing to nodes...",
  replicating: "Replicating data...",
  done: "Upload complete",
  error: "Upload failed",
};

export default function UploadPage() {
  const [fileEntries, setFileEntries] = useState<FileEntry[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addFile = useAddFile();
  const { data: nodes } = useGetNodes();
  const { identity } = useInternetIdentity();

  const addFiles = useCallback((files: File[]) => {
    const newEntries: FileEntry[] = files.map((file) => ({
      file,
      id: crypto.randomUUID(),
      status: "idle",
      progress: 0,
      chunks: getChunkCount(file.size),
    }));
    setFileEntries((prev) => [...prev, ...newEntries]);
  }, []);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) addFiles(files);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) addFiles(files);
    // Reset input so same file can be selected again
    e.target.value = "";
  };

  const removeFile = (id: string) => {
    setFileEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const setEntryState = (id: string, updates: Partial<FileEntry>) => {
    setFileEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
    );
  };

  const uploadFile = async (entry: FileEntry, fileIndex: number) => {
    if (entry.status !== "idle") return;

    const owner = identity?.getPrincipal();
    if (!owner) {
      toast.error("Please login to upload files");
      return;
    }

    try {
      // Step 1: Chunking 0 → 40%
      setEntryState(entry.id, { status: "chunking", progress: 5 });
      const arrayBuffer = await entry.file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);

      await new Promise((r) => setTimeout(r, 400));
      setEntryState(entry.id, { progress: 40 });

      // Step 2: Distributing 40 → 80%
      setEntryState(entry.id, { status: "distributing", progress: 45 });

      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
        const mapped = 45 + Math.round(pct * 0.35);
        setEntryState(entry.id, { progress: mapped });
      });

      const nodeList = nodes ?? [
        { id: "Node-A", status: "Online" },
        { id: "Node-B", status: "Online" },
        { id: "Node-C", status: "Online" },
      ];
      const assignedNode = assignNode(nodeList, fileIndex);

      setEntryState(entry.id, { progress: 80 });
      await new Promise((r) => setTimeout(r, 300));

      // Step 3: Replicating 80 → 100%
      setEntryState(entry.id, { status: "replicating", progress: 85 });

      const fileMetadata = {
        id: entry.id,
        owner: owner as Principal,
        blob,
        name: entry.file.name,
        node: assignedNode,
        size: BigInt(entry.file.size),
        fileType: entry.file.type || "application/octet-stream",
        timestamp: BigInt(Date.now()) * BigInt(1_000_000),
        downloadCount: BigInt(0),
        chunks: BigInt(entry.chunks),
      };

      await addFile.mutateAsync(fileMetadata);

      await new Promise((r) => setTimeout(r, 200));
      setEntryState(entry.id, { status: "done", progress: 100 });
      toast.success(`${entry.file.name} uploaded successfully`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setEntryState(entry.id, { status: "error", progress: 0, error: msg });
      toast.error(`Failed to upload ${entry.file.name}: ${msg}`);
    }
  };

  const uploadAll = async () => {
    const pending = fileEntries.filter((e) => e.status === "idle");
    await Promise.all(pending.map((entry, i) => uploadFile(entry, i)));
  };

  const hasPending = fileEntries.some((e) => e.status === "idle");
  const hasUploading = fileEntries.some(
    (e) =>
      e.status === "chunking" ||
      e.status === "distributing" ||
      e.status === "replicating"
  );

  return (
    <div className="p-4 lg:p-6 max-w-3xl mx-auto space-y-6">
      {/* Dropzone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative flex flex-col items-center justify-center gap-4 p-10 rounded-2xl border-2 border-dashed transition-all duration-200",
          isDragActive
            ? "border-primary bg-primary/10 shadow-glow"
            : "border-border hover:border-primary/50 hover:bg-primary/5 bg-card/50"
        )}
      >
        <label
          htmlFor="file-upload"
          className="absolute inset-0 cursor-pointer rounded-2xl"
        >
          <span className="sr-only">Upload files</span>
        </label>
        <input
          id="file-upload"
          ref={fileInputRef}
          type="file"
          multiple
          className="sr-only"
          onChange={handleFileInput}
        />
        <div
          className={cn(
            "w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-200",
            isDragActive
              ? "bg-primary/20 border border-primary/40"
              : "bg-muted border border-border"
          )}
        >
          <Upload
            className={cn(
              "w-8 h-8 transition-colors",
              isDragActive ? "text-primary" : "text-muted-foreground"
            )}
          />
        </div>
        <div className="text-center">
          <p className="text-base font-semibold text-foreground mb-1">
            {isDragActive ? "Drop files here" : "Drag & drop files"}
          </p>
          <p className="text-sm text-muted-foreground">
            or{" "}
            <span className="text-primary underline underline-offset-2">
              click to browse
            </span>
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            All file types supported · Max 10 GB per file
          </p>
        </div>

        {isDragActive && (
          <div className="absolute inset-0 rounded-2xl bg-primary/5 border-2 border-primary pointer-events-none" />
        )}
      </div>

      {/* File list */}
      {fileEntries.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">
              Files ({fileEntries.length})
            </h2>
            {hasPending && !hasUploading && (
              <Button
                type="button"
                size="sm"
                onClick={uploadAll}
                className="gap-1.5 shadow-glow-sm"
                disabled={hasUploading}
              >
                <Upload className="w-3.5 h-3.5" />
                Upload All
              </Button>
            )}
          </div>

          <div className="space-y-2">
            {fileEntries.map((entry, i) => (
              <div
                key={entry.id}
                className="rounded-xl border border-border bg-card p-4 space-y-3"
              >
                {/* File header */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    {getFileIcon(entry.file.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {entry.file.name}
                    </p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-xs text-muted-foreground font-mono">
                        {formatBytes(entry.file.size)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {entry.chunks} chunk
                        {entry.chunks !== 1 ? "s" : ""}
                      </span>
                      {entry.status !== "idle" && (
                        <span
                          className={cn(
                            "text-xs font-medium",
                            entry.status === "done"
                              ? "text-emerald-400"
                              : entry.status === "error"
                                ? "text-red-400"
                                : "text-primary"
                          )}
                        >
                          {STEP_LABELS[entry.status]}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {entry.status === "idle" && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => uploadFile(entry, i)}
                        className="text-xs h-7 px-3"
                      >
                        Upload
                      </Button>
                    )}
                    {(entry.status === "chunking" ||
                      entry.status === "distributing" ||
                      entry.status === "replicating") && (
                      <Loader2 className="w-4 h-4 text-primary animate-spin" />
                    )}
                    {entry.status === "done" && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    )}
                    {entry.status !== "chunking" &&
                      entry.status !== "distributing" &&
                      entry.status !== "replicating" && (
                        <button
                          type="button"
                          className="text-muted-foreground hover:text-foreground"
                          onClick={() => removeFile(entry.id)}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                  </div>
                </div>

                {/* Progress */}
                {(entry.status === "chunking" ||
                  entry.status === "distributing" ||
                  entry.status === "replicating" ||
                  entry.status === "done") && (
                  <div className="space-y-2">
                    <Progress value={entry.progress} className="h-2" />

                    {/* Step indicators */}
                    <div className="flex items-center justify-between">
                      {(
                        [
                          {
                            icon: Layers,
                            label: "Chunking",
                            statuses: [
                              "chunking",
                              "distributing",
                              "replicating",
                              "done",
                            ] as UploadStatus[],
                          },
                          {
                            icon: Database,
                            label: "Distributing",
                            statuses: [
                              "distributing",
                              "replicating",
                              "done",
                            ] as UploadStatus[],
                          },
                          {
                            icon: GitFork,
                            label: "Replicating",
                            statuses: [
                              "replicating",
                              "done",
                            ] as UploadStatus[],
                          },
                        ] as const
                      ).map((step) => {
                        const active = step.statuses.includes(entry.status);
                        return (
                          <div
                            key={step.label}
                            className={cn(
                              "flex items-center gap-1.5 text-xs transition-colors",
                              active
                                ? entry.status === "done"
                                  ? "text-emerald-400"
                                  : "text-primary"
                                : "text-muted-foreground/40"
                            )}
                          >
                            <step.icon className="w-3 h-3" />
                            {step.label}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {entry.error && (
                  <p className="text-xs text-destructive">{entry.error}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state hint */}
      {fileEntries.length === 0 && (
        <div className="text-center py-8 text-muted-foreground text-sm">
          <p>Add files above to start uploading</p>
        </div>
      )}
    </div>
  );
}
