import { Navbar } from "@/components/navbar";
import { GeneratorForm } from "@/components/generator-form";
import { Badge } from "@/components/ui/badge";
import { Zap, Target, History, ShieldCheck } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="bg-gradient-to-b from-secondary/50 to-white py-16 px-4">
        <div className="container max-w-3xl text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            <Zap className="h-3 w-3 mr-1" /> AI-Powered Ad Copy in Seconds
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Write <span className="gradient-text">High-Converting</span> Meta Ad Copy
            <br className="hidden md:block" /> Without the Guesswork
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Upload your product, pick a tone, and instantly get scroll-stopping primary text,
            headlines, descriptions, and CTAs — ready to paste into Ads Manager.
          </p>
        </div>

        <GeneratorForm />

        <div className="container max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          <Feature
            icon={<Target className="h-5 w-5" />}
            title="Conversion-Focused"
            desc="Every output follows direct-response copywriting frameworks proven to drive clicks and sales."
          />
          <Feature
            icon={<History className="h-5 w-5" />}
            title="Full History"
            desc="Every generation is saved to your dashboard so you can revisit and reuse past ad copy."
          />
          <Feature
            icon={<ShieldCheck className="h-5 w-5" />}
            title="Meta Best Practices"
            desc="Character limits and CTA suggestions match Meta's actual Ads Manager guidelines."
          />
        </div>
      </section>
    </div>
  );
}

function Feature({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="text-center p-4">
      <div className="gradient-bg h-10 w-10 rounded-lg flex items-center justify-center mx-auto mb-3 text-white">
        {icon}
      </div>
      <h3 className="font-semibold mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}
