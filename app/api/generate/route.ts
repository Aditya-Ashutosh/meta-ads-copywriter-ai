import { NextResponse } from "next/server";
import OpenAI from "openai";
import { createClient } from "@/lib/supabase/server";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ============================================================
// MOCK MODE — for local testing without calling the OpenAI API.
// Set USE_MOCK_AI = false to restore real AI generation.
// ============================================================
const USE_MOCK_AI = true;

function generateMockAdCopy(productName: string, tone: string) {
  const name = productName?.trim() || "This Product";

  return {
    primary_text: [
      `Tired of settling for less? ${name} is here to change that. ✨ Try it risk-free today.`,
      `We built ${name} so you don't have to compromise. Join thousands of happy customers.`,
      `Stop scrolling. ${name} solves the exact problem you've been dealing with. Shop now 👇`,
      `Real results, real fast. See why everyone's switching to ${name} this month.`,
    ],
    headlines: [
      `${name} — Try It Today`,
      `Upgrade Your Routine`,
      `Loved by Thousands`,
      `Limited Time Offer`,
      `${name}: Worth the Hype`,
      `See the Difference`,
      `Your New Favorite`,
      `Shop ${name} Now`,
      `Results You'll Notice`,
      `Don't Miss Out`,
    ],
    descriptions: [
      `Free shipping today`,
      `Backed by 10k+ reviews`,
      `30-day money back`,
      `Selling out fast`,
      `New customer discount`,
      `Made to last`,
    ],
    cta_suggestions: ["Shop Now", "Learn More", "Get Offer", "Sign Up"],
    _mock_meta: { tone, note: "This is sample data — MOCK_AI mode is enabled." },
  };
}

const SYSTEM_PROMPT = `You are an elite Meta Ads (Facebook & Instagram) direct-response copywriter who has generated millions of dollars in ad spend results for DTC ecommerce brands. You write punchy, scroll-stopping, conversion-focused ad copy that follows Meta's best practices and character guidelines:
- Primary Text: under 125 characters ideally (hook-driven, can go up to ~300 chars), uses pattern interrupts, emojis sparingly and tastefully, addresses a pain point or desire
- Headlines: under 40 characters, punchy, benefit or curiosity driven
- Descriptions: under 30 characters, supports the headline
- CTAs: from Meta's standard CTA button list (Shop Now, Learn More, Sign Up, Get Offer, Subscribe, Download, Book Now, Contact Us, etc.)

You always output strictly valid JSON matching the requested schema, with no markdown formatting, no commentary, and no code fences.`;

function buildUserPrompt(productName: string, description: string, tone: string) {
  return `Generate high-converting Meta ad copy for this product.

Product Name: ${productName || "N/A"}
Product Description: ${description}
Desired Tone: ${tone}

Return ONLY a JSON object with this exact structure:
{
  "primary_text": ["...", "...", "...", "..."],   // 4 variations
  "headlines": ["...", "...", "...", "...", "...", "...", "...", "...", "...", "..."], // 10 variations, each under 40 characters
  "descriptions": ["...", "...", "...", "...", "...", "..."], // 6 variations, each under 30 characters
  "cta_suggestions": ["...", "...", "...", "..."] // 4 CTA button recommendations from Meta's standard list, ranked best first
}`;
}

export async function POST(req: Request) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    // Check subscription / trial status before allowing generation
    const { data: profile } = await supabase
      .from("profiles")
      .select("subscription_status, trial_ends_at")
      .eq("id", user.id)
      .single();

    const isTrialActive =
      profile?.trial_ends_at && new Date(profile.trial_ends_at) > new Date();
    const isSubscribed =
      profile?.subscription_status === "active" || profile?.subscription_status === "trialing";

    if (!isSubscribed && !isTrialActive) {
      return NextResponse.json(
        { error: "Your trial has ended. Please subscribe to continue generating ad copy.", code: "SUBSCRIPTION_REQUIRED" },
        { status: 402 }
      );
    }

    const body = await req.json();
    const { productName, description, tone, imageUrl } = body as {
      productName: string;
      description: string;
      tone: string;
      imageUrl?: string;
    };

    if (!description || description.trim().length < 5) {
      return NextResponse.json({ error: "Please provide a product description." }, { status: 400 });
    }

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: "system", content: SYSTEM_PROMPT },
    ];

    if (imageUrl) {
      messages.push({
        role: "user",
        content: [
          { type: "text", text: buildUserPrompt(productName, description, tone) },
          { type: "image_url", image_url: { url: imageUrl } },
        ],
      });
    } else {
      messages.push({ role: "user", content: buildUserPrompt(productName, description, tone) });
    }

    let parsed: any;

    if (USE_MOCK_AI) {
      // Simulate network latency so the loading state still feels real
      await new Promise((resolve) => setTimeout(resolve, 800));
      parsed = generateMockAdCopy(productName, tone);
    } else {
      const completion = await openai.chat.completions.create({
        model: imageUrl ? "gpt-4o" : "gpt-4o-mini",
        messages,
        temperature: 0.9,
        response_format: { type: "json_object" },
      });

      const raw = completion.choices[0].message.content || "{}";
      parsed = JSON.parse(raw);
    }

    // Save to history
    const { data: saved, error: saveError } = await supabase
      .from("generations")
      .insert({
        user_id: user.id,
        product_name: productName,
        product_description: description,
        tone,
        image_url: imageUrl || null,
        primary_text: parsed.primary_text || [],
        headlines: parsed.headlines || [],
        descriptions: parsed.descriptions || [],
        cta_suggestions: parsed.cta_suggestions || [],
      })
      .select()
      .single();

    if (saveError) {
      console.error("Failed to save generation:", saveError);
    }

    return NextResponse.json({ id: saved?.id, ...parsed });
  } catch (err: any) {
    console.error("Generation error:", err);
    return NextResponse.json(
      { error: err?.message || "Something went wrong generating your ad copy." },
      { status: 500 }
    );
  }
}
