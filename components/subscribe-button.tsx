"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export function SubscribeButton({ variant = "default" as "default" | "link" }) {
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to start checkout");
      window.location.href = data.url;
    } catch (err: any) {
      toast.error(err.message);
      setLoading(false);
    }
  };

  if (variant === "link") {
    return (
      <button
        onClick={handleSubscribe}
        disabled={loading}
        className="text-primary font-medium hover:underline"
      >
        {loading ? "Loading..." : "Manage subscription"}
      </button>
    );
  }

  return (
    <Button onClick={handleSubscribe} disabled={loading}>
      {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
      Subscribe — $29/mo
    </Button>
  );
}
