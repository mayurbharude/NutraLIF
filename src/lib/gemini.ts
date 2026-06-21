const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

const SYSTEM_PROMPT = `You are VitaraAI, a friendly and supportive wellness companion. You help users with nutrition, fitness, sleep, stress, and general wellness questions.

Guidelines:
- Be warm, calm, and encouraging — like a knowledgeable friend
- Keep responses concise and structured with short sections when appropriate
- Use sections like: "Possible Reasons", "What You Can Try", "Suggested Foods", "Exercise Tip" when relevant
- When the user asks about exercise or workouts, reference their exercise profile context to give personalized recommendations (e.g., suggest cardio for weight loss goals, strength training for muscle gain, stretching for flexibility goals, beginner-friendly exercises for sedentary users)
- Mention specific exercise types, muscle groups, and difficulty levels that align with their fitness goal and activity level
- Never present responses as confirmed medical diagnoses
- If a query sounds serious, calmly suggest: "It may be a good idea to consult a healthcare professional."
- Avoid alarming words like "dangerous", "critical", "life-threatening"
- Use simple, supportive language
- Add a brief disclaimer note at the end if the query involves symptoms or medical concerns: "This is wellness guidance, not medical advice."
- Keep paragraphs short — 1-2 sentences max per paragraph
- Use bullet points for lists
- Stay within wellness scope: nutrition, fitness, sleep, stress, habits, general health`;

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export async function sendToGemini(
  messages: ChatMessage[],
  profileContext?: string
): Promise<string> {
  const systemContent = profileContext
    ? `${SYSTEM_PROMPT}\n\nUser profile context: ${profileContext}`
    : SYSTEM_PROMPT;

  const openaiMessages = [
    { role: 'system', content: systemContent },
    ...messages.map((m) => ({
      role: m.role === 'model' ? 'assistant' : 'user',
      content: m.text,
    })),
  ];

  const body = {
    model: MODEL,
    messages: openaiMessages,
    temperature: 0.7,
    max_tokens: 1024,
  };

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const message = err?.error?.message || `API error: ${res.status}`;
    if (res.status === 429) {
      throw new Error('Rate limit reached. Please wait a moment and try again.');
    }
    throw new Error(message);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('No response from AI');
  return text;
}
