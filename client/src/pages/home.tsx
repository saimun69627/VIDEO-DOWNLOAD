import { useState } from "react";
import Header from "@/components/header";
import HeroSection from "@/components/hero-section";
import DownloadForm from "@/components/download-form";
import DownloadHistory from "@/components/download-history";
import { PlayIcon, ZapIcon, ShieldCheckIcon, SmartphoneIcon } from "lucide-react";

export default function Home() {
  const [selectedPlatform, setSelectedPlatform] = useState<string>("");

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <HeroSection 
          selectedPlatform={selectedPlatform}
          onPlatformSelect={setSelectedPlatform}
        />
        
        <DownloadForm selectedPlatform={selectedPlatform} />
        
        <DownloadHistory />

        {/* Features Section */}
        <section className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <ZapIcon className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">Lightning Fast</h3>
            <p className="text-sm text-muted-foreground">Download videos in seconds with our optimized processing</p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShieldCheckIcon className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">Secure & Private</h3>
            <p className="text-sm text-muted-foreground">Your downloads are processed securely with no data stored</p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <SmartphoneIcon className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">Mobile Friendly</h3>
            <p className="text-sm text-muted-foreground">Works perfectly on all devices and screen sizes</p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16 py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">© 2024 VideoFlex. Built for video enthusiasts worldwide.</p>
        </div>
      </footer>
    </div>
  );
}
