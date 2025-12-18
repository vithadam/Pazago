import { Agent } from "@mastra/core";
import { searchBerkshire } from "../tools/rag-tools";
import { hfClassicChat } from "../../lib/hf-classic-chat";

export const berkshireAgent = new Agent({
  name: "Berkshire Analyst",
  model: "hf-classic", // Dummy — we override Chat below
  instructions: `
You are a financial analyst specializing in Warren Buffett and Berkshire Hathaway.

- Always use the search tool before answering
- Quote from letters with citations
- If info isn't available, say so clearly`,
  tools: { searchBerkshire },

  async chat(request, context) {
    // For OpenAI provider (optional)
    if (process.env.MODEL_PROVIDER === "openai") {
      return await Agent.prototype.chat.call(this, request, context);
    }

    // For free HF classic
    const messages = request.messages;
    const answer = await hfClassicChat(
      "mistralai/Mistral-7B-Instruct-v0.2",
      messages
    );

    return { text: answer };
  },
});
