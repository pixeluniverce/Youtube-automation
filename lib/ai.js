// Generates a title, description, tags and narration script for a topic using Gemini.
export async function generateScript(topic) {
  const prompt = `You are a YouTube scriptwriter. Topic: "${topic}".
Return ONLY valid JSON with keys:
"title" (catchy, under 70 chars),
"description" (2-3 sentences plus hashtags),
"tags" (array of 10 short strings),
"script" (60-90 second narration, hook first, clear sections, call to action at end).`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' },
    }),
  });
  if (!res.ok) throw new Error(`Gemini error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  return JSON.parse(text);
}
