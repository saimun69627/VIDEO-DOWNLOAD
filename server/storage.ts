import { type User, type InsertUser, type VideoDownload, type InsertVideoDownload } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Video download methods
  createVideoDownload(download: InsertVideoDownload): Promise<VideoDownload>;
  getVideoDownload(id: string): Promise<VideoDownload | undefined>;
  updateVideoDownload(id: string, updates: Partial<VideoDownload>): Promise<VideoDownload | undefined>;
  getAllVideoDownloads(): Promise<VideoDownload[]>;
  deleteVideoDownload(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private videoDownloads: Map<string, VideoDownload>;

  constructor() {
    this.users = new Map();
    this.videoDownloads = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createVideoDownload(insertDownload: InsertVideoDownload): Promise<VideoDownload> {
    const id = randomUUID();
    const download: VideoDownload = {
      ...insertDownload,
      id,
      title: null,
      duration: null,
      size: null,
      status: "pending",
      progress: 0,
      downloadUrl: null,
      thumbnailUrl: null,
      createdAt: new Date(),
    };
    this.videoDownloads.set(id, download);
    return download;
  }

  async getVideoDownload(id: string): Promise<VideoDownload | undefined> {
    return this.videoDownloads.get(id);
  }

  async updateVideoDownload(id: string, updates: Partial<VideoDownload>): Promise<VideoDownload | undefined> {
    const existing = this.videoDownloads.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates };
    this.videoDownloads.set(id, updated);
    return updated;
  }

  async getAllVideoDownloads(): Promise<VideoDownload[]> {
    return Array.from(this.videoDownloads.values()).sort(
      (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async deleteVideoDownload(id: string): Promise<boolean> {
    return this.videoDownloads.delete(id);
  }
}

export const storage = new MemStorage();
