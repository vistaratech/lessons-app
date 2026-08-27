// Serverless function for OCR / single text extraction from an image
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

  const { mediaType, data, targetField } = req.body || {};
  if (!mediaType || !data) {
    res.status(400).json({ error: "Missing image data." });
    return;
  }

  const prompt = targetField === "topic"
    ? "This is an image of a textbook or notebook. Read and extract ONLY the main lesson topic/title or heading shown in this photo. Return only the cleaned topic text, nothing else (no quotes, no intro, no bullet points)."
    : "This is an image of a textbook page, blackboard, or notebook. Read and extract all the text shown in this photo clearly. Format it cleanly as readable text. Return only the extracted text, nothing else.";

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
        max_tokens: 1000,
        messages: [
          {
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: mediaType, data } },
              { type: "text", text: prompt },
            ],
          },
        ],
      }),
    });

    const data_ = await response.json();
    const textBlock = (data_.content || []).map((b) => b.text || "").join("\n").trim();

    res.status(200).json({ text: textBlock });
  } catch (e) {
    res.status(500).json({ error: "Could not read text from image." });
  }
}
