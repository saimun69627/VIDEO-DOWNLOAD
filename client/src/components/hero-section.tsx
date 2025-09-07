import PlatformCard from "./platform-card";

interface HeroSectionProps {
  selectedPlatform: string;
  onPlatformSelect: (platform: string) => void;
}

const platforms = [
  {
    id: "youtube",
    name: "YouTube",
    description: "Video & Audio",
    icon: "play",
    bgColor: "bg-red-100 dark:bg-red-900/20",
    iconColor: "text-red-600"
  },
  {
    id: "tiktok",
    name: "TikTok",
    description: "Short Videos",
    icon: "music",
    bgColor: "bg-black dark:bg-white/10",
    iconColor: "text-white dark:text-white"
  },
  {
    id: "instagram",
    name: "Instagram",
    description: "Reels & Posts",
    icon: "camera",
    bgColor: "bg-gradient-to-br from-purple-500 to-pink-500",
    iconColor: "text-white"
  },
  {
    id: "facebook",
    name: "Facebook",
    description: "Videos & Stories",
    icon: "share-2",
    bgColor: "bg-blue-100 dark:bg-blue-900/20",
    iconColor: "text-blue-600"
  }
];

export default function HeroSection({ selectedPlatform, onPlatformSelect }: HeroSectionProps) {
  return (
    <section className="text-center mb-12">
      <h2 className="text-4xl font-bold text-foreground mb-4">Download Videos from Any Platform</h2>
      <p className="text-lg text-muted-foreground mb-6">Fast, free, and secure video downloads from YouTube, TikTok, Instagram, and Facebook</p>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {platforms.map(platform => (
          <PlatformCard
            key={platform.id}
            platform={platform}
            isSelected={selectedPlatform === platform.id}
            onSelect={() => onPlatformSelect(platform.id)}
          />
        ))}
      </div>
    </section>
  );
}
