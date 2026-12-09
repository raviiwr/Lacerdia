import { groq } from "@ai-sdk/groq";
import { streamText, convertToModelMessages } from "ai";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const maxDuration = 30;

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return new Response("Não autorizado", { status: 401 });

  const { messages, conversationId } = await req.json();
  let currentConvId = conversationId;

  const lastMessage = messages[messages.length - 1];
  const hasAttachments = lastMessage?.parts?.some((part: any) => part.type === 'file' || part.type === 'image');

  if (!currentConvId) {
    const textPart = messages[0]?.parts?.find((p: any) => p.type === 'text');
    const textContent = textPart?.text || "Conversa com arquivo";
    const generatedTitle = textContent.substring(0, 40) || "Nova conversa";

    const newConv = await prisma.conversation.create({
      data: { 
        userId: (session.user as any).id, 
        title: generatedTitle 
      }
    });
    currentConvId = newConv.id;
  }

  const result = streamText({
    model: groq(hasAttachments ? "qwen/qwen3.8-27b" : "openai/gpt-oss-120b"),
    messages: await convertToModelMessages(messages),
    instructions: "Você é a LacerdIA, uma assistente útil e direta. Responda sempre em português.",
    maxRetries: 1,
    onError: ({ error }) => console.error("ERRO NA API DA GROQ:", error),
    onFinish: async ({ text }) => {
      await prisma.message.create({
        data: { 
          role: "assistant", 
          content: text, 
          conversationId: currentConvId 
        }
      });
    }
  });

  return result.toUIMessageStreamResponse({
    headers: { "x-conversation-id": currentConvId }
  });
}