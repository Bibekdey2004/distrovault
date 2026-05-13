import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export interface FileMetadata {
    id: string;
    owner: Principal;
    blob: ExternalBlob;
    name: string;
    node: string;
    size: bigint;
    fileType: string;
    timestamp: Time;
    downloadCount: bigint;
    chunks: bigint;
}
export interface Analytics {
    totalFiles: bigint;
    imageFiles: bigint;
    documentFiles: bigint;
    videoFiles: bigint;
    totalStorage: bigint;
    archiveFiles: bigint;
    downloads: bigint;
    activeNodes: bigint;
}
export interface ActivityEntry {
    status: string;
    action: string;
    node: string;
    fileName: string;
    fileId: string;
    timestamp: Time;
}
export interface StorageNode {
    id: string;
    status: string;
    used: bigint;
    capacity: bigint;
    lastChecked: Time;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addFile(file: FileMetadata): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    checkNodeHealth(): Promise<void>;
    deleteFile(id: string): Promise<void>;
    fileDownloaded(id: string): Promise<void>;
    getAnalytics(): Promise<Analytics>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFile(id: string): Promise<FileMetadata>;
    getNodes(): Promise<Array<StorageNode>>;
    getRecentActivity(): Promise<Array<ActivityEntry>>;
    getUserFiles(): Promise<Array<FileMetadata>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initializePersistentState(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
