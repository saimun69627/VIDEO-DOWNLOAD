import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { DownloadIcon, LinkIcon, LoaderIcon, PlayIcon } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { VideoDownload, InsertVideoDownload } from "@shared/schema";

interface DownloadFormProps {
  selectedPlatform: string;
}

export default function DownloadForm({ selectedPlatform }: DownloadFormProps) {
  const [url, setUrl] = useState("");
  const [format, setFormat] = useState("mp4");
  const [quality, setQuality] = useState("1080p");
  const [processingDownload, setProcessingDownload] = useState<VideoDownload | null>(null);
  const [progress, setProgress] = useState(0);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createDownloadMutation = useMutation({
    mutationFn: async (data: InsertVideoDownload) => {
      const response = await apiRequest("POST", "/api/downloads", data);
      return response.json();
    },
    onSuccess: (download: VideoDownload) => {
      setProcessingDownload(download);
      setProgress(0);
      queryClient.invalidateQueries({ queryKey: ["/api/downloads"] });
      pollDownloadStatus(download.id);
    },
    onError: (error: any) => {
      toast({
        title: "Download Failed",
        description: error.message || "Failed to start download",
        variant: "destructive",
      });
    },
  });

  const pollDownloadStatus = async (downloadId: string) => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`/api/downloads/${downloadId}`, {
          credentials: "include",
        });
        
        if (!response.ok) {
          clearInterval(pollInterval);
          return;
        }
        
        const download: VideoDownload = await response.json();
        setProcessingDownload(download);
        setProgress(download.progress || 0);
        
        if (download.status === "completed") {
          clearInterval(pollInterval);
          setProcessingDownload(null);
          setProgress(0);
          setUrl("");
          queryClient.invalidateQueries({ queryKey: ["/api/downloads"] });
          
          toast({
            title: "Download Complete",
            description: "Your video is ready for download!",
          });
        } else if (download.status === "failed") {
          clearInterval(pollInterval);
          setProcessingDownload(null);
          setProgress(0);
          
          toast({
            title: "Download Failed",
            description: "Failed to process the video",
            variant: "destructive",
          });
        }
      } catch (error) {
        clearInterval(pollInterval);
        setProcessingDownload(null);
        setProgress(0);
      }
    }, 1000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!url.trim()) {
      toast({
        title: "Invalid URL",
        description: "Please enter a video URL",
        variant: "destructive",
      });
      return;
    }

    createDownloadMutation.mutate({
      url: url.trim(),
      platform: selectedPlatform || "youtube",
      format,
      quality,
    });
  };

  const qualityOptions = format === "mp3" 
    ? [
        { value: "320kbps", label: "320 kbps (High)" },
        { value: "256kbps", label: "256 kbps" },
        { value: "128kbps", label: "128 kbps (Standard)" },
        { value: "96kbps", label: "96 kbps (Low)" },
      ]
    : [
        { value: "1080p", label: "1080p (Full HD)" },
        { value: "720p", label: "720p (HD)" },
        { value: "480p", label: "480p (SD)" },
        { value: "360p", label: "360p (Low)" },
      ];

  return (
    <Card className="mb-8 shadow-sm">
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="video-url">Video URL</Label>
            <div className="relative">
              <Input
                id="video-url"
                type="url"
                placeholder="Paste your video URL here..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="pr-10"
                data-testid="input-video-url"
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <LinkIcon className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Supports YouTube, TikTok, Instagram, and Facebook links
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="format-select">Format</Label>
              <Select value={format} onValueChange={setFormat}>
                <SelectTrigger data-testid="select-format">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mp4">MP4 (Video)</SelectItem>
                  <SelectItem value="mp3">MP3 (Audio Only)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="quality-select">Quality</Label>
              <Select value={quality} onValueChange={setQuality}>
                <SelectTrigger data-testid="select-quality">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {qualityOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={createDownloadMutation.isPending || !!processingDownload}
            data-testid="button-download"
          >
            {createDownloadMutation.isPending || processingDownload ? (
              <>
                <LoaderIcon className="w-5 h-5 mr-2 animate-spin" />
                {processingDownload ? "Processing..." : "Starting..."}
              </>
            ) : (
              <>
                <DownloadIcon className="w-5 h-5 mr-2" />
                Download Video
              </>
            )}
          </Button>

          {processingDownload && (
            <div className="space-y-4">
              <div className="bg-muted rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-muted-foreground">Processing...</span>
                  <span className="text-sm text-muted-foreground">{progress}%</span>
                </div>
                <Progress value={progress} className="w-full" />
              </div>

              {processingDownload.title && (
                <div className="bg-muted rounded-lg p-4">
                  <div className="flex items-start space-x-4">
                    <div className="w-24 h-16 bg-secondary rounded-md flex items-center justify-center overflow-hidden">
                      {processingDownload.thumbnailUrl && processingDownload.status === "completed" ? (
                        <img 
                          src={`/api/downloads/${processingDownload.id}/thumbnail`}
                          alt="Video thumbnail"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling?.classList.remove('hidden');
                          }}
                        />
                      ) : null}
                      <PlayIcon className={`w-6 h-6 text-muted-foreground ${processingDownload.thumbnailUrl && processingDownload.status === "completed" ? 'hidden' : ''}`} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-card-foreground mb-1" data-testid="text-video-title">
                        {processingDownload.title}
                      </h4>
                      {processingDownload.duration && (
                        <p className="text-sm text-muted-foreground" data-testid="text-video-duration">
                          {processingDownload.duration}
                        </p>
                      )}
                      {processingDownload.size && (
                        <p className="text-sm text-muted-foreground" data-testid="text-video-size">
                          {processingDownload.size}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
