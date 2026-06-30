import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Sparkles, Clock, ArrowRight } from "lucide-react";
import { SubscribeButton } from "@/components/subscribe-button";

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: generations } = await supabase
    .from("generations")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const isTrialActive =
    profile?.trial_ends_at && new Date(profile.trial_ends_at) > new Date();
  const isSubscribed = profile?.subscription_status === "active";
  const hasAccess = isSubscribed || isTrialActive || profile?.subscription_status === "trialing";

  return (
    <div className="min-h-screen bg-secondary/20">
      <Navbar />
      <div className="container max-w-5xl py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold">Your Dashboard</h1>
            <p className="text-muted-foreground text-sm">
              {generations?.length || 0} ad copy generations
            </p>
          </div>
          <Link href="/">
            <Button>
              <Sparkles className="h-4 w-4 mr-2" /> New Generation
            </Button>
          </Link>
        </div>

        {!hasAccess && (
          <Card className="mb-8 border-primary/30 bg-accent/40">
            <CardContent className="py-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold">Your free trial has ended</h3>
                <p className="text-sm text-muted-foreground">
                  Subscribe for $29/month to keep generating unlimited ad copy.
                </p>
              </div>
              <SubscribeButton />
            </CardContent>
          </Card>
        )}

        {hasAccess && isTrialActive && !isSubscribed && (
          <Card className="mb-8 bg-accent/30 border-primary/20">
            <CardContent className="py-4 flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-primary" />
              Trial active — ends {new Date(profile!.trial_ends_at).toLocaleDateString()}.{" "}
              <SubscribeButton variant="link" />
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {generations?.map((g) => (
            <Link key={g.id} href={`/results/${g.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold truncate">
                        {g.product_name || "Untitled Product"}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {g.product_description}
                      </p>
                      <div className="flex items-center gap-2 mt-3">
                        <Badge variant="secondary">{g.tone}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(g.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    {g.image_url && (
                      <img
                        src={g.image_url}
                        alt=""
                        className="h-16 w-16 rounded-lg object-cover shrink-0"
                      />
                    )}
                  </div>
                  <div className="flex items-center text-primary text-sm font-medium mt-4">
                    View results <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {(!generations || generations.length === 0) && (
          <Card>
            <CardContent className="py-16 text-center">
              <Sparkles className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <h3 className="font-semibold mb-1">No generations yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Create your first ad copy in under 30 seconds.
              </p>
              <Link href="/">
                <Button>Generate Ad Copy</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
