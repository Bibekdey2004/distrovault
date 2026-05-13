import { useState } from "react";
import {
  Search,
  Download,
  Trash2,
  FileText,
  Image,
  Video,
  Archive,
  File as FileIcon,
  FolderOpen,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  useGetUserFiles,
  useDeleteFile,
  useFileDownloaded,
} from "@/hooks/useQueries";
import { formatBytes, formatAbsoluteDate } from "@/lib/format";
import type { FileMetadata } from "@/backend";
import { toast } from "sonner";

function getFileIcon(type: string, size: "sm" | "md" = "md") {
  const cls = size === "md" ? "w-5 h-5" : "w-4 h-4";
  if (type.startsWith("image/")) return <Image className={`${cls} text-blue-400`} />;
  if (type.startsWith("video/")) return <Video className={`${cls} text-violet-400`} />;
  if (type.includes("zip") || type.includes("tar") || type.includes("gz"))
    return <Archive className={`${cls} text-amber-400`} />;
  if (type.startsWith("text/") || type.includes("pdf") || type.includes("doc"))
    return <FileText className={`${cls} text-cyan-400`} />;
  return <FileIcon className={`${cls} text-muted-foreground`} />;
}

function FileRow({ file, onDownload, onDelete, deleting }: {
  file: FileMetadata;
  onDownload: (file: FileMetadata) => void;
  onDelete: (id: string) => void;
  deleting: boolean;
}) {
  return (
    <div className="flex items-center gap-3 p-4 card-surface rounded-xl hover:border-primary/25 hover:shadow-[0_2px_12px_rgba(0,0,0,0.15)] transition-all duration-200 group"  style={{ boxShadow: "var(--shadow-card)" }}>
      {/* Icon */}
      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
        {getFileIcon(file.fileType)}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
        <div className="flex items-center gap-3 mt-0.5">
          <span className="text-xs text-muted-foreground font-mono">{formatBytes(file.size)}</span>
          <span className="text-xs text-muted-foreground">{formatAbsoluteDate(file.timestamp)}</span>
        </div>
      </div>

      {/* Node badge */}
      <Badge variant="outline" className="hidden sm:flex text-xs font-mono border-primary/30 text-primary shrink-0">
        {file.node}
      </Badge>

      {/* Chunks */}
      <span className="hidden md:block text-xs text-muted-foreground font-mono shrink-0">
        {String(file.chunks)} chunks
      </span>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-primary"
          onClick={() => onDownload(file)}
        >
          <Download className="w-4 h-4" />
        </Button>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              disabled={deleting}
            >
              {deleting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete File</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete{" "}
                <span className="font-semibold text-foreground">{file.name}</span>?
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => onDelete(file.id)}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

export default function FilesPage() {
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { data: files, isLoading } = useGetUserFiles();
  const deleteFileMutation = useDeleteFile();
  const fileDownloaded = useFileDownloaded();

  const filtered = (files ?? []).filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleDownload = async (file: FileMetadata) => {
    try {
      await fileDownloaded.mutateAsync(file.id);
      const url = file.blob.getDirectURL();
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      a.click();
      toast.success(`Downloading ${file.name}`);
    } catch {
      toast.error("Failed to download file");
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteFileMutation.mutateAsync(id);
      toast.success("File deleted successfully");
    } catch {
      toast.error("Failed to delete file");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-5 lg:p-7 space-y-6 max-w-5xl mx-auto">
      {/* Header + search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search files..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-input/50"
          />
        </div>
        {files && (
          <span className="text-[11px] font-medium text-muted-foreground font-mono">
            {filtered.length} file{filtered.length !== 1 ? "s" : ""}
            {search && ` matching "${search}"`}
          </span>
        )}
      </div>

      {/* File list */}
      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-3 p-4 rounded-xl border border-border">
              <Skeleton className="w-10 h-10 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-8 w-20 rounded" />
            </div>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-2">
          {filtered.map((file) => (
            <FileRow
              key={file.id}
              file={file}
              onDownload={handleDownload}
              onDelete={handleDelete}
              deleting={deletingId === file.id}
            />
          ))}
        </div>
      ) : (
        /* Empty state */
        <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-dashed border-border">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <FolderOpen className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-foreground mb-2">
            {search ? "No files found" : "No files uploaded yet"}
          </h3>
          <p className="text-sm text-muted-foreground text-center max-w-sm">
            {search
              ? `No files match "${search}". Try a different search term.`
              : "Upload your first file to see it appear here."}
          </p>
        </div>
      )}
    </div>
  );
}
