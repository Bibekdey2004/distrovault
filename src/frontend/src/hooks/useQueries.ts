import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import type {
  FileMetadata,
  Analytics,
  StorageNode,
  ActivityEntry,
  UserProfile,
} from "../backend";

// ─── User Profile ─────────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

// ─── Files ────────────────────────────────────────────────────────────────────

export function useGetUserFiles() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FileMetadata[]>({
    queryKey: ["userFiles"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserFiles();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddFile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: FileMetadata) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addFile(file);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userFiles"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      queryClient.invalidateQueries({ queryKey: ["recentActivity"] });
    },
  });
}

export function useDeleteFile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteFile(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userFiles"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useFileDownloaded() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.fileDownloaded(id);
    },
  });
}

// ─── Analytics ────────────────────────────────────────────────────────────────

export function useGetAnalytics() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Analytics>({
    queryKey: ["analytics"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getAnalytics();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 10_000,
  });
}

// ─── Nodes ────────────────────────────────────────────────────────────────────

export function useGetNodes() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<StorageNode[]>({
    queryKey: ["nodes"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getNodes();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 10_000,
  });
}

export function useCheckNodeHealth() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.checkNodeHealth();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nodes"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

// ─── Recent Activity ──────────────────────────────────────────────────────────

const MOCK_ACTIVITIES: ActivityEntry[] = [
  {
    fileId: "mock-1",
    fileName: "project-report.pdf",
    action: "Upload",
    node: "Node-A",
    status: "Completed",
    timestamp: BigInt(Date.now() - 5 * 60 * 1000) * BigInt(1_000_000),
  },
  {
    fileId: "mock-2",
    fileName: "backup-2024.zip",
    action: "Replicate",
    node: "Node-B",
    status: "Completed",
    timestamp: BigInt(Date.now() - 18 * 60 * 1000) * BigInt(1_000_000),
  },
  {
    fileId: "mock-3",
    fileName: "dataset.csv",
    action: "Upload",
    node: "Node-C",
    status: "Completed",
    timestamp: BigInt(Date.now() - 42 * 60 * 1000) * BigInt(1_000_000),
  },
  {
    fileId: "mock-4",
    fileName: "presentation.pptx",
    action: "Download",
    node: "Node-A",
    status: "Completed",
    timestamp: BigInt(Date.now() - 90 * 60 * 1000) * BigInt(1_000_000),
  },
  {
    fileId: "mock-5",
    fileName: "video-lecture.mp4",
    action: "Upload",
    node: "Node-B",
    status: "In Progress",
    timestamp: BigInt(Date.now() - 120 * 60 * 1000) * BigInt(1_000_000),
  },
];

export function useGetRecentActivity() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ActivityEntry[]>({
    queryKey: ["recentActivity"],
    queryFn: async () => {
      if (!actor) return MOCK_ACTIVITIES;
      const data = await actor.getRecentActivity();
      return data.length > 0 ? data : MOCK_ACTIVITIES;
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 10_000,
  });
}
