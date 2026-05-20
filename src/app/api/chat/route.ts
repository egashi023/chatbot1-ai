import { HfInference } from '@huggingface/inference';

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const apiKey = process.env.HUGGINGFACE_API_KEY;

    if (!apiKey) {
      return new Response("Mungon HUGGINGFACE_API_KEY ne .env.local", { status: 500 });
    }

    const hf = new HfInference(apiKey.trim());

    // Përgatisim formatin e mesazheve për chatCompletion
    const formattedMessages = [
      {
        role: 'system',
        content: "Ju jeni 'Kosovo Concierge', një asistent premium udhëtimesh për Kosovën. Përgjigjuni me profesionalizëm, elegancë dhe jepni sugjerime luksoze."
      },
      ...messages.map((m: any) => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content
      }))
    ];

    // ZGJIDHJA: Përdorim chatCompletion që mbështetet plotësisht nga ky model dhe libraria e re
    const response = await hf.chatCompletion({
      model: 'Qwen/Qwen2.5-72B-Instruct',
      messages: formattedMessages,
      max_tokens: 500,
      temperature: 0.7,
    });

    const replyText = response.choices[0]?.message?.content;

    if (replyText) {
      return new Response(replyText.trim(), { status: 200 });
    }

    return new Response("Nuk u kthye asnjë tekst nga modeli.", { status: 500 });
  } catch (error: any) {
    console.error("Gabimi në terminal:", error);
    return new Response(`Gabim i serverit (chatCompletion): ${error.message || error}`, { status: 500 });
  }
}