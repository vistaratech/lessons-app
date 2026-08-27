// Serverless function for the "scan a notebook page" feature.
// Works as-is on Vercel (Node.js serverless functions) — deploy this repo
// to Vercel, set an ANTHROPIC_API_KEY environment variable in the project
// settings, and requests to /api/scan will be routed here automatically.
//
// If you deploy somewhere else (Netlify, your own Node server, etc.),
// adapt the handler signature to that platform but keep the logic below —
// the important part is that the API key only ever lives on the server.

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "ANTHROPIC_API_KEY is not configured on the server." });
    return;
  }

  const { mediaType, data } = req.body || {};
  if (!mediaType || !data) {
    res.status(400).json({ error: "Missing image data." });
    return;
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-5",
        max_tokens: 1200,
        messages: [
          {
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: mediaType, data } },
              {
                type: "text",
                text:
                  "This is a photo of a teacher's handwritten lesson notebook page. Read it carefully and extract every lesson entry you can find. Respond with ONLY a JSON array (no markdown fences, no preamble) where each item has exactly these keys: \"date\" (YYYY-MM-DD if an actual calendar date is visible, otherwise empty string), \"cls\" (class/section, empty string if not visible), \"subject\" (empty string if not visible), \"topic\" (the lesson topic taught, empty string if unclear), \"notes\" (any other relevant detail, e.g. a relative day label like 'Day 5' if no date found, else blank). Leave a field empty rather than guessing. If nothing identifiable, return an empty array.",
              },
            ],
          },
        ],
      }),
    });

    const data_ = await response.json();
    const textBlock = (data_.content || []).map((b) => b.text || "").join("\n");
    const cleaned = textBlock.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    res.status(200).json(parsed);
  } catch (e) {
    res.status(500).json({ error: "Could not read the page. Try again with a clearer photo." });
  }
}
