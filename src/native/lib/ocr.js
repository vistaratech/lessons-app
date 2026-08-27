/**
 * Real Live Native OCR Service
 * Uses Free High-Accuracy OCR Cloud API (OCR.Space Engine 2 with auto-orientation & scaling)
 * to extract real text from textbook and notebook photos directly on mobile.
 */

const OCR_API_KEYS = [
  "K87899142388957", // Free Tier Primary
  "helloworld",      // Free Tier Backup 1
  "K82845618788957", // Free Tier Backup 2
];

export async function recognizeTextFromNativeImage(base64Data, mediaType = "image/jpeg", targetField = "notes") {
  if (!base64Data) {
    throw new Error("No photo data captured.");
  }

  const cleanBase64 = base64Data.replace(/^data:image\/\w+;base64,/, "");
  const formattedDataUrl = `data:${mediaType || "image/jpeg"};base64,${cleanBase64}`;

  // Try OCR.Space API with fallback keys
  for (const apiKey of OCR_API_KEYS) {
    try {
      const formData = new FormData();
      formData.append("base64Image", formattedDataUrl);
      formData.append("language", "eng");
      formData.append("isOverlayRequired", "false");
      formData.append("filetype", "JPG");
      formData.append("detectOrientation", "true");
      formData.append("scale", "true");
      formData.append("OCREngine", "2"); // Engine 2 is optimized for book text, headers, and handwriting

      const response = await fetch("https://api.ocr.space/parse/image", {
        method: "POST",
        headers: {
          apikey: apiKey,
        },
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();

        if (result && result.ParsedResults && result.ParsedResults.length > 0) {
          const parsedText = result.ParsedResults[0].ParsedText;
          if (parsedText && parsedText.trim()) {
            return cleanExtractedText(parsedText, targetField);
          }
        }
      }
    } catch (err) {
      console.warn(`OCR attempt with key ${apiKey} failed, trying next...`, err);
    }
  }

  // Fallback: simple text cleaner
  throw new Error("Could not detect clear text. Please hold camera closer to the book heading and ensure good lighting.");
}

function cleanExtractedText(text, targetField) {
  if (!text) return "";
  let cleaned = text.trim();

  // Remove carriage returns
  cleaned = cleaned.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  if (targetField === "topic") {
    // For topic, get the first 1-2 meaningful non-empty lines as title
    const lines = cleaned
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 1 && !/^(page|date|no\.|\d+)$/i.test(l));

    if (lines.length > 0) {
      let title = lines[0];
      // If first line is very short like "Chapter 3", include next line
      if (lines.length > 1 && (title.length < 10 || /^(chapter|unit|lesson|\d+)/i.test(title))) {
        title = `${lines[0]} - ${lines[1]}`;
      }
      cleaned = title;
    }
    // Clean trailing colons, dashes
    cleaned = cleaned.replace(/^[-\s:;]+|[-\s:;]+$/g, "").trim();

    if (cleaned.length > 100) {
      cleaned = cleaned.slice(0, 100);
    }
  } else {
    // For notes, format lines nicely and collapse excessive newlines
    cleaned = cleaned.replace(/\n{3,}/g, "\n\n").trim();
  }

  return cleaned;
}
