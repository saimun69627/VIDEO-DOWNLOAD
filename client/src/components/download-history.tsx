import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  DownloadIcon, 
  PlayIcon, 
  MusicIcon, 
  CameraIcon, 
  Share2Icon,
  CheckCircleIcon,
  LoaderIcon,
  XCircleIcon,
  TrashIcon
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { VideoDownload } from "@shared/schema";

const platformIcons = {
  youtube: PlayIcon,
  tiktok: MusicIcon,
  instagram: CameraIcon,
  facebook: Share2Icon,
};

const platformColors = {
  youtube: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
  tiktok: "bg-black text-white dark:bg-white/10 dark:text-white",
  instagram: "bg-gradient-to-r from-purple-500 to-pink-500 text-white",
  facebook: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
};

export default function DownloadHistory() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: downloads = [], isLoading } = useQuery({
    queryKey: ["/api/downloads"],
    refetchInterval: 2000, // Poll for updates
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/downloads/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/downloads"] });
      toast({
        title: "Download Deleted",
        description: "Download removed from history",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete download",
        variant: "destructive",
      });
    },
  });

  const handleDownload = async (download: VideoDownload) => {
    if (download.status !== "completed") return;

    try {
      const response = await fetch(`/api/downloads/${download.id}/file`, {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Download failed");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${download.title || 'video'}.${download.format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast({
        title: "Download Started",
        description: "Your file is being downloaded",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Failed to download the file",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (download: VideoDownload) => {
    switch (download.status) {
      case "completed":
        return (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
            <CheckCircleIcon className="w-3 h-3 mr-1" />
            Completed
          </Badge>
        );
      case "processing":
        return (
          <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
            <LoaderIcon className="w-3 h-3 mr-1 animate-spin" />
            Processing
          </Badge>
        );
      case "failed":
        return (
          <Badge className="bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400">
            <XCircleIcon className="w-3 h-3 mr-1" />
            Failed
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            Pending
          </Badge>
        );
    }
  };

  if (isLoading) {
    return (
      <Card className="shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-center py-12">
            <LoaderIcon className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-card-foreground">Download History</h3>
          {downloads.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                downloads.forEach((download: VideoDownload) => {
                  deleteMutation.mutate(download.id);
                });
              }}
              data-testid="button-clear-all"
            >
              Clear All
            </Button>
          )}
        </div>

        {downloads.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <DownloadIcon className="w-8 h-8 text-muted-foreground" />
            </div>
            <h4 className="font-medium text-card-foreground mb-2">No downloads yet</h4>
            <p className="text-sm text-muted-foreground">Start downloading videos to see your history here</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Video</th>
                  <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Platform</th>
                  <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Format</th>
                  <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Status</th>
                  <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Action</th>
                </tr>
              </thead>
              <tbody>
                {downloads.map((download: VideoDownload) => {
                  const PlatformIcon = platformIcons[download.platform as keyof typeof platformIcons] || PlayIcon;
                  
                  return (
                    <tr key={download.id} className="border-b border-border/50">
                      <td className="py-3 px-2">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-8 bg-muted rounded flex items-center justify-center overflow-hidden">
                            {download.thumbnailUrl && download.status === "completed" ? (
                              <img 
                                src={`/api/downloads/${download.id}/thumbnail`}
                                alt="Video thumbnail"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                }}
                              />
                            ) : null}
                            <PlatformIcon className={`w-4 h-4 text-muted-foreground ${download.thumbnailUrl && download.status === "completed" ? 'hidden' : ''}`} />
                          </div>
                          <div>
                            <p className="font-medium text-card-foreground text-sm" data-testid={`text-video-title-${download.id}`}>
                              {download.title || "Untitled Video"}
                            </p>
                            {download.duration && (
                              <p className="text-xs text-muted-foreground" data-testid={`text-video-duration-${download.id}`}>
                                {download.duration}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        <Badge className={platformColors[download.platform as keyof typeof platformColors] || "bg-gray-100 text-gray-800"}>
                          {download.platform.charAt(0).toUpperCase() + download.platform.slice(1)}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-sm text-muted-foreground">
                        {download.format.toUpperCase()} {download.quality}
                      </td>
                      <td className="py-3 px-2">
                        {getStatusBadge(download)}
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center space-x-2">
                          {download.status === "completed" ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDownload(download)}
                              data-testid={`button-download-${download.id}`}
                            >
                              Download
                            </Button>
                          ) : download.status === "processing" ? (
                            <span className="text-sm text-muted-foreground">
                              {download.progress}%
                            </span>
                          ) : download.status === "failed" ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                // In a real app, this would retry the download
                                toast({
                                  title: "Retry",
                                  description: "Retry functionality would be implemented here",
                                });
                              }}
                              data-testid={`button-retry-${download.id}`}
                            >
                              Retry
                            </Button>
                          ) : (
                            <span className="text-sm text-muted-foreground">Pending</span>
                          )}
                          
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteMutation.mutate(download.id)}
                            data-testid={`button-delete-${download.id}`}
                          >
                            <TrashIcon className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
