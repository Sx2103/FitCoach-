import { NextRequest, NextResponse } from "next/server";
import { CoachContext, coachSystemPrompt, localCoachReply } from "@/lib/coach";

interface ChatBody {
  messages: { role: "user" | "assistant"; content: string }[];
  context: CoachContext;
}

export async function POST(req: NextRequest) {
  let body: ChatBody;
  try {
    body = (await req.json()) as ChatBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  if (!body.messages?.length || !body.context) {
    return NextResponse.json({ error: "messages and context are required" }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  const lastUser = [...body.messages].reverse().find((m) => m.role === "user");

  if (apiKey) {
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: process.env.ANTHROPIC_MODEL ?? "claude-fable-5",
          max_tokens: 600,
          system: coachSystemPrompt(body.context),
          messages: body.messages.slice(-12),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data.content?.map((b: { type: string; text?: string }) => b.text ?? "").join("") ?? "";
        if (text) return NextResponse.json({ reply: text, source: "claude" });
      }
    } catch {
      // fall through to local coach
    }
  }

  const reply = localCoachReply(lastUser?.content ?? "", body.context);
  return NextResponse.json({ reply, source: "local" });
}
