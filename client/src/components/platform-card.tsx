import { PlayIcon, MusicIcon, CameraIcon, Share2Icon } from "lucide-react";

interface Platform {
  id: string;
  name: string;
  description: string;
  icon: string;
  bgColor: string;
  iconColor: string;
}

interface PlatformCardProps {
  platform: Platform;
  isSelected: boolean;
  onSelect: () => void;
}

const iconMap = {
  play: PlayIcon,
  music: MusicIcon,
  camera: CameraIcon,
  "share-2": Share2Icon,
};

export default function PlatformCard({ platform, isSelected, onSelect }: PlatformCardProps) {
  const IconComponent = iconMap[platform.icon as keyof typeof iconMap];

  return (
    <div 
      className={`bg-card border border-border rounded-lg p-4 cursor-pointer hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 ${
        isSelected ? 'ring-2 ring-primary bg-primary/5' : ''
      }`}
      onClick={onSelect}
      data-testid={`card-platform-${platform.id}`}
    >
      <div className={`w-12 h-12 ${platform.bgColor} rounded-full flex items-center justify-center mx-auto mb-3`}>
        <IconComponent className={`w-6 h-6 ${platform.iconColor}`} />
      </div>
      <h3 className="font-semibold text-card-foreground">{platform.name}</h3>
      <p className="text-sm text-muted-foreground">{platform.description}</p>
    </div>
  );
}
