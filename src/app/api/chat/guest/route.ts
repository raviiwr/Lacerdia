import { groq } from "@ai-sdk/groq";
import { streamText, convertToModelMessages, type UIMessage } from "ai";
import { guestRatelimit } from "@/lib/ratelimit";

export const maxDuration = 30;

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "127.0.0.1";
  const { success, limit, remaining, reset } = await guestRatelimit.limit(ip);

  if (!success) {
    return new Response(
      JSON.stringify({ 
        error: "Muitas requisições. Por favor, aguarde um minuto e tente novamente.",
        limit,
        remaining,
        reset
      }),
      { 
        status: 429, 
        headers: { 
          "Content-Type": "application/json",
          "Retry-After": reset.toString() 
        } 
      }
    );
  }

  const { messages }: { messages: UIMessage[] } = await req.json();

  const lastMessage = messages[messages.length - 1];
  const hasAttachments = lastMessage?.parts?.some((part: any) => part.type === 'file' || part.type === 'image');

  const result = streamText({
    model: groq(hasAttachments ? "qwen/qwen3.8-27b" : "openai/gpt-oss-120b"),
    messages: await convertToModelMessages(messages),
    instructions: "Você é a LacerdIA, uma assistente de inteligência artificial útil, amigável e direta. Responda sempre em português.",
    maxRetries: 1,
    onError: ({ error }) => console.error("ERRO NA API DA GROQ:", error),
  });

  return result.toUIMessageStreamResponse();
}