import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertVideoDownloadSchema } from "@shared/schema";
import { z } from "zod";
import { createWriteStream, existsSync, unlinkSync } from "fs";
import { pipeline } from "stream/promises";
import path from "path";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all video downloads
  app.get("/api/downloads", async (req, res) => {
    try {
      const downloads = await storage.getAllVideoDownloads();
      res.json(downloads);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch downloads" });
    }
  });

  // Create a new video download
  app.post("/api/downloads", async (req, res) => {
    try {
      const validatedData = insertVideoDownloadSchema.parse(req.body);
      
      // Detect platform from URL
      const platform = detectPlatform(validatedData.url);
      if (!platform) {
        return res.status(400).json({ message: "Unsupported platform" });
      }

      const download = await storage.createVideoDownload({
        ...validatedData,
        platform,
      });

      res.json(download);

      // Start processing the video in the background
      processVideoDownload(download.id);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create download" });
    }
  });

  // Get download status
  app.get("/api/downloads/:id", async (req, res) => {
    try {
      const download = await storage.getVideoDownload(req.params.id);
      if (!download) {
        return res.status(404).json({ message: "Download not found" });
      }
      res.json(download);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch download" });
    }
  });

  // Serve thumbnail
  app.get("/api/downloads/:id/thumbnail", async (req, res) => {
    try {
      const download = await storage.getVideoDownload(req.params.id);
      if (!download || !download.thumbnailUrl) {
        return res.status(404).json({ message: "Thumbnail not found" });
      }

      const thumbnailPath = path.resolve(download.thumbnailUrl);
      if (!existsSync(thumbnailPath)) {
        return res.status(404).json({ message: "Thumbnail file not found" });
      }

      res.setHeader("Content-Type", "image/jpeg");
      res.setHeader("Cache-Control", "public, max-age=3600");
      
      const fs = await import("fs");
      const readStream = fs.createReadStream(thumbnailPath);
      
      readStream.on("error", (error) => {
        console.error("Thumbnail stream error:", error);
        if (!res.headersSent) {
          res.status(500).json({ message: "Failed to serve thumbnail" });
        }
      });

      readStream.pipe(res);
    } catch (error) {
      console.error("Thumbnail serve error:", error);
      res.status(500).json({ message: "Failed to serve thumbnail" });
    }
  });

  // Stream video file
  app.get("/api/downloads/:id/file", async (req, res) => {
    try {
      const download = await storage.getVideoDownload(req.params.id);
      if (!download) {
        return res.status(404).json({ message: "Download not found" });
      }

      if (download.status !== "completed" || !download.downloadUrl) {
        return res.status(400).json({ message: "Download not ready" });
      }

      const filePath = path.resolve(download.downloadUrl);
      if (!existsSync(filePath)) {
        return res.status(404).json({ message: "File not found" });
      }

      // Set proper headers for video/audio streaming
      const mimeType = download.format === "mp4" ? "video/mp4" : "audio/mpeg";
      const fileName = `${download.title || 'video'}.${download.format}`;
      
      res.setHeader("Content-Type", mimeType);
      res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
      res.setHeader("Cache-Control", "no-cache");
      
      // Stream the file
      const fs = await import("fs");
      const readStream = fs.createReadStream(filePath);
      
      readStream.on("error", (error) => {
        console.error("Stream error:", error);
        if (!res.headersSent) {
          res.status(500).json({ message: "Failed to stream file" });
        }
      });

      readStream.pipe(res);
    } catch (error) {
      console.error("Download file error:", error);
      res.status(500).json({ message: "Failed to download file" });
    }
  });

  // Delete download
  app.delete("/api/downloads/:id", async (req, res) => {
    try {
      const download = await storage.getVideoDownload(req.params.id);
      if (download?.downloadUrl && existsSync(download.downloadUrl)) {
        unlinkSync(download.downloadUrl);
      }
      
      const deleted = await storage.deleteVideoDownload(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Download not found" });
      }
      
      res.json({ message: "Download deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete download" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function detectPlatform(url: string): string | null {
  if (url.includes("youtube.com") || url.includes("youtu.be")) return "youtube";
  if (url.includes("tiktok.com")) return "tiktok";
  if (url.includes("instagram.com")) return "instagram";
  if (url.includes("facebook.com") || url.includes("fb.watch")) return "facebook";
  return null;
}

async function processVideoDownload(downloadId: string) {
  try {
    const download = await storage.getVideoDownload(downloadId);
    if (!download) return;

    // Update status to processing
    await storage.updateVideoDownload(downloadId, { 
      status: "processing",
      progress: 10 
    });

    // Simulate video metadata extraction
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const metadata = await extractVideoMetadata(download.url, download.platform);
    await storage.updateVideoDownload(downloadId, {
      title: metadata.title,
      duration: metadata.duration,
      size: metadata.size,
      progress: 30
    });

    // Simulate video processing and download
    await simulateVideoProcessing(downloadId);

  } catch (error) {
    console.error("Processing error:", error);
    await storage.updateVideoDownload(downloadId, { 
      status: "failed",
      progress: 0 
    });
  }
}

async function extractVideoMetadata(url: string, platform: string) {
  const { exec } = await import("child_process");
  const { promisify } = await import("util");
  const execAsync = promisify(exec);
  
  try {
    // Use optimized yt-dlp command for faster metadata extraction
    const metadataCommand = `yt-dlp --dump-json --no-warnings --user-agent "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" "${url}"`;
    const { stdout } = await execAsync(metadataCommand, { timeout: 10000 }); // 10 second timeout
    const metadata = JSON.parse(stdout);
    
    return {
      title: metadata.title || `${platform} video`,
      duration: formatDuration(metadata.duration || 0),
      size: metadata.filesize ? formatFileSize(metadata.filesize) : "~Unknown"
    };
  } catch (error) {
    console.error("Metadata extraction error:", error);
    // Fallback to default metadata to continue processing quickly
    return {
      title: `${platform} video`,
      duration: "Unknown", 
      size: "~Unknown"
    };
  }
}

function formatDuration(seconds: number): string {
  if (!seconds) return "Unknown";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

function formatFileSize(bytes: number): string {
  if (!bytes) return "Unknown";
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unitIndex = 0;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  return `${size.toFixed(1)} ${units[unitIndex]}`;
}

async function simulateVideoProcessing(downloadId: string) {
  const download = await storage.getVideoDownload(downloadId);
  if (!download) return;

  const fileName = `${randomUUID()}.${download.format}`;
  const filePath = path.resolve("server/temp", fileName);
  
  // Ensure temp directory exists
  const fs = await import("fs");
  const tempDir = path.dirname(filePath);
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  const { exec } = await import("child_process");
  const { promisify } = await import("util");
  const execAsync = promisify(exec);

  let thumbnailPath = null;

  try {
    // Update progress
    await storage.updateVideoDownload(downloadId, { progress: 40 });

    // Build optimized yt-dlp command for faster downloads
    let ytDlpCommand = `yt-dlp -o "${filePath}" --no-playlist --no-warnings --prefer-ffmpeg `;
    
    // Add speed optimizations
    ytDlpCommand += `--concurrent-fragments 8 --limit-rate 10M `;
    
    // Add user agent to avoid bot detection
    ytDlpCommand += `--user-agent "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" `;
    
    if (download.format === "mp4") {
      // Download video in specified quality with faster codec preferences
      const qualityMap: { [key: string]: string } = {
        "1080p": "best[height<=1080][ext=mp4]/best[height<=1080]",
        "720p": "best[height<=720][ext=mp4]/best[height<=720]", 
        "480p": "best[height<=480][ext=mp4]/best[height<=480]",
        "360p": "best[height<=360][ext=mp4]/best[height<=360]"
      };
      const formatSelector = qualityMap[download.quality] || "best[ext=mp4]/best";
      ytDlpCommand += `-f "${formatSelector}" `;
    } else if (download.format === "mp3") {
      // Extract audio only with optimized settings
      ytDlpCommand += `-f "bestaudio[ext=m4a]/bestaudio" --extract-audio --audio-format mp3 `;
      const qualityMap: { [key: string]: string } = {
        "320kbps": "320",
        "256kbps": "256",
        "128kbps": "128", 
        "96kbps": "96"
      };
      const audioQuality = qualityMap[download.quality] || "128";
      ytDlpCommand += `--audio-quality ${audioQuality} `;
    }

    ytDlpCommand += `"${download.url}"`;

    console.log("Executing yt-dlp command:", ytDlpCommand);

    // Update progress
    await storage.updateVideoDownload(downloadId, { progress: 60 });

    // Execute yt-dlp download with faster timeout
    await execAsync(ytDlpCommand, { timeout: 60000 }); // 1 minute timeout for faster response

    // Update progress
    await storage.updateVideoDownload(downloadId, { progress: 80 });

    // Generate thumbnail for video files
    if (download.format === "mp4") {
      try {
        const thumbnailFileName = `${randomUUID()}.jpg`;
        thumbnailPath = path.resolve("server/temp", thumbnailFileName);
        await execAsync(`ffmpeg -i "${filePath}" -ss 00:00:02 -vframes 1 -q:v 2 "${thumbnailPath}"`);
      } catch (thumbError) {
        console.error("Thumbnail generation error:", thumbError);
        // Continue without thumbnail
      }
    }

    // Verify file exists and has content
    if (!fs.existsSync(filePath)) {
      throw new Error("Downloaded file not found");
    }

    const stats = fs.statSync(filePath);
    if (stats.size === 0) {
      throw new Error("Downloaded file is empty");
    }

    // Update download as completed
    await storage.updateVideoDownload(downloadId, {
      status: "completed", 
      progress: 100,
      downloadUrl: filePath,
      thumbnailUrl: thumbnailPath
    });

  } catch (error) {
    console.error("yt-dlp download error:", error);
    
    // Try fallback with simpler command for speed
    try {
      console.log("Trying fallback download method...");
      await storage.updateVideoDownload(downloadId, { progress: 50 });
      
      const fallbackCommand = `yt-dlp -o "${filePath}" --no-playlist --extract-audio --audio-format mp3 --audio-quality 128 "${download.url}"`;
      await execAsync(fallbackCommand, { timeout: 30000 }); // 30 second timeout for fallback
      
      await storage.updateVideoDownload(downloadId, {
        status: "completed", 
        progress: 100,
        downloadUrl: filePath,
        thumbnailUrl: null
      });
      
    } catch (fallbackError) {
      console.error("Fallback download also failed:", fallbackError);
      
      // Try to clean up any partial files
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
        if (thumbnailPath && fs.existsSync(thumbnailPath)) {
          fs.unlinkSync(thumbnailPath);
        }
      } catch (cleanupError) {
        console.error("Cleanup error:", cleanupError);
      }

      // Update download as failed
      await storage.updateVideoDownload(downloadId, {
        status: "failed",
        progress: 0
      });
    }
  }
}
