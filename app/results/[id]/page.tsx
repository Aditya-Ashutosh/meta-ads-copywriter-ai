import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/copy-button";
import { CopyAllButton } from "@/components/copy-all-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

export default async function ResultsPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: generation } = await supabase
    .from("generations")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single();

  if (!generation) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container py-20 text-center">
          <p className="text-muted-foreground">Generation not found.</p>
          <Link href="/dashboard">
            <Button variant="outline" className="mt-4">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const primaryText: string[] = generation.primary_text || [];
  const headlines: string[] = generation.headlines || [];
  const descriptions: string[] = generation.descriptions || [];
  const ctas: string[] = generation.cta_suggestions || [];

  const fullCopyBlock = [
    "PRIMARY TEXT OPTIONS:",
    ...primaryText.map((t, i) => `${i + 1}. ${t}`),
    "",
    "HEADLINES:",
    ...headlines.map((t, i) => `${i + 1}. ${t}`),
    "",
    "DESCRIPTIONS:",
    ...descriptions.map((t, i) => `${i + 1}. ${t}`),
    "",
    "CTA SUGGESTIONS:",
    ...ctas.map((t, i) => `${i + 1}. ${t}`),
  ].join("\n");

  return (
    <div className="min-h-screen bg-secondary/20">
      <Navbar />
      <div className="container max-w-4xl py-10">
        <Link href="/dashboard" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              {generation.product_name || "Your Ad Copy"}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary">{generation.tone}</Badge>
              <span className="text-xs text-muted-foreground">
                {new Date(generation.created_at).toLocaleString()}
              </span>
            </div>
          </div>
          <CopyAllButton text={fullCopyBlock} />
        </div>

        {generation.image_url && (
          <img
            src={generation.image_url}
            alt={generation.product_name}
            className="w-full max-h-64 object-cover rounded-xl border border-border mb-6"
          />
        )}

        <div className="grid grid-cols-1 gap-6">
          <ResultSection title="Primary Text" items={primaryText} />
          <ResultSection title="Headlines" items={headlines} small />
          <ResultSection title="Descriptions" items={descriptions} small />
          <ResultSection title="CTA Suggestions" items={ctas} small badge />
        </div>
      </div>
    </div>
  );
}

function ResultSection({
  title,
  items,
  small,
  badge,
}: {
  title: string;
  items: string[];
  small?: boolean;
  badge?: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{title}</span>
          <span className="text-xs font-normal text-muted-foreground">{items.length} variations</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {items.map((item, i) => (
          <div
            key={i}
            className="flex items-start justify-between gap-3 rounded-lg border border-border p-3 hover:bg-secondary/40 transition-colors"
          >
            {badge ? (
              <Badge variant="success" className="text-sm">{item}</Badge>
            ) : (
              <p className={small ? "text-sm font-medium" : "text-sm leading-relaxed"}>{item}</p>
            )}
            <CopyButton text={item} />
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-muted-foreground">No results available.</p>
        )}
      </CardContent>
    </Card>
  );
}
