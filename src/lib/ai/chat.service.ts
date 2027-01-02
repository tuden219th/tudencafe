import {cafeDescription,phones} from "@/lib/cafe";
import OpenAI from "openai";
import { getAIKnowledge } from "./knowledge.service";
import {
  getConversationMessages,
} from "@/lib/db/repositories/message.repository";

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": "https://tudencafe.com",
    "X-Title": "TuDen Cafe",
  },
});

const AI_MODELS = [
  "google/gemma-4-31b-it:free",
  "openrouter/free",
];

function shouldFallback(error: unknown) {
  if (!(error instanceof Error)) {
    return true;
  }

  const errorMessage = error.message.toLowerCase();

  return (
    errorMessage.includes("429") ||
    errorMessage.includes("rate limit") ||
    errorMessage.includes("quota") ||
    errorMessage.includes("provider") ||
    errorMessage.includes("empty") ||
    errorMessage.includes("503") ||
    errorMessage.includes("502") ||
    errorMessage.includes("500")
  );
}

export async function askAI(
  message: string,
  conversationId: string
) {
  const knowledge = await getAIKnowledge();

  const history = await getConversationMessages(
    conversationId,
    9
  );

  const systemPrompt = [
    "Bạn là trợ lý của Từ Đến Coffee. Trả lời ngắn gọn, thân thiện bằng tiếng Việt. Chỉ sử dụng thông tin được cung cấp, nói rõ khi chưa có thông tin. Không đề cập đến API, nhà cung cấp hay hướng dẫn nội bộ.",
    "Ưu tiên thông tin liên hệ và giờ mở cửa sau nếu dữ liệu khác chưa cập nhật.",
    cafeDescription,
    "Cả hai lối đều vào cùng một quán. Xem thực đơn và đường đi tại https://tudencafe.com/menu#lien-he",
    "Liên hệ " + phones.join(" hoặc "),
    knowledge,
  ].join("\n\n");

  const messages = [
    {
      role: "system" as const,
      content: systemPrompt,
    },

    ...history.map((item) => ({
      role: item.role as "user" | "assistant",
      content: item.content,
    })),

    {
      role: "user" as const,
      content: message,
    },
  ];

  let lastError: unknown = null;

  for (const model of AI_MODELS) {
    try {
      console.log(
        "[TuDen AI] Trying model:",
        model
      );

      const completion =
        await client.chat.completions.create({
          model,
          messages,
        });

      const reply =
        completion.choices[0]?.message?.content ?? "";

      if (!reply.trim()) {
        throw new Error(
          "Model returned empty response"
        );
      }

      const actualModel =
        completion.model ?? model;

      console.log(
        "[TuDen AI] Success:",
        actualModel
      );

      console.log(
        "[TuDen AI] Usage:",
        completion.usage
      );

      return {
        reply,
        model: actualModel,
        promptTokens:
          completion.usage?.prompt_tokens ?? 0,
        completionTokens:
          completion.usage?.completion_tokens ?? 0,
      };
    } catch (error) {
      lastError = error;

      console.error(
        "[TuDen AI] Model failed:",
        model,
        error
      );

      if (!shouldFallback(error)) {
        throw error;
      }

      console.log(
        "[TuDen AI] Falling back to next model..."
      );
    }
  }

  console.error(
    "[TuDen AI] All models failed:",
    lastError
  );

  throw new Error(
    "Táº¥t cáº£ AI model hiá»‡n táº¡i Ä‘á»u khÃ´ng kháº£ dá»¥ng."
  );
}
