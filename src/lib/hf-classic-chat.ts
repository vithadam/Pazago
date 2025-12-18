export async function hfClassicChat(model, messages) {
  const HF_TOKEN = process.env.HF_TOKEN;
  if (!HF_TOKEN) throw new Error("HF_TOKEN not set");

  const url = `https://api-inference.huggingface.co/models/${model}`;

  // Convert a simple chat sequence into a prompt
  const prompt = messages
    .map((m) => `${m.role}: ${m.content}`)
    .join("\n") + "\nassistant:";

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${HF_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: { max_new_tokens: 256, temperature: 0.7 },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`HF classic error: ${res.status} ${errText}`);
  }

  const data = await res.json();
  // HF classic returns text in different shapes for some models
  const text = data[0]?.generated_text ?? data.generated_text ?? "";

  return text.replace(prompt, "").trim();
}
